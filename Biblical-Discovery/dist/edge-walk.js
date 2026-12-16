'use strict';
// Walking to the edge of a room takes you through it (Claude for Daniel, 29 November 2026).
// 1. Keys, stick or pad: press toward a side of the room until nothing further that way is walkable,
//    and the way out on that side takes you. Beside it you go straight through; farther along the
//    same wall, the walker keeps going along the wall to it, never back across the room.
// 2. Clicking a door's sign walks to the nearest point of that doorway and through it, rather than
//    first walking back to the sign.
window.BD_EDGE={beside:40,choose:160,dwell:.16,blocked:0,walking:null,last:null};

// Every way out of the current room that is walked through, as an edge line with a span along it.
BD_EDGE.ways=function waysOutOfThisRoom(){
 if(game.scene!=='museum')return [];
 const room=BD_MUSEUM.room,r=BD_MUSEUM.config(),b=sceneGeometry().bounds,ways=[];
 for(const [id,d] of Object.entries(BD_MUSEUM.doorways[room]||{}))ways.push({id,axis:d.axis,direction:d.direction,edge:d.edge,span:d.span,go:()=>BD_MUSEUM.useDoorway(id,true)});
 const scroll=way=>()=>BD_MUSEUM.cross('scroll',{arrival:BD_MUSEUM.scrollWays[way].arrival,facing:BD_MUSEUM.scrollWays[way].facing});
 if(room==='ot'||room==='nt')ways.push({id:'down-entry',axis:'y',direction:1,edge:r.height-40,span:[b[0],b[2]],go:()=>BD_MUSEUM.cross('entry')});
 if(room==='ot')ways.push({id:'to-scroll',axis:'x',direction:1,edge:r.width-55,span:[b[1],b[3]],go:scroll('ot')});
 if(room==='nt'){ways.push({id:'to-scroll',axis:'x',direction:-1,edge:55,span:[b[1],b[3]],go:scroll('nt')});ways.push({id:'to-table',axis:'x',direction:1,edge:r.width-55,span:[b[1],b[3]],go:()=>BD_MUSEUM.cross('table',{arrival:[100,945]})});}
 if(room==='table')ways.push({id:'to-nt',axis:'x',direction:-1,edge:55,span:[b[1],b[3]],go:()=>BD_MUSEUM.cross('nt-3',{arrival:[4500,945]})});
 if(room==='scroll'){
  const w=BD_MUSEUM.scrollWays,through=way=>()=>BD_MUSEUM.cross(way.to,{arrival:way.there.slice(),facing:way.thereFacing});
  // The arches are at the back of the rotunda: its front side walls stay walls, so only beside them.
  ways.push({id:'ot-arch',axis:'x',direction:-1,edge:95,span:[b[1],1575],besideOnly:true,go:through(w.ot)});
  ways.push({id:'nt-arch',axis:'x',direction:1,edge:r.width-95,span:[b[1],1575],besideOnly:true,go:through(w.nt)});
  ways.push({id:'south-door',axis:'y',direction:1,edge:r.height-40,span:[b[0],b[2]],go:through(w.entry)});
 }
 return ways;
 /* Code by Daniel using Claude November 29, 2026 */
};
BD_EDGE.heading=function heldHeading(){
 let x=0,y=0;const k=game.keys;
 if(k.has('arrowleft')||k.has('a')||game.touchMove==='left')x--;
 if(k.has('arrowright')||k.has('d')||game.touchMove==='right')x++;
 if(k.has('arrowup')||k.has('w')||game.touchMove==='up')y--;
 if(k.has('arrowdown')||k.has('s')||game.touchMove==='down')y++;
 const move=game.stickMove||game.padMove;if(!x&&!y&&move){x=move[0];y=move[1];}
 const ax=Math.abs(x),ay=Math.abs(y);
 if(Math.max(ax,ay)<.35)return null;
 if(ax>ay*1.25)return {axis:'x',direction:Math.sign(x)};
 if(ay>ax*1.25)return {axis:'y',direction:Math.sign(y)};
 return null;
 /* Code by Daniel using Claude November 29, 2026 */
};
// At the room's edge this way: nothing walkable lies farther on in this lane, so a display case
// or a bench in the way never counts.
BD_EDGE.atEdge=function atTheRoomsEdge(h){
 const p=game.player,b=sceneGeometry().bounds;
 for(let d=12;d<5000;d+=12){
  const x=p.x+(h.axis==='x'?h.direction*d:0),y=p.y+(h.axis==='y'?h.direction*d:0);
  if(x<b[0]||y<b[1]||x>b[2]||y>b[3])return true;
  if(walkable(x,y))return false;
 }
 return true;
 /* Code by Daniel using Claude November 29, 2026 */
};
BD_EDGE.gap=function alongTheWall(way){
 const across=way.axis==='x'?game.player.y:game.player.x;
 return across<way.span[0]?way.span[0]-across:across>way.span[1]?across-way.span[1]:0;
 /* Code by Daniel using Claude November 29, 2026 */
};
BD_EDGE.choose=function wayOnThisSide(h){
 const ways=BD_EDGE.ways().filter(w=>w.axis===h.axis&&w.direction===h.direction);
 if(!ways.length)return null;
 const gaps=ways.map(w=>({way:w,gap:BD_EDGE.gap(w)})).sort((a,b)=>a.gap-b.gap),best=gaps[0].way,gap=gaps[0].gap;
 // Several doors on one wall: the nearest, when it is near or clearly nearer than the next.
 if(gaps.length>1&&gap>BD_EDGE.choose&&gaps[1].gap<gap*2)return null;
 return {way:best,gap};
 /* Code by Daniel using Claude November 29, 2026 */
};
// The nearest point just past a doorway's line, within its span, where the walker can stand.
BD_EDGE.crossing=function nearestCrossing(way){
 const p=game.player,b=sceneGeometry().bounds,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const lo=way.span[0]+Math.min(20,(way.span[1]-way.span[0])/3),hi=way.span[1]-Math.min(20,(way.span[1]-way.span[0])/3);
 const along=way.axis==='x'?p.x:p.y,past=way.direction<0?Math.min(along,way.edge-6):Math.max(along,way.edge+6);
 const x=way.axis==='x'?clamp(past,b[0]+2,b[2]-2):clamp(p.x,lo,hi),y=way.axis==='y'?clamp(past,b[1]+2,b[3]-2):clamp(p.y,lo,hi);
 return nearestFree(x,y);
 /* Code by Daniel using Claude November 29, 2026 */
};
BD_EDGE.walkThrough=function walkThroughTheWay(way){
 const point=BD_EDGE.crossing(way),path=findPath([game.player.x,game.player.y],point);
 if(!path.length)return false;
 game.path=path;game.pending=way.go;game.dirty=true;return true;
 /* Code by Daniel using Claude November 29, 2026 */
};
// Wraps each walking step: notices a walker pressed against the room's edge, and keeps an
// along-the-wall walk going while the same way is still held.
BD_EDGE.step=function edgeWalkingStep(advance,game,dt,canStand){
 const e=BD_EDGE,h=game.scene==='museum'&&!game.hallTransition&&!$('#panel').open?e.heading():null;
 if(e.walking&&(!game.path.length||!h||h.axis!==e.walking.axis||h.direction!==e.walking.direction)){if(h&&game.path.length){game.path=[];game.pending=null;}e.walking=null;}
 if(e.walking){
  const keys=[...game.keys],touch=game.touchMove,stick=game.stickMove,pad=game.padMove;
  game.keys.clear();game.touchMove=game.stickMove=game.padMove=null;
  try{return advance(game,dt,canStand);}finally{for(const k of keys)game.keys.add(k);game.touchMove=touch;game.stickMove=stick;game.padMove=pad;}
 }
 const before=[game.player.x,game.player.y],result=advance(game,dt,canStand);
 if(!h||game.path.length||dt<=0){e.blocked=0;return result;}
 const progress=h.axis==='x'?(game.player.x-before[0])*h.direction:(game.player.y-before[1])*h.direction;
 e.blocked=progress<.5?e.blocked+dt:0;
 if(e.blocked<e.dwell||!e.atEdge(h))return result;
 const found=e.choose(h);if(!found)return result;
 e.blocked=0;
 if(found.gap<=e.beside)found.way.go();
 else if(!found.way.besideOnly&&e.walkThrough(found.way))e.walking=h;
 return result;
 /* Code by Daniel using Claude November 29, 2026 */
};
BD_EDGE.install=function installEdgeWalking(){
 const advance=BD_MOTION.advance;
 BD_MOTION.advance=function advanceWithEdges(game,dt,canStand){return BD_EDGE.step(advance,game,dt,canStand);};
 // A door's sign: walk to the nearest point of the doorway and through, not back to the sign first.
 const walk=window.walkTo;
 window.walkTo=function walkToTheDoorway(point,action){
  if(game.scene==='museum'&&!game.hallTransition){
   const h=(game.hotspots||[]).find(s=>s.action===action&&BD_MUSEUM.doorways[BD_MUSEUM.room]?.[s.id]);
   const way=h&&BD_EDGE.ways().find(w=>w.id===h.id);
   if(way&&!$('#panel').open&&!game.flight){if(BD_EDGE.walkThrough(way)){canvas.focus({preventScroll:true});return;}}
  }
  return walk(point,action);
 };
 /* Code by Daniel using Claude November 29, 2026 */
};
document.addEventListener('DOMContentLoaded',BD_EDGE.install);
