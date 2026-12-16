'use strict';
// Walking to the edge of a frame takes you through it.
// 1. Keys or stick: press toward a side of the frame until nothing further that way is walkable,
//    and the exit on that side takes you. Beside its doorway you go straight through; farther
//    along the same wall, the walker keeps going along the wall to it (never back across the room).
// 2. Clicking an exit walks to the nearest point of its doorway, not the doorway's middle.
const EDGE30={dwell:.18,beside:4,choose:20};

function edgeDirection30(input){
 const ax=Math.abs(input.x),ay=Math.abs(input.y);
 if(Math.max(ax,ay)<.35)return null;
 if(ax>ay*1.25)return input.x<0?'left':'right';
 if(ay>ax*1.25)return input.y<0?'back':'front';
 return null;
 /* Code by Daniel using Claude November 28, 2026 */
}
function edgeStep30(direction){
 return {left:[-1,0],right:[1,0],front:[0,1],back:[0,-1]}[direction];
 /* Code by Daniel using Claude November 28, 2026 */
}
// At the frame's edge in this direction: nothing walkable lies farther that way in this lane,
// so a table or a tree in the way never counts as an edge.
function atFrameEdge30(direction){
 const map=roomMap(),[sx,sy]=edgeStep30(direction),p=state.player;
 for(let d=.6;d<100;d+=.6){
  const q={x:p.x+sx*d,y:p.y+sy*d};
  if(q.x<1.5||q.x>98.5||q.y<1.5||q.y>98.5)return true;
  if(Exploration.free(q,map,true))return false;
 }
 return true;
 /* Code by Daniel using Claude November 28, 2026 */
}
// How far the doorway lies along the wall from where the walker stands (0 when beside it).
function alongWall30(t,direction){
 const p=state.player,[x,y,w,h]=t.gate||[t.x-4,t.y-4,8,8];
 if(direction==='left'||direction==='right')return p.y<y?y-p.y:p.y>y+h?p.y-(y+h):0;
 return p.x<x?x-p.x:p.x>x+w?p.x-(x+w):0;
 /* Code by Daniel using Claude November 28, 2026 */
}
function edgeExit30(direction){
 const exits=roomExits14().filter(function sameSide(t){return t.edgeDirection===direction||(direction==='front'&&state.room==='nativity'&&t.wardrobe);/* Code by Daniel using Claude November 28, 2026 */});
 if(!exits.length)return null;
 const gaps=exits.map(function measure(t){return {exit:t,gap:alongWall30(t,direction)};/* Code by Daniel using Claude November 29, 2026 */}).sort(function nearest(a,b){return a.gap-b.gap;/* Code by Daniel using Claude November 29, 2026 */});
 // Two doors on one wall: the nearest, when it is near or clearly nearer than the other.
 if(gaps.length>1&&gaps[0].gap>EDGE30.choose&&gaps[1].gap<gaps[0].gap*2)return null;
 return gaps[0];
 /* Code by Daniel using Claude November 28, 2026 */
}
// The nearest walkable point of a doorway, so a click never sends the walker away first.
function nearestDoorway30(t){
 if(!t||!t.to||t.wardrobe||!t.gate||!t.edgeDirection||t.room&&t.room!==state.room)return t;
 const p=state.player,[x,y,w,h]=t.gate,clamp=function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));/* Code by Daniel using Claude November 28, 2026 */};
 // The bottom edge is open along its whole width; a door stays within the middle of its painted opening.
 const side=t.edgeDirection==='left'||t.edgeDirection==='right',open=t.edgeDirection==='front';
 const point=side?{x:t.x,y:clamp(p.y,Math.max(y+1.5,t.y-h/4),Math.min(y+h-1.5,t.y+h/4))}
  :{x:open?clamp(p.x,x+1.5,x+w-1.5):clamp(p.x,Math.max(x+1,t.x-w/4),Math.min(x+w-1,t.x+w/4)),y:t.y};
 if(Math.hypot(point.x-t.x,point.y-t.y)<.5||!Exploration.free(point,roomMap(),true))return t;
 return {...t,x:point.x,y:point.y};
 /* Code by Daniel using Claude November 28, 2026 */
}
function installEdgeWalk30(){
 g.edge30={walking:null,blocked:0,last:null};
 const request=requestAction;
 requestAction=function requestNearestDoorway30(t,keepJourney){return request(nearestDoorway30(t),keepJourney);/* Code by Daniel using Claude November 28, 2026 */};
 /* Code by Daniel using Claude November 28, 2026 */
}
// A small corner of the floor's outline catches the walker: slip around it rather than stop.
// Only a short sidestep, so tables and benches still stop you as before.
function slipCorner30(input,direction){
 const map=roomMap(),p=state.player,[sx,sy]=edgeStep30(direction),px=sy,py=sx;
 for(let o=.6;o<=4;o+=.6)for(const side of [1,-1]){
  const q={x:p.x+px*o*side,y:p.y+py*o*side};
  if(Exploration.free(q,map,true)&&Exploration.free({x:q.x+sx*1.2,y:q.y+sy*1.2},map,true))return {x:sx+px*side*.8,y:sy+py*side*.8};
 }
 return input;
 /* Code by Daniel using Claude November 28, 2026 */
}
// Called each frame with the walker's keys/stick input, before it moves.
function edgeSteer30(input,dt){
 const e=g.edge30;if(!e)return input;
 const p={...state.player},moved=e.last&&e.room===state.room?{x:p.x-e.last.x,y:p.y-e.last.y}:null;
 e.last=p;e.room=state.room;
 if(g.transition||panel.open||state.riding||g.slide||coopEnabled28()){e.walking=null;e.blocked=0;return input;}
 const direction=edgeDirection30(input);
 if(e.walking){
  // Holding the same way keeps the walk to the doorway going; another way takes over.
  if(!g.pending||g.pending.room!==state.room){e.walking=null;}
  else if(!direction||direction===e.walking)return {x:0,y:0};
  else e.walking=null;
 }
 if(!direction||!moved||g.pending||g.steps.length||g.sceneAge<.8){e.blocked=0;return input;}
 const [sx,sy]=edgeStep30(direction),progress=moved.x*sx+moved.y*sy;
 e.blocked=progress<.003?e.blocked+dt:0;
 if(e.blocked<.1)return input;
 if(!atFrameEdge30(direction))return slipCorner30(input,direction);
 if(e.blocked<EDGE30.dwell)return input;
 const found=edgeExit30(direction);if(!found)return input;
 e.blocked=0;
 if(found.gap<=EDGE30.beside){activate(found.exit);return {x:0,y:0};}
 if(requestAction(found.exit)){e.walking=direction;return {x:0,y:0};}
 return input;
 /* Code by Daniel using Claude November 28, 2026 */
}
