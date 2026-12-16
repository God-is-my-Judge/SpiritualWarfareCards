'use strict';
// Save for offline (Claude for Daniel, 30 November 2026).
// sw.js keeps a copy of each file as the game loads it. The Settings button fetches the rest,
// from offline-files.json (written by the site build), so the whole game opens and plays with
// no connection at this same address. When the game is updated, a saved copy updates itself
// the next time it is opened online, fetching only the files that changed.
// The same file serves Christmas Lantern and Unearthed.
window.OfflineSave=(function offlineSave(){
 const LIST='offline-files.json',RECORD='offline-record.json';
 const s={name:'the game',scope:null,cache:null,list:null,record:null,busy:false,updating:false,done:0,total:0,error:'',armed:false,views:[]};
 const mode=location.protocol==='file:'?'local':('serviceWorker' in navigator&&'caches' in window&&window.isSecureContext)?'web':'unsupported';
 const mb=function megabytes(n){return Math.max(1,Math.round(n/1e6));/* Code by Daniel using Claude November 30, 2026 */};
 const ready=mode!=='web'?Promise.resolve(null):navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function registered(reg){
  s.scope=reg.scope;s.cache='offline:'+new URL(reg.scope).pathname;return reg;
  /* Code by Daniel using Claude November 30, 2026 */
 }).catch(function noWorker(){return null;/* Code by Daniel using Claude November 30, 2026 */});

 async function loadList(){
  try{const r=await fetch(s.scope+LIST,{cache:'no-store',headers:{'x-offline-save':'1'}});if(r.ok)s.list=await r.json();}catch{}
  return s.list;
  /* Code by Daniel using Claude November 30, 2026 */
 }
 async function readRecord(){
  try{const r=await (await caches.open(s.cache)).match(s.scope+RECORD);s.record=r?await r.json():null;}catch{s.record=null;}
  return s.record;
  /* Code by Daniel using Claude November 30, 2026 */
 }
 // Up to four downloads at a time.
 async function inTurn(items,work){
  let next=0;
  const lane=async function lane(){while(next<items.length)await work(items[next++]);/* Code by Daniel using Claude November 30, 2026 */};
  await Promise.all([lane(),lane(),lane(),lane()]);
  /* Code by Daniel using Claude November 30, 2026 */
 }
 async function keep(cache,url,response,hash){
  const blob=await response.blob(),headers={'content-type':response.headers.get('content-type')||'application/octet-stream','content-length':String(blob.size)};
  if(hash)headers['x-offline-hash']=hash;
  await cache.put(url,new Response(blob,{status:200,headers}));
  /* Code by Daniel using Claude November 30, 2026 */
 }
 // Fonts the game borrows from Google Fonts: the stylesheet, then each font file it names.
 async function keepFonts(cache,urls){
  for(const url of urls||[]){
   try{
    const css=await fetch(url,{mode:'cors',cache:'no-cache'});if(!css.ok)continue;
    const text=await css.clone().text();await keep(cache,url,css);
    for(const m of text.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)){
     if(await cache.match(m[1]))continue;const font=await fetch(m[1],{mode:'cors'});if(font.ok)await keep(cache,m[1],font);
    }
   }catch{}
  }
  /* Code by Daniel using Claude November 30, 2026 */
 }

 async function save(quiet){
  if(s.busy||mode!=='web')return;
  s.busy=true;s.updating=!!quiet;s.error='';s.done=0;s.total=0;render();
  try{
   await ready;if(!s.scope)throw Error('worker');
   if(!await loadList())throw Error(navigator.onLine===false?'offline':'list');
   const cache=await caches.open(s.cache),todo=[];
   for(const f of s.list.files){const kept=await cache.match(s.scope+f.path);if(kept?.headers.get('x-offline-hash')!==f.hash)todo.push(f);}
   s.total=todo.reduce(function add(n,f){return n+f.size;/* Code by Daniel using Claude November 30, 2026 */},0);render();
   if(s.total&&navigator.storage?.estimate){const e=await navigator.storage.estimate();if(e.quota&&e.quota-(e.usage||0)<s.total*1.1)throw Error('space');}
   await inTurn(todo,async function download(f){
    const r=await fetch(s.scope+f.path,{cache:'no-cache',headers:{'x-offline-save':'1'}});
    if(!r.ok)throw Error('file');
    await keep(cache,s.scope+f.path,r,f.hash);s.done+=f.size;render();
    /* Code by Daniel using Claude November 30, 2026 */
   });
   await keepFonts(cache,s.list.external);
   // Files the game no longer uses.
   const wanted=new Set(s.list.files.map(function fileURL(f){return s.scope+f.path;/* Code by Daniel using Claude November 30, 2026 */}));wanted.add(s.scope+RECORD);
   for(const request of await cache.keys())if(request.url.startsWith(s.scope)&&!wanted.has(request.url))await cache.delete(request);
   s.record={version:s.list.version,bytes:s.list.bytes,saved:new Date().toISOString()};
   await cache.put(s.scope+RECORD,new Response(JSON.stringify(s.record),{headers:{'content-type':'application/json'}}));
   if(navigator.storage?.persist)navigator.storage.persist().catch(function notKept(){/* Code by Daniel using Claude November 30, 2026 */});
  }catch(error){
   s.error=navigator.onLine===false?'offline':error.name==='QuotaExceededError'?'space':error.message;
  }finally{s.busy=false;s.updating=false;render();}
  /* Code by Daniel using Claude November 30, 2026 */
 }
 async function remove(){
  if(s.busy)return;
  if(!s.armed){s.armed=true;render();return;}
  s.armed=false;await caches.delete(s.cache);s.record=null;s.error='';render();
  /* Code by Daniel using Claude November 30, 2026 */
 }

 function statusText(){
  const name=s.name,size=s.list?mb(s.list.bytes):null;
  if(mode==='local')return 'This copy is already on your computer, so it plays without the internet.';
  if(mode==='unsupported')return 'This browser can’t keep a copy for offline play. Most current browsers can.';
  if(s.busy)return (s.updating?'Updating your offline copy… ':'Saving… ')+mb(s.done)+' of '+mb(s.total)+' MB';
  if(s.error==='offline')return 'You’re offline. Connect, then choose Save for offline; it picks up where it stopped.';
  if(s.error==='space')return 'There isn’t room on this device'+(size?' (it needs about '+size+' MB)':'')+'. Free some space and try again.';
  if(s.error==='list')return 'Offline saving works when you play from spiritualwarfarecards.com.';
  if(s.error)return 'Saving stopped before it finished. Choose Save for offline again; it picks up where it stopped.';
  if(s.record){
   const when=new Date(s.record.saved).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'});
   const behind=s.list&&s.list.version!==s.record.version?' An update is waiting; it downloads by itself the next time you play online.':'';
   return 'Saved on this device on '+when+' ('+mb(s.record.bytes)+' MB).'+behind;
  }
  return 'Not saved on this device yet'+(size?' (about '+size+' MB)':'')+'.';
  /* Code by Daniel using Claude November 30, 2026 */
 }
 function render(){
  s.views=s.views.filter(function stillShown(v){return v.root.isConnected;/* Code by Daniel using Claude November 30, 2026 */});
  for(const v of s.views){
   v.status.textContent=statusText();
   v.bar.hidden=!s.busy;v.bar.max=Math.max(1,s.total);v.bar.value=s.done;
   v.save.hidden=mode!=='web'||s.error==='list'||(!!s.record&&!s.error&&!s.busy);v.save.disabled=s.busy;
   v.save.textContent=s.error?'Try again':'Save for offline';
   v.remove.hidden=mode!=='web'||!s.record||s.busy;
   v.remove.textContent=s.armed?'Yes, remove the offline copy':'Remove offline copy';
  }
  /* Code by Daniel using Claude November 30, 2026 */
 }
 // The Settings section. style 'details' (Christmas Lantern) or 'row' (Unearthed).
 function settings(container,style,name){
  if(!container)return;
  s.name=name||s.name;
  if(!document.getElementById('offline-save-style'))document.head.insertAdjacentHTML('beforeend','<style id="offline-save-style">.offline-setting progress{display:block;width:100%;height:8px;margin:4px 0 10px;accent-color:#7c8d5b}.offline-setting progress[hidden]{display:none}.offline-actions{display:flex;flex-wrap:wrap;gap:8px}.offline-actions button[hidden]{display:none}.offline-status{margin:6px 0}.setting-row.offline-setting{align-items:flex-start}details.offline-setting .offline-remove{border:1px solid #b7b49b;border-radius:6px;background:#f5ecd3;color:#294534;padding:9px 14px}.setting-row .offline-controls{flex:0 1 300px;font-size:11px}.setting-row .offline-actions{justify-content:flex-end}</style>');
  const about='Keep all of '+name+' on this device, so it opens and plays with no internet connection. Come back to this same page, from a bookmark or your home screen. On iPhone or iPad, add it to your Home Screen so the copy is kept.';
  const controls='<p class="offline-status" role="status"></p><progress class="offline-progress" hidden></progress><div class="offline-actions"><button type="button" class="offline-save primary button small">Save for offline</button> <button type="button" class="offline-remove button secondary small" hidden>Remove offline copy</button></div>';
  const root=document.createElement(style==='row'?'div':'details');
  root.className='offline-setting'+(style==='row'?' setting-row':'');
  root.innerHTML=style==='row'?'<span>Play offline<small>'+about+'</small></span><div class="offline-controls">'+controls+'</div>':'<summary>Play offline</summary><p>'+about+'</p>'+controls;
  container.append(root);
  const v={root,status:root.querySelector('.offline-status'),bar:root.querySelector('.offline-progress'),save:root.querySelector('.offline-save'),remove:root.querySelector('.offline-remove')};
  v.save.onclick=function saveForOffline(){save(false);/* Code by Daniel using Claude November 30, 2026 */};
  v.remove.onclick=remove;
  v.remove.onblur=function disarmRemove(){if(s.armed){s.armed=false;render();}/* Code by Daniel using Claude November 30, 2026 */};
  s.views.push(v);render();
  if(mode==='web')ready.then(function showSaved(){return s.scope&&Promise.all([readRecord(),s.list||loadList()]);/* Code by Daniel using Claude November 30, 2026 */}).then(function shown(){
   if(!s.busy&&!s.list&&!s.record)s.error=navigator.onLine===false?'offline':'list';render();
   /* Code by Daniel using Claude November 30, 2026 */
  });
  /* Code by Daniel using Claude November 30, 2026 */
 }
 // Opened online after an update: refresh a saved copy in the background, once the game has settled.
 async function keepCurrent(){
  await ready;if(!s.scope||navigator.onLine===false||!await readRecord())return;
  if((await loadList())&&s.list.version!==s.record.version)save(true);
  /* Code by Daniel using Claude November 30, 2026 */
 }
 if(mode==='web')window.addEventListener('load',function scheduleRefresh(){setTimeout(keepCurrent,15000);/* Code by Daniel using Claude November 30, 2026 */});
 return {settings,save,mode};
 /* Code by Daniel using Claude November 30, 2026 */
})();
