'use strict';
// The red and blue bytes of the lossless WebP contain a 16-bit cell ID.
// Green holds line coverage. No color or brightness based matching at runtime.
const rgbOf=hex=>{ return ([parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]); /* Code by Daniel using ChatGPT December 12, 2026 */ };
const unit=x=>{ return (Math.max(0,Math.min(1,x))); /* Code by Daniel using ChatGPT December 12, 2026 */ };
const smooth=x=>{ return (x*x*(3-2*x)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
// Fingerprint protection (Tor and Mullvad Browser, LibreWolf, Firefox's
// resistFingerprinting, Brave) blocks or scrambles pixels read back from a
// canvas. Check once against a pattern with known colors.
let canvasReadback=null;
function canvasReadable(){
  if(canvasReadback!==null)return canvasReadback;
  try{
    const c=document.createElement('canvas');c.width=c.height=32;
    const x=c.getContext('2d',{willReadFrequently:true});
    const tint=q=>[17+q*60,200-q*40,3+q*7];
    for(let q=0;q<4;q++){const [r,g,b]=tint(q);x.fillStyle=`rgb(${r},${g},${b})`;x.fillRect((q%2)*16,(q>>1)*16,16,16);}
    const d=x.getImageData(0,0,32,32).data;
    canvasReadback=true;
    for(let p=0;p<1024;p++){
      const [r,g,b]=tint(((p%32)>>4)+2*(p>>9));
      if(d[4*p]!==r||d[4*p+1]!==g||d[4*p+2]!==b||d[4*p+3]!==255){canvasReadback=false;break;}
    }
  }catch(_){canvasReadback=false}
  return canvasReadback;
}
// The same round-capped stroke as the canvas path below, computed directly:
// coverage from each pixel center's distance to the flattened curve.
function strokeCoverage(pts,size,x0,y0,w,h){
  const line=[pts[0],pts[1]];
  if(pts.length>2){
    let px=pts[0],py=pts[1];
    for(let k=2;k<pts.length-2;k+=2){
      const cx=pts[k],cy=pts[k+1],ex=(pts[k]+pts[k+2])/2,ey=(pts[k+1]+pts[k+3])/2;
      for(let s=1;s<=8;s++){const t=s/8,u=1-t;line.push(u*u*px+2*u*t*cx+t*t*ex,u*u*py+2*u*t*cy+t*t*ey);}
      px=ex;py=ey;
    }
    line.push(pts.at(-2),pts.at(-1));
  }
  const r=size/2,out=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const X=x+x0,Y=y+y0;let best=Infinity;
    if(line.length===2)best=Math.hypot(X-line[0],Y-line[1]);
    else for(let k=0;k<line.length-2;k+=2){
      const ax=line[k],ay=line[k+1],dx=line[k+2]-ax,dy=line[k+3]-ay,len=dx*dx+dy*dy;
      const t=len?unit(((X-ax)*dx+(Y-ay)*dy)/len):0;
      const d=Math.hypot(X-ax-t*dx,Y-ay-t*dy);if(d<best)best=d;
    }
    out[y*w+x]=Math.round(unit(r+.5-best)*255);
  }
  return out;
}
function noise(x,y){
  let v=Math.imul(x,1597334677)^Math.imul(y,3812015801);
  v=Math.imul(v^(v>>>16),0x7feb352d);
  v=Math.imul(v^(v>>>15),0x846ca68b);
  return ((v^(v>>>16))>>>0)/4294967295;
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function paper(x,y,size){
  const u=x/size,v=y/size,a=Math.floor(u),b=Math.floor(v),s=smooth(u-a),t=smooth(v-b);
  return (1-t)*((1-s)*noise(a,b)+s*noise(a+1,b))+t*((1-s)*noise(a,b+1)+s*noise(a+1,b+1));
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
// Pigment coverage in artwork coordinates. Saved layers and texture samples
// use the same repeatable marks at any screen zoom or export resolution.
function textureCoverage(kind,x,y){
  if(kind==='pencil'){
    const along=.91*x+.415*y, across=-.415*x+.91*y;
    const drift=4.6*paper(along*.36,across,18)+1.8*paper(along*.75,across,11);
    const lane=Math.round((across+drift)/3.6);
    const center=3.6*lane+1.3*(noise(91,lane)-.5);
    const pressure=paper(along*.32,17*lane,9);
    const lead=unit(1-Math.abs(across+drift-center)/(.6+1.4*pressure));
    const tooth=.50*noise(x,y)+.50*paper(x,y,3);
    return unit(.19+.61*lead*(.10+.90*pressure)+.24*paper(along*.23,across,8)+.18*tooth);
  }
  if(kind==='pastel'){
    const cloud=.67*paper(x+204,y,48)+.33*paper(x,y-73,16);
    const tooth=.55*paper(x,y,3)+.45*noise(x,y);
    return unit(.18+.67*cloud+.27*tooth-.43*smooth(unit((tooth-.63)*4.7)));
  }
  if(kind==='gouache'){
    const sweep=y*.86+x*.18+10*paper(x*.23,y,51);
    const bristle=paper(x*.10,sweep,3);
    const overlap=paper(x*.30,sweep,23);
    return unit(.52+.28*overlap+.21*bristle+.10*paper(x,y,12)-.07*noise(x,y));
  }
  if(kind==='grain')return .08+.82*noise(x,y);
  if(kind==='weave')return .45+.21*Math.sin(x*1.32)+.19*Math.cos(y*1.08)+.15*noise(x,y);
  if(kind==='stipples'){
    const a=Math.floor(x/9),b=Math.floor(y/9);
    return unit(2.4+noise(b,a)*1.3-Math.hypot(x%9-2-4*noise(a,b),y%9-2-4*noise(b+234,a)));
  }
  return unit(.68*paper(x,y,48)+.42*paper(x,y,12)+.24*noise(x,y)-.17);
}
class Painter {
  constructor(map,art,count,inkDrawing=false,weatherMarks=[]){
    this.inkDrawing=inkDrawing;
    this.weatherMarks=new Set(weatherMarks);
    const w=this.w=map.width,h=this.h=map.height,n=w*h;
    this.count=count;this.art=art.data;
    const ids=this.ids=new Uint16Array(n),sizes=new Uint32Array(count+1);
    const full=this.full=new Uint8Array(n),fine=this.fine=new Uint8Array(n);
    for(let i=0;i<n;i++){
      const id=ids[i]=map.data[4*i]+256*map.data[4*i+2];
      if(id<1||id>count)throw Error('Invalid cell map');
      sizes[id]++;full[i]=map.data[4*i+1];
    }
    this.regions=Array.from(sizes,n=>{ return (new Uint32Array(n)); /* Code by Daniel using ChatGPT December 12, 2026 */ });
    this.last=new Array(count+1);
    this.layer=new Uint8ClampedArray(n*4).fill(255);
    for(let i=0;i<n;i++){
      const id=ids[i];
      this.regions[id][--sizes[id]]=i;
      if(full[i]){
        const x=i%w;
        const seam=(x>0&&ids[i-1]!==id)||(i>=w&&ids[i-w]!==id);
        fine[i]=this.weatherMarks.has(id) ? Math.round(full[i]*.18) : seam?190:Math.round((inkDrawing ? .54 : .20)*full[i]);
      }
    }
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  at(x,y){
    if(x<0 || y<0 || x>=this.w || y>=this.h) return 0;
    const i=Math.floor(y)*this.w+Math.floor(x);
    if(this.inkDrawing && this.full[i]>=204 && !this.weatherMarks.has(this.ids[i])) return 0;
    return this.ids[i];
  }
  color(x,y){const i=4*(Math.floor(y)*this.w+Math.floor(x));return Array.from(this.layer.slice(i,i+3)) /* Code by Daniel using ChatGPT December 12, 2026 */ }
  mix(i,r,g,b,a){
    const l=this.layer,j=4*i;
    l[j]+=(r-l[j])*a;l[j+1]+=(g-l[j+1])*a;l[j+2]+=(b-l[j+2])*a;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  // Work in a small transparent canvas. Transfer opacity through the exact
  // starting shape only, including when the user draws far outside the edge.
  stroke(id,op){
    const pts=op.pts,pad=op.size+2;
    let x0=this.w,y0=this.h,x1=0,y1=0;
    for(let i=0;i<pts.length;i+=2){
      x0=Math.min(x0,pts[i]-pad);y0=Math.min(y0,pts[i+1]-pad);
      x1=Math.max(x1,pts[i]+pad);y1=Math.max(y1,pts[i+1]+pad);
    }
    x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));
    const w=Math.ceil(Math.min(x1,this.w))-x0,h=Math.ceil(Math.min(y1,this.h))-y0;
    if(w<=0||h<=0)return;
    if(!canvasReadable()){
      const cover=strokeCoverage(pts,op.size,x0,y0,w,h),[r,g,b]=rgbOf(op.ink);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y+y0)*this.w+x+x0;
        if(this.ids[i]===id&&cover[y*w+x])this.mix(i,r,g,b,op.opacity*cover[y*w+x]/255);
      }
      return;
    }
    const scratch=this.scratch||(this.scratch=document.createElement('canvas'));
    if(scratch.width<w)scratch.width=Math.min(w+96,this.w);
    if(scratch.height<h)scratch.height=Math.min(h+96,this.h);
    const c=scratch.getContext('2d',{willReadFrequently:true});
    c.clearRect(0,0,w,h);c.save();c.translate(.5-x0,.5-y0);
    c.beginPath();c.lineWidth=op.size;c.lineCap='round';c.lineJoin='round';
    if(pts.length<=2){c.arc(pts[0],pts[1],op.size/2,0,Math.PI*2);c.fill()}
    else{
      c.moveTo(pts[0],pts[1]);
      for(let k=2;k<pts.length-2;k+=2)c.quadraticCurveTo(pts[k],pts[k+1],(pts[k]+pts[k+2])/2,(pts[k+1]+pts[k+3])/2);
      c.lineTo(pts.at(-2),pts.at(-1));c.stroke();
    }
    c.restore();
    const alpha=c.getImageData(0,0,w,h).data,[r,g,b]=rgbOf(op.ink);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y+y0)*this.w+x+x0;
      if(this.ids[i]===id&&alpha[4*(y*w+x)+3])this.mix(i,r,g,b,op.opacity*alpha[4*(y*w+x)+3]/255);
    }
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  gradient(id,op){
    const [x,y,u,v]=op.line,dx=u-x,dy=v-y,d=Math.max(1,dx*dx+dy*dy);
    const a=rgbOf(op.a),b=rgbOf(op.b),radius=op.width,fade=op.fade;
    for(const i of this.regions[id]){
      const px=i%this.w-x,py=Math.floor(i/this.w)-y,t=unit((px*dx+py*dy)/d);
      let alpha=1;
      if(radius){
        const distance=Math.hypot(px-t*dx,py-t*dy);
        if(distance>=radius)continue;
        if(fade)alpha=smooth(unit((radius-distance)/(radius*fade)));
      }
      this.mix(i,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,alpha);
    }
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  texture(id,op){
    const [r,g,b]=rgbOf(op.ink);
    for(const i of this.regions[id]){
      const x=i%this.w,y=Math.floor(i/this.w);
      const m=textureCoverage(op.kind,x,y);
      this.mix(i,r,g,b,op.opacity*m);
    }
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  update(id,value){
    const prev=this.last[id];
    if(prev===value)return;
    const base=value?.base??value,ops=value?.ops||[],old=prev?.ops||[];
    const append=prev&&ops.length===old.length+1&&base===(prev?.base??prev)&&old.every((op,i)=>{ return (ops[i]===op); /* Code by Daniel using ChatGPT December 12, 2026 */ });
    if(!append){
      const l=this.layer,art=this.art,study=base==='@';
      const [r,g,b]=rgbOf(study||!base?'#ffffff':base);
      for(const i of this.regions[id]){
        const j=i*4;l[j]=study?art[j]:r;l[j+1]=study?art[j+1]:g;l[j+2]=study?art[j+2]:b;
      }
    }
    for(let i=append?old.length:0;i<ops.length;i++){
      const op=ops[i];
      if(op.type==='gradient')this.gradient(id,op);
      if(op.type==='brush')this.stroke(id,op);
      if(op.type==='texture')this.texture(id,op);
    }
    this.last[id]=value;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  render(dest,fills,outline='fine',hover=0,locks=null,print=false,stroke=null){
    const pixels=dest.data,n=this.ids.length,layer=this.layer,states=new Uint8Array(this.count+1);
    for(let id=1;id<=this.count;id++){
      const v=fills[id];this.update(id,v);
      states[id]=(locks?.has(id)?4:0)+(v?(outline==='fine'?1:outline==='off'?2:0):0);
    }
    // Keep a live stroke separate from committed work. A long brush gesture
    // does not force earlier strokes or textures to be replayed on every move.
    let saved;
    if(stroke){
      saved=this.preview||(this.preview=new Uint8ClampedArray(layer.length));
      saved.set(layer);
      this.stroke(stroke.id,stroke.op);
      if(outline!=='full')states[stroke.id]=outline==='fine'?1:2;
    }
    for(let i=0;i<n;i++){
      const id=this.ids[i],flags=states[id],kind=flags&3,j=4*i;
      const line=kind===2?0:kind===1?this.fine[i]:this.full[i]*(print ? .63 : .78);
      const a=1-line/255;
      let r=layer[j]*a,g=layer[j+1]*a,b=layer[j+2]*a;
      if(id===hover){r=r*.85+12;g=g*.85+24;b=b*.85+21}
      if((flags&4)&&((i%this.w+Math.floor(i/this.w))%18)<5){r=r*.62+25;g=g*.62+44;b=b*.62+52}
      pixels[j]=r;pixels[j+1]=g;pixels[j+2]=b;pixels[j+3]=255;
    }
    if(saved)layer.set(saved);
    return dest;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
}
if(typeof module!=='undefined')module.exports=Painter;
