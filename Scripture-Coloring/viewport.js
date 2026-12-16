'use strict';
// Pure geometry shared with the portrait, landscape and pointer tests.
// CSS pixels are measured from the top left, independent of reading direction.
const Viewport = {
  box(width,height,immersive){
    const w=immersive?Math.max(width,height*1.5):width;
    return {w,h:immersive?w/1.5:height,vw:width,vh:height};
    /* Code by Daniel using ChatGPT December 12, 2026 */
  },
  pan(box,z,x,y){
    return [Math.min(0,Math.max(x,box.vw-box.w*z)),Math.min(0,Math.max(y,box.vh-box.h*z))];
    /* Code by Daniel using ChatGPT December 12, 2026 */
  },
  image(box,z,x,y,px,py){
    return [Math.floor((px-x)*1536/(box.w*z)),Math.floor((py-y)*1024/(box.h*z))];
    /* Code by Daniel using ChatGPT December 12, 2026 */
  },
  place(space,width,height,x,y){
    const lowX=space.left+8,lowY=space.top+8;
    return [Math.max(lowX,Math.min(space.right-width-8,x)),Math.max(lowY,Math.min(space.bottom-height-8,y))];
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
};
if(typeof module!=='undefined')module.exports=Viewport;
