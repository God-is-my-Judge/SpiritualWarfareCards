'use strict';
// Coordinates belong to the 1536 × 1024 village painting. The near wheel touches the near rail.
const VALE_LINES31 = [
  {y:464, width:144, spacing:129},
  {y:843, width:219, spacing:196}
];
const VALE_GARDEN31 = [[718,678],[905,706],[1084,655]];
const VALE_PIECES31 = ['Moss','Pine cone','Wooden star','Twig tree'];
const VALE_TABS31 = {rail:'Trains',garden:'Moss garden',station:'Station',star:'Evening star'};
const VALE_END31 = 2100; // Both trailing coaches clear the edge before the hidden points can change.
const VALE_START31 = -140;

function restoreVale31(){
  const p=playState10(), old=p.village31||{};
  const garden=VALE_GARDEN31.map((_,i)=>Number.isInteger(old.garden?.[i])&&VALE_PIECES31[old.garden[i]]?old.garden[i]:0);
  const coaches=[0,1].map((_,i)=>[0,1,2].includes(old.coaches?.[i])?old.coaches[i]:1);
  p.village31={travel:Number.isFinite(old.travel)?bounded21(old.travel,VALE_START31,VALE_END31):540,
    direction:old.direction===-1?-1:1, swapped:old.swapped===true, points:old.points===true,
    running:old.running!==false, coaches,garden,
    welcome:['letter','lamp'].includes(old.welcome)?old.welcome:'', arrived:['letter','lamp'].includes(old.welcome)&&old.arrived===true};
  return p.village31;
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function openVillage31(){
  showPanel(`<h2 id="panel-title">Lantern Vale Railway</h2>
    <div class="vale-layout"><div class="vale-picture">
      <img src="assets/railway-22/lantern-vale.webp" width="1536" height="1024" alt="Two tracks pass lit cottages, a small station and a moss garden under a Christmas star.">
      <canvas width="1536" height="1024" aria-hidden="true"></canvas>
    </div><div class="vale-desk"><nav aria-label="Places in the railway village"></nav>
    <section class="vale-page" aria-live="polite" aria-atomic="true"></section>
    <button type="button" class="vale-watch" aria-pressed="false">Watch awhile</button>
    <button type="button" class="vale-back">Back to the workshop railway</button></div></div>`,'THE WORKSHOP');
  const layout=$('.vale-layout');
  const v=g.village31={model:restoreVale31(),layout,tab:'rail',reflection:'look',dwell:0,rolling:[],redraw:true,
    reduced:window.matchMedia('(prefers-reduced-motion: reduce)'),context:layout.querySelector('canvas').getContext('2d')};
  for(const [id,text] of Object.entries(VALE_TABS31)){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset.place=id;
    layout.querySelector('nav').append(b);
  }
  layout.addEventListener('click',valeClick31);
  layout.querySelector('img').addEventListener('load',function paintingReady(){v.redraw=true;
    /* Code by Daniel using ChatGPT December 5, 2026 */
  },{once:true});
  v.reduced.addEventListener('change',valePage31);
  valePage31();
  layout.querySelector('[data-place="rail"]').focus({preventScroll:true});
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function leaveVale31(){
  if(!g.village31)return false;
  g.village31.reduced.removeEventListener('change',valePage31);
  g.village31.layout.remove();
  g.village31=null;
  save();
  return true;
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function valeManual31(v){
  return !state.motion||(!state.motionChosen&&v.reduced.matches);
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function valePage31(){
  const v=g.village31, m=v.model, page=v.layout.querySelector('.vale-page');
  const focus=document.activeElement?.dataset.act;
  for(const b of v.layout.querySelectorAll('[data-place]'))b.setAttribute('aria-pressed',String(b.dataset.place===v.tab));
  let title,words,actions=[];
  if(v.tab==='rail'){
    title='The two village lines';
    words=m.points?'The points are set. The trains will trade tracks beyond the edge of the village.':'One train brings letters. The other brings Christmas parcels. Choose how many wagons each one pulls.';
    actions=[['run',valeManual31(v)?'Move one stretch':m.running?'Pause trains':'Run trains'],
      ['points',m.points?'Cancel track change':'Change tracks next trip'],
      ['post','Post vans · '+m.coaches[0]],['coach','Parcel wagons · '+m.coaches[1]]];
  }else if(v.tab==='garden'){
    title='A garden in your hand';
    words='A twig can be a tall tree here. Tap a patch of moss to try a pine cone, a star, or a twig. Where would you sit if you were small enough?';
    actions=VALE_GARDEN31.map((_,i)=>['plot'+i,['Left','Middle','Right'][i]+' · '+VALE_PIECES31[m.garden[i]]]);
  }else if(v.tab==='station'){
    title=m.arrived?'The last passenger':'Someone is coming';
    if(!m.welcome){
      words='Nell brushes the snow off the bench. Her little brother Kit is riding home beside the driver. What could she leave for him?';
      actions=[['letter','Fold a welcome note'],['lamp','Bring a lamp']];
    }else if(!m.arrived){
      words=m.welcome==='letter'?'Nell folds her note until it fits a mitten. She sets it on the bench for Kit.':'Nell sets a second lamp on the bench. Now Kit can see where she is waiting.';
      actions=[['arrival','Tell the arrival together'],['again','Choose another welcome']];
    }else{
      words=m.welcome==='letter'?'Kit opens the note. Inside is one wobbly word in Nell’s very best writing. “Home.” He folds it up to keep. Nell takes his other hand.':'Kit sees two little pools of gold in the snow. Nell steps into one. He jumps into the other, and they carry the light home between them.';
      actions=[['again','Tell it another way'],['wonder','Look up at the star']];
    }
  }else{
    title='Above the chimney pots';
    words=v.reflection==='pray'?'Jesus, you came small enough for Mary to hold. Thank you for coming close to us. Please be near the person we are thinking of tonight. Amen.':v.reflection==='together'?'If you could fit through one little door in this village, which door would you choose? Tell somebody beside you who you hope would be waiting inside.':'You could cover that painted star with your thumb. Still, it makes you want to step inside and stay. At Christmas we remember that Jesus really came to live with us. Mary held him in her arms.';
    actions=v.reflection==='look'?[['pray','Say a little prayer'],['together','Wonder together'],['company','Sit at the station']]:[['look','Look at the star again'],['company','Sit at the station']];
  }
  page.replaceChildren();
  const h=document.createElement('h3');h.textContent=title;
  const p=document.createElement('p');p.textContent=words;
  const buttons=document.createElement('div');buttons.className='vale-actions';
  for(const [id,label] of actions){
    const b=document.createElement('button');b.type='button';b.dataset.act=id;b.textContent=label;buttons.append(b);
  }
  page.append(h,p,buttons);
  if(focus)(buttons.querySelector('[data-act="'+focus+'"]')||buttons.firstElementChild)?.focus({preventScroll:true});
  v.redraw=true;
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function valeTrain31(m,id){
  const frontTrain=m.swapped?1:0;
  const line=VALE_LINES31[id===frontTrain?1:0], heading=id===0?m.direction:-m.direction;
  return {line,heading,x:heading===1?m.travel:1536-m.travel};
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function moveVale31(v,distance){
  const m=v.model,front=m.swapped?1:0;
  const before=valeTrain31(m,front).x;
  m.travel+=distance;
  const after=valeTrain31(m,front).x;
  if(m.welcome&&!m.arrived&&Math.min(before,after)<=330&&Math.max(before,after)>=330){
    m.travel=valeTrain31(m,front).heading===1?330:1536-330;v.dwell=2.5;
    m.arrived=true;save();if(v.tab==='station')valePage31();
  }
  if(m.travel>=VALE_END31){
    m.travel=VALE_START31+(m.travel-VALE_END31);m.direction*=-1;
    if(m.points){m.swapped=!m.swapped;m.points=false;if(v.tab==='rail')valePage31();}
    save();
  }
  v.redraw=true;
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function valeAction31(id){
  const v=g.village31,m=v.model;
  switch(id){
    case 'run': if(valeManual31(v))moveVale31(v,170);else m.running=!m.running;break;
    case 'points': m.points=!m.points;break;
    case 'post': case 'coach': {const i=id==='post'?0:1;m.coaches[i]=(m.coaches[i]+1)%3;break;}
    case 'plot0': case 'plot1': case 'plot2': {const i=Number(id.slice(-1));m.garden[i]=(m.garden[i]+1)%VALE_PIECES31.length;break;}
    case 'letter': case 'lamp': m.welcome=id;m.arrived=false;break;
    case 'arrival': m.arrived=true;break;
    case 'again': m.welcome='';m.arrived=false;break;
    case 'wonder': v.tab='star';v.reflection='look';break;
    case 'look': case 'pray': case 'together': v.reflection=id;break;
    case 'company': v.tab='station';break;
  }
  save();valePage31();
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function valeClick31(event){
  const v=g.village31;if(!v)return;
  const button=event.target.closest('button');
  if(button){
    if(button.classList.contains('vale-back'))closePanel();
    else if(button.classList.contains('vale-watch')){
      const watching=v.layout.classList.toggle('vale-watching');
      button.textContent=watching?'Show village controls':'Watch awhile';
      button.setAttribute('aria-pressed',String(watching));
    }
    else if(button.dataset.place){v.tab=button.dataset.place;valePage31();}
    else valeAction31(button.dataset.act);
    return;
  }
  if(event.target!==v.context.canvas||v.layout.classList.contains('vale-watching'))return;
  const rect=event.target.getBoundingClientRect(),x=(event.clientX-rect.left)*1536/rect.width,y=(event.clientY-rect.top)*1024/rect.height;
  const car=v.rolling.findLast(c=>x>=c.left&&x<=c.right&&y>=c.top&&y<=c.bottom);
  if(car){v.tab='rail';valePage31();v.layout.querySelector(car.id?'[data-act=coach]':'[data-act=post]').focus({preventScroll:true});}
  else if(x>930&&x<1120&&y<135){v.tab='star';valePage31();}
  else if(x>=570&&x<=1220&&y>=545&&y<=766){
    v.tab='garden';const i=x<810?0:x<998?1:2;valeAction31('plot'+i);
  }else if(y>=480&&y<=778&&(x<540||x>1290)){v.tab='station';valePage31();}
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function drawValeTrain31(v,id){
  const {line,x,heading}=valeTrain31(v.model,id), stock=g.detailFrames22.rail,c=v.context;
  for(let i=v.model.coaches[id];i>=0;i--){
    const frame=i?stock.wagonNear:stock.engineNear, width=line.width*(i ? .94 : 1),at=x-heading*i*line.spacing;
    const scale=width/frame.w,left=at-(heading>0?frame.anchorX:frame.w-frame.anchorX)*scale;
    if(left+width<0||left>1536)continue;
    detailFrame22(c,frame,at,line.y,width,heading<0);
    v.rolling.push({id,left,right:left+width,top:line.y-frame.anchorY*scale,bottom:line.y});
    if(!i){const sign=g.detailFrames22.world[id?'star':'letter'];detailFrame22(c,sign,at-heading*width*.18,line.y-width*.38,width*.19);}
  }
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
// Repaint the foreground fork of the platform tree over the upper line from the source plate.
function valeTreeMask31(c,plate){
  if(!plate.complete||!plate.naturalWidth)return;
  c.save();c.beginPath();
  const stems=[[537,485,534,463,529,445,519,421,520,390,525,412,524,422,533,437,540,450,543,484],
    [546,484,552,461,558,434,565,417,566,392,557,374,551,368,558,369,568,385,575,373,586,362,580,375,571,390,570,414,582,408,596,396,584,412,569,425,565,443,556,467,553,485],
    [573,485,583,464,590,450,601,444,607,429,608,421,614,414,610,433,625,424,643,416,628,429,611,437,605,447,592,456,580,485]];
  for(const s of stems){c.moveTo(s[0],s[1]);for(let i=2;i<s.length;i+=2)c.lineTo(s[i],s[i+1]);c.closePath();}
  c.clip();c.drawImage(plate,465,330,240,160,465,330,240,160);c.restore();
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function updateVillage31(dt){
  const v=g.village31;if(!v||!panel.open||document.hidden||g.paused)return;
  if(v.dwell>0)v.dwell=Math.max(0,v.dwell-dt);
  else if(v.model.running&&!valeManual31(v))moveVale31(v,dt*155);
  if(!v.redraw)return;
  v.redraw=false;
  const c=v.context,frames=g.detailFrames22.world;
  c.clearRect(0,0,1536,1024);v.rolling=[];
  drawValeTrain31(v,v.model.swapped?0:1);
  valeTreeMask31(c,v.layout.querySelector('img'));
  for(const [i,piece] of v.model.garden.entries()){
    const frame=[null,frames.pinecone,frames.star,frames.twigRight][piece];
    if(frame)detailFrame22(c,frame,...VALE_GARDEN31[i],piece===3?84:62);
  }
  if(v.model.welcome)detailFrame22(c,v.model.welcome==='letter'?frames.letter:g.detailFrames22.rail.lamp,355,695,v.model.welcome==='letter'?63:35);
  drawValeTrain31(v,v.model.swapped?1:0);
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
function villageNeighbor31(){
  const letter=playState10().village31?.welcome==='letter';
  startDialogue09('family',[
    ['elf',letter?'In my little village, Nell folded a note for her brother. May I sit here with you?':'In my little village, Nell left a lamp for her brother. May I sit here with you?'],
    ['npc','Yes. Here, hold this corner for me.','Samir'],
    ['npc','One last fold. There! Two of you made that point. Shall we hang it where we can see it from the table?','Amina']
  ]);
  /* Code by Daniel using ChatGPT December 5, 2026 */
}
