'use strict';
// Opening the game on phones (Claude for Daniel, 28 December 2026).
// The hall opens first. Paintings of the other rooms follow in the background, with a small
// soft preview until each arrives. Every sprite sheet is cut as it lands and then released,
// so the browser never holds all the art unpacked at once.

// iPhones that stay on iOS 15 have no roundRect.
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function roundRect(x,y,w,h,r=0){
 r=Math.min(typeof r==='number'?r:r[0]||0,w/2,h/2);
 this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();
 /* Code by Daniel using Claude December 28, 2026 */
};

const ROOM_ART33=['tree','bedroom','nativity','stable-frame','hallway','ornaments','winter','workshop','clockshop','snowgarden','trail','pinepass-birdfree-07','cave','grandmother','grandmother-kitchen','mountain-ravine-07'];
const CLOSEUP_ART33=['rime-mine29','rime-home29'];
const ART33={total:0,done:0,tries:3,patience:60000,room:{},waiting:[...ROOM_ART33,...CLOSEUP_ART33]};
// Sprites are drawn at most a few hundred pixels tall. Larger cutouts only cost memory.
const MAX_CUTOUT33=640;

function imageOnce33(src){
 return new Promise(function pending(resolve,reject){
  const image=new Image(),timer=setTimeout(function stalled(){finish(false);/* Code by Daniel using Claude December 28, 2026 */},ART33.patience);
  function finish(loaded){clearTimeout(timer);image.onload=image.onerror=null;if(loaded)resolve(image);else{image.removeAttribute('src');reject(Error('Could not load '+src));}/* Code by Daniel using Claude December 28, 2026 */}
  image.onload=function loaded(){finish(true);/* Code by Daniel using Claude December 28, 2026 */};
  image.onerror=function failed(){finish(false);/* Code by Daniel using Claude December 28, 2026 */};
  image.src=src;
  /* Code by Daniel using Claude December 28, 2026 */
 });
}
async function loadImage33(src){
 for(let attempt=1;;attempt++)try{return await imageOnce33(src);}catch(error){
  if(attempt===ART33.tries)throw error;
  await new Promise(function pause(resolve){setTimeout(resolve,attempt*800);/* Code by Daniel using Claude December 28, 2026 */});
 }
 /* Code by Daniel using Claude December 28, 2026 */
}
// Load each sheet, cut it, let it go. Four at a time, with a pause so the page can breathe.
async function eachSheet33(sheets,cut){
 const queue=[...sheets];ART33.total+=queue.length;
 async function lane(){
  while(queue.length){
   const src=queue.shift(),image=await loadImage33(src);
   image.dataset.artName32=src.split('/').pop().split('.')[0];
   if(cut(image,src)!==true)image.removeAttribute('src');
   ART33.done++;showProgress33();
   await new Promise(function breathe(resolve){setTimeout(resolve,0);/* Code by Daniel using Claude December 28, 2026 */});
  }
  /* Code by Daniel using Claude December 28, 2026 */
 }
 await Promise.all([lane(),lane(),lane(),lane()]);
 /* Code by Daniel using Claude December 28, 2026 */
}
function cutout33(image,sx,sy,w,h,limit=MAX_CUTOUT33){
 const scale=Math.min(1,limit/Math.max(w,h)),out=document.createElement('canvas');
 out.width=Math.max(1,Math.round(w*scale));out.height=Math.max(1,Math.round(h*scale));
 const pen=out.getContext('2d');pen.imageSmoothingQuality='high';
 pen.drawImage(image,sx,sy,w,h,0,0,out.width,out.height);
 return out;
 /* Code by Daniel using Claude December 28, 2026 */
}
function sheetFrames33(image,columns,rows){
 const frames=[];for(let row=0;row<rows;row++)for(let col=0;col<columns;col++)frames.push(frameAsset(image,col,row,columns,rows));
 return frames;
 /* Code by Daniel using Claude December 28, 2026 */
}

function showProgress33(){
 const label=$('#loading');if(label&&ART33.total)label.textContent='Lighting the lanterns… '+Math.min(99,Math.round(ART33.done/ART33.total*100))+'%';
 /* Code by Daniel using Claude December 28, 2026 */
}
function showLoadProblem33(){
 const label=$('#loading');if(!label)return;
 label.innerHTML='<div class="load-problem33" role="alert"><p>The lanterns didn’t all light. Check your connection and try again.</p><button class="primary" type="button">Try again</button></div>';
 label.querySelector('button').onclick=function again(){location.reload();/* Code by Daniel using Claude December 28, 2026 */};
 /* Code by Daniel using Claude December 28, 2026 */
}

// The hall and the soft previews. drawRoom code can use g.images for any room from the start.
async function loadOpeningRooms33(){
 ART33.total+=2;
 const [hall,previews]=await Promise.all(['assets/hall.webp','assets/prepared/room-previews.webp'].map(async function open(src){
  const image=await loadImage33(src);ART33.done++;showProgress33();return image;
  /* Code by Daniel using Claude December 28, 2026 */
 }));
 g.images.hall=hall;
 const w=previews.naturalWidth,h=previews.naturalHeight/ROOM_ART33.length;
 ROOM_ART33.forEach(function preview(name,index){g.images[name]=cutout33(previews,0,index*h,w,h);/* Code by Daniel using Claude December 28, 2026 */});
 /* Code by Daniel using Claude December 28, 2026 */
}
function requestRoom33(name){
 if(ART33.room[name])return ART33.room[name];
 const at=ART33.waiting.indexOf(name);if(at<0)return Promise.resolve();
 ART33.waiting.splice(at,1);
 return ART33.room[name]=loadImage33('assets/'+name+'.webp').then(function arrived(image){g.images[name]=image;/* Code by Daniel using Claude December 28, 2026 */},function missed(){
  // Keep the preview and ask again on the next visit.
  delete ART33.room[name];ART33.waiting.push(name);throw Error('Could not load '+name);
  /* Code by Daniel using Claude December 28, 2026 */
 });
 /* Code by Daniel using Claude December 28, 2026 */
}
async function loadRemainingRooms33(){
 async function lane(){
  while(ART33.waiting.length)try{await requestRoom33(ART33.waiting[0]);}catch{return;}
  /* Code by Daniel using Claude December 28, 2026 */
 }
 await Promise.all([lane(),lane()]);
 if(!g.coopArt32.blue)await loadCoopArt32().catch(function later(){/* Code by Daniel using Claude December 28, 2026 */});
 /* Code by Daniel using Claude December 28, 2026 */
}
// Close-ups may borrow part of a room painting while only its preview is here.
function paintingPart33(c,image,rect,x,y,w,h){
 const scale=image.width/1536;c.drawImage(image,rect[0]*scale,rect[1]*scale,rect[2]*scale,rect[3]*scale,x,y,w,h);
 /* Code by Daniel using Claude December 28, 2026 */
}
