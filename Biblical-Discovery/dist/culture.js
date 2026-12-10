'use strict';
// A parallel route to the real exhibit. Excavation tools and their seals keep their own records.
window.BD_CULTURE = {
 total(board) {
  return board.notes.length;
  /* Code by Daniel using ChatGPT November 23, 2026 */
 },
 progress(site) {
  const d = digState(site);
  return d.culture ||= {step:0, cursor:0, pieces:[0,0,0], roofs:[], active:false, interpret:false, explained:false};
  /* Code by Daniel using ChatGPT November 23, 2026 */
 },
 clean(site, raw) {
  const board = BD_CULTURE_BOARDS[site.id];
  const bounded = (value, max) => Number.isInteger(value) ? Math.max(0, Math.min(value,max)) : 0;
  const step = bounded(raw.step,BD_CULTURE.total(board));
  return {step,cursor:bounded(raw.cursor,(board.windows?.length || 1)-1),
   pieces:[0,1,2].map(i=>bounded(raw.pieces?.[i],2)),
   roofs:[...new Set(Array.isArray(raw.roofs) ? raw.roofs.filter(n=>Number.isInteger(n)&&n>=0&&n<5) : [])],
   active:raw.active===true,interpret:step===BD_CULTURE.total(board)&&raw.interpret===true,explained:step===BD_CULTURE.total(board)&&raw.explained===true};
  /* Code by Daniel using ChatGPT November 23, 2026 */
 },
 invitation(site) {
  return '<button class="button culture-invite" data-culture-enter="'+site.id+'">Play '+escapeHTML(BD_CULTURE_BOARDS[site.id].title)+' <small>Another way to earn this find →</small></button>';
  /* Code by Daniel using ChatGPT November 23, 2026 */
 },
 open(site) {
  const state=BD_CULTURE.progress(site);
  state.active=true;
  BD_FIELD.touch(site.id);
  const b=BD_CULTURE_BOARDS[site.id];
  const art=BD_ART.catalog?.['find-'+site.art] || 'find-'+site.art;
  openPanel('FIELD WORKSHOP · '+site.place.toUpperCase(),
   '<article class="culture-page" data-culture-site="'+site.id+'"><header><img alt="Study illustration of '+escapeHTML(site.artifact)+'" src="'+BD_ART.assetURL('assets/'+art+'.webp')+'"><div><h2>'+escapeHTML(b.title)+'</h2><p>'+escapeHTML(b.opening)+'</p></div></header><section id="culture-work"></section><div class="culture-links"><button type="button" class="text-help" data-culture-action="field">Use the excavation tools</button>'+BD_FIELD.sources(site)+'</div></article>','culture');
  if(BD_CAMP.active()&&game.site===site){
   const panel=$('#panel');
   const [x]=BD_CAMP.layout(site).work;
   panel.classList.add('camp-workshop-panel');
   panel.dataset.workshopSide=x<W/2?'left':'right';
   const cleanup=game.dialogCleanup;
   game.dialogCleanup=()=>{
    panel.classList.remove('camp-workshop-panel');
    delete panel.dataset.workshopSide;
    cleanup?.();
   };
  }
  const work=$('#culture-work');
  if(['sort','mosaic'].includes(b.mode) && site.id!=='thebes'){
   BD_IMMERSION.dragTiles(work,'.culture-slip','[data-culture-action="file"]',null,slot=>{
    BD_CULTURE.act(site,'file',Number(slot.dataset.index));
   /* Code by Daniel using ChatGPT November 30, 2026 */
});
  }else if(b.mode==='inlay'){
   let piece;
   BD_IMMERSION.dragTiles(work,'.inlay-strips button','[data-inlay-target]',tile=>{
    piece=Number(tile.dataset.index);
   /* Code by Daniel using ChatGPT November 30, 2026 */
},()=>BD_CULTURE.act(site,'file',piece));
  }
  if(site.id==='nimrud'){
   work.addEventListener('click',event=>{
    const band=event.target.closest('[data-obelisk-band]');
    if(band)BD_CULTURE.act(site,'window',Number(band.dataset.obeliskBand),false);
    /* Code by Daniel using ChatGPT November 30, 2026 */
   });
  }else if(site.id==='qumran'){
   let start;
   work.addEventListener('pointerdown',event=>{
    const sheet=event.target.closest('.scroll-window');
    if(!sheet || !event.isPrimary || event.button!==0 || sheet.closest(':disabled'))return;
    start={x:event.clientX,id:event.pointerId};
    sheet.setPointerCapture(event.pointerId);
    /* Code by Daniel using ChatGPT November 30, 2026 */
   });
   work.addEventListener('pointerup',event=>{
    if(start?.id!==event.pointerId)return;
    const dx=event.clientX-start.x;
    start=null;
    if(Math.abs(dx)<24)return;
    const next=Math.max(0,Math.min(b.windows.length-1,state.cursor-Math.sign(dx)));
    if(next!==state.cursor)BD_CULTURE.act(site,'window',next,false);
    /* Code by Daniel using ChatGPT November 30, 2026 */
   });
   work.addEventListener('lostpointercapture',()=>{start=null;/* Code by Daniel using ChatGPT November 30, 2026 */});
  }
  BD_CULTURE.draw(site);
  /* Code by Daniel using ChatGPT November 23, 2026 */
 /* Code by Daniel using ChatGPT November 30, 2026 */
},
 button(action,label,index='',style='') {
  return '<button type="button" class="culture-tile '+style+'" data-culture-action="'+action+'" data-index="'+index+'">'+escapeHTML(label)+'</button>';
  /* Code by Daniel using ChatGPT November 23, 2026 */
 },
 board(site,b,s) {
  const c=BD_CULTURE,btn=c.button,e=escapeHTML;
  const painting='<img src="'+BD_ART.assetURL('assets/find-'+site.art+'.webp')+'" alt="Study illustration of '+e(site.artifact)+'">';
  let body;
   if(b.mode==='trail') {
    const trail=b.order.slice(0,s.step);
    const tiles=b.grid.flat().map(n=>{
     if(n==='')return '<span></span>';
     const visited=trail.indexOf(n);
     const label=site.id==='avaris' && visited>=0?(visited+1)+' · '+b.tiles[n]:b.tiles[n];
     return btn('tile',label,n,visited>=0?'marked':'');
    /* Code by Daniel using ChatGPT November 30, 2026 */
}).join('');
    let route='';
    if(site.id==='avaris'){
     const cells=b.grid.flat(),columns=b.grid[0].length;
     const points=trail.map(n=>{
      const pos=cells.indexOf(n);
      return [(pos%columns+.5)*100/columns,(Math.floor(pos/columns)+.5)*100/b.grid.length].join(',');
     /* Code by Daniel using ChatGPT November 30, 2026 */
}).join(' ');
     route='<svg class="delta-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
      '<path class="delta-sea" d="M0 0H90Q83 6 83 16Q78 25 67 28Q59 33 50 36Q36 29 24 30Q13 31 0 24Z"/>'+
      '<path class="delta-river" d="M49 104Q46 80 48 65Q50 55 50 48L49 35M48 65Q41 46 33 31M49 59Q56 45 62 30"/>'+
      '<polyline points="'+points+'"/></svg>';
    }
    body='<p>'+e(b.cues[s.step]||'')+'</p><div class="culture-trail '+(site.id==='tel-dan'?'inscribed':'delta')+'" style="--columns:'+b.grid[0].length+'">'+route+tiles+'</div>';
   } else if(b.mode==='sync') {
    const date=b.windows[s.cursor], office=b.offices[s.pieces[0]];
    body='<p>'+e(b.cues[0])+'</p><div class="culture-clocks"><div><small>Delphi · imperial letter</small><strong>'+e(date[0])+'</strong><p>'+e(date[1])+'</p>'+btn('next','Turn date wheel ↻')+'</div><div><small>Corinth · Acts 18:12</small><strong>'+e(office[0])+'</strong><p>'+e(office[1])+'</p>'+btn('office','Turn office wheel ↻')+'</div></div>'+btn('align','Align the two records');
   } else if(b.mode==='dial') {
    const windows=b.windows.map(([name,description],i)=>{
     const current=i===s.cursor,pinned=b.targets.slice(0,s.step).includes(i);
     const detail=site.id==='nimrud' && current?'<small>'+e(description)+'</small>':'';
     return '<button type="button" data-culture-action="window" data-index="'+i+'" aria-pressed="'+current+'">'+(pinned?'✓ ':'')+e(name)+detail+'</button>';
     /* Code by Daniel using ChatGPT November 30, 2026 */
    }).join('');
    let object;
    if(site.id==='nimrud'){
     const bands=b.windows.map((_,i)=>'<span data-obelisk-band="'+i+'" class="'+(i===s.cursor?'inspected':'')+'" style="top:'+(16+i*14.4)+'%"></span>').join('');
     object='<div class="obelisk-face">'+painting+'<div aria-hidden="true">'+bands+'</div></div>';
    }else{
     const [name,description]=b.windows[s.cursor];
     object='<div class="scroll-window" data-no-bible-links>'+painting+'<div><strong>'+e(name)+'</strong><p>'+e(description)+'</p></div></div>';
    }
    body='<p>'+e(b.cues[s.step]||'')+'</p><div class="dial-object '+(site.id==='nimrud'?'obelisk':'scroll-sheet')+'">'+object+'<div class="culture-windows">'+windows+'</div></div>';
    if(s.step<b.notes.length)body+=btn('pin','Mark this '+b.dialLabel.toLowerCase());
   } else if(b.mode==='pool') {
    body='<div class="culture-pools" aria-label="Plan of two adjoining pools">'+b.tiles.map((label,i)=>btn('roof',label,i,'bank pos-'+i+(s.roofs.includes(i)?' roofed':'')+(i>4?' water':''))).join('')+'</div><p>'+s.roofs.length+' of five walkways roofed</p>';
   } else if(b.mode==='timber') {
    body='<div class="culture-hull">'+['Bow','Midships','Stern'].map((label,i)=>'<div class="plank plank-'+i+'"><button class="timber-patch" data-culture-action="turn" data-index="'+i+'" aria-label="Turn '+label+' patch, '+c.angles[s.pieces[i]]+' grain; surrounding plank '+c.angles[c.joints[i]]+'"><i style="--grain:'+s.pieces[i]*60+'deg"></i><span>'+label+' ↻</span></button></div>').join('')+'</div>'+btn('fit','Test the joints');
   } else if(b.mode==='inlay'){
    const rows=b.cards.map(([fragment,clue,piece],i)=>{
     const filled=i<s.step;
     const gap='<b class="inlay-gap">'+(filled?e(b.bins[piece]):'…')+'</b>';
     return '<div class="inlay-line" '+(i===s.step?'data-inlay-target':'')+'><small>'+e(clue)+'</small><span>'+e(fragment).replace('…',gap)+'</span></div>';
    /* Code by Daniel using ChatGPT November 30, 2026 */
}).join('');
    body='<div class="inlay-bench">'+painting+'<div class="inlay-stone">'+rows+'</div></div>'+(s.step<b.cards.length?'<div class="inlay-strips">'+b.bins.map((tile,i)=>btn('file',tile,i)).join('')+'</div>':'');
   } else {
    const card=b.cards[s.step];
    const slip=card?'<div class="culture-slip"><strong>'+e(card[0])+'</strong><span>'+e(card[1])+'</span></div>':'';
    const caption=b.mode==='mosaic'?'<small class="mosaic-caption">Teaching layout</small>':'';
    const bins=b.bins.map((label,i)=>{
     const picture=b.mode==='mosaic' && i===0?painting:'';
     const filed=b.cards.slice(0,s.step).filter(row=>row[2]===i);
     return '<div><button type="button" class="culture-tile" data-culture-action="file" data-index="'+i+'"><span>'+e(label)+'</span>'+picture+
      filed.map(row=>'<small class="culture-filed">✓ '+e(row[0])+'</small>').join('')+'</button></div>';
     /* Code by Daniel using ChatGPT November 30, 2026 */
    }).join('');
    body=slip+'<div class="culture-bins '+b.mode+'">'+bins+caption+'</div>';
   }
  return body;
  /* Code by Daniel using ChatGPT November 30, 2026 */
 },
 draw(site,focusAction) {
  const c=BD_CULTURE,b=BD_CULTURE_BOARDS[site.id],s=c.progress(site),work=$('#culture-work');
  const finished=s.step===c.total(b),e=escapeHTML,btn=c.button;
  const board=c.board(site,b,s);
  let body=finished?'<fieldset class="culture-finished" disabled aria-label="Your finished board">'+board+'</fieldset>':'<p class="culture-guide">'+e(b.guide)+'</p>'+board;
  body+='<p role="status" class="culture-feedback">'+e(b.notes[s.step-1]||'')+'</p>';
  if(s.explained){
   body+='<p class="culture-note">'+e(b.answers[b.correct])+'</p>'+BD_FIELD.sources(site)+'<p>'+e(b.reflection)+'</p>'+btn('collect',game.save.finds[site.id]?'Visit the display →':'Bring the find home →')+(game.save.finds[site.id]?btn('replay','Play again'):'');
  }else if(finished){
   body+='<h3>'+e(b.question)+'</h3><div class="culture-choices">'+b.answers.map((answer,i)=>btn('answer',answer,i)).join('')+'</div>';
  }
  work.innerHTML=body;
  $('.culture-links .field-citations').hidden=s.explained;
  if(focusAction){
   const target=work.querySelector('[data-culture-action="'+focusAction+'"][aria-pressed="true"]')||work.querySelector('[data-culture-action="'+focusAction+'"]');
   target?.focus();
  }
  /* Code by Daniel using ChatGPT November 30, 2026 */
 },
 angles:['horizontal','rising diagonal','falling diagonal'],joints:[1,0,2],
 act(site,action,i,focus=true) {
  const c=BD_CULTURE, b=BD_CULTURE_BOARDS[site.id], s=c.progress(site);
  const note=msg=>{$('.culture-feedback').textContent=msg;};
  if(action==='replay' && s.explained && game.save.finds[site.id]){
   const second=s.wgSecond;
   delete digState(site).culture;
   if(second)c.progress(site).wgSecond={...second,active:false};
   c.open(site);return;
  }
  if(action==='field'){openDig(site);return;}
  if(action==='collect'&&s.explained){
   s.active=false;persist();
   if(game.save.finds[site.id])visitDisplay(site);else finishDiscovery(site);
   return;
  }
  if(action==='answer' && !s.explained && s.step===c.total(b)){
   if(i!==b.correct){note('Compare that claim with your field observation. '+b.notes.at(-1));return;}
   s.interpret=true;s.explained=true;persist();c.draw(site,'collect');return;
  }
  if(s.step>=c.total(b))return;
  let fits=false;
  if(action==='file')fits=i===b.cards[s.step][2];
  if(action==='tile')fits=i===b.order[s.step];
  if(action==='window'){
   s.cursor=i;persist();c.draw(site,focus?'window':null);return;
  }
  if(action==='next'||action==='prev'){
   s.cursor=(s.cursor+(action==='next'?1:-1)+b.windows.length)%b.windows.length;
   persist();c.draw(site,action);return;
  }
  if(action==='office'){s.pieces[0]=(s.pieces[0]+1)%b.offices.length;persist();c.draw(site,'office');return;}
  if(action==='align'){
   if(s.cursor!==1||s.pieces[0]!==2){note('Look for Claudius around AD 52 and the proconsul named by Luke.');return;}fits=true;
  }
  if(action==='pin')fits=s.cursor===b.targets[s.step];
  if(action==='roof'){
   if(i>4){note('There is water under that span. Look for stone that can support columns.');return;}
   if(s.roofs.includes(i)){note('That walkway already has a roof.');return;}
   s.roofs.push(i);fits=s.roofs.length===5;
   if(!fits){persist();c.draw(site);$('#culture-work [data-index="'+i+'"]').focus({preventScroll:true});return;}
  }
  if(action==='turn'){
   s.pieces[i]=(s.pieces[i]+1)%3;persist();c.draw(site);
   const patch=$('#culture-work [data-index="'+i+'"]');patch.focus({preventScroll:true});note(patch.getAttribute('aria-label'));return;
  }
  if(action==='fit'){
   const joint=s.pieces.findIndex((v,j)=>v!==c.joints[j]);
   if(joint!==-1){$('.plank-'+joint).classList.add('open-joint');note(['Bow','Midships','Stern'][joint]+' needs '+c.angles[c.joints[joint]]+' grain. Follow the outer wood lines.');return;}fits=true;
  }
  if(!fits && b.mode==='inlay'){
   const gap=$('[data-inlay-target] .inlay-gap');
   gap.textContent=b.bins[i];gap.classList.add('misfit');
   note('Compare the whole word with the key, then try another strip.');return;
  }
  if(!fits){note(b.mode==='trail'?b.cues[s.step]:b.mode==='dial'?'Keep looking. '+b.cues[s.step]:'Read the clue on the slip again. '+b.cards[s.step][1]);return;}
  s.step++;persist();c.draw(site,s.step===c.total(b)?'answer':action);
  /* Code by Daniel using ChatGPT November 23, 2026 */
 /* Code by Daniel using ChatGPT November 30, 2026 */
},
 install() {
  document.addEventListener('click',function cultureControls(event){
   const control=event.target.closest('button');if(!control)return;
   const id=control.dataset.cultureEnter||control.closest('[data-culture-site]')?.dataset.cultureSite;
   const site=BD_SITES.find(item=>item.id===id);if(!site)return;
   if(control.dataset.cultureEnter)BD_CULTURE.open(site);
   else if(control.dataset.cultureAction)BD_CULTURE.act(site,control.dataset.cultureAction,Number(control.dataset.index));
   /* Code by Daniel using ChatGPT November 23, 2026 */
  });
  /* Code by Daniel using ChatGPT November 23, 2026 */
 }
};
