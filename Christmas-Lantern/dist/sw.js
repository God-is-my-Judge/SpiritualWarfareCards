'use strict';
// Offline copy of the game (Claude for Daniel, 30 November 2026).
// Online, every file comes from the network as usual, and a copy is kept. With no connection,
// or a connection that has stalled, the kept copy is served instead. "Save for offline" in
// Settings (offline-save.js) fetches every file the game has, so all of it plays offline.
// The same file serves Christmas Lantern and Unearthed; each keeps its own copy, named by scope.
const CACHE='offline:'+new URL(self.registration.scope).pathname;
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];
const STALLED=8000;

self.addEventListener('install',function installOffline(){self.skipWaiting();
 /* Code by Daniel using Claude November 30, 2026 */
});
self.addEventListener('activate',function activateOffline(event){event.waitUntil(self.clients.claim());
 /* Code by Daniel using Claude November 30, 2026 */
});

// One key per file: no query string, and a folder means its index.html.
function offlineKey(url){
 const u=new URL(url);u.hash='';u.search='';if(u.pathname.endsWith('/'))u.pathname+='index.html';return u.href;
 /* Code by Daniel using Claude November 30, 2026 */
}

self.addEventListener('fetch',function offlineFetch(event){
 const request=event.request;if(request.method!=='GET')return;
 // The Save button's own downloads, and the list of files, always go straight to the network.
 if(request.headers.has('x-offline-save'))return;
 const url=new URL(request.url),local=url.href.startsWith(self.registration.scope);
 if(!local&&!FONT_HOSTS.includes(url.hostname))return;
 if(local&&url.pathname.endsWith('/offline-files.json'))return;
 const key=local?offlineKey(url):url.href;
 event.respondWith(request.headers.has('range')?rangeFromCopy(request,key):networkFirst(request,key));
 /* Code by Daniel using Claude November 30, 2026 */
});

async function networkFirst(request,key){
 const cache=await caches.open(CACHE),kept=await cache.match(key);
 const network=fetch(request).then(function keepCopy(response){
  // A file saved for offline keeps the copy Save made (it carries its version); the page
  // refreshes those itself when the game is updated. Anything else is kept as it arrives.
  if(response.status===200&&(response.type==='basic'||response.type==='cors')&&!kept?.headers.has('x-offline-hash'))
   cache.put(key,response.clone()).catch(function noRoom(){/* Code by Daniel using Claude November 30, 2026 */});
  return response;
  /* Code by Daniel using Claude November 30, 2026 */
 });
 if(!kept)return network;
 if(self.navigator&&self.navigator.onLine===false)return kept;
 const stalled=new Promise(function waitForNetwork(resolve){setTimeout(resolve,STALLED,kept);/* Code by Daniel using Claude November 30, 2026 */});
 return Promise.race([network.catch(function useCopy(){return kept;/* Code by Daniel using Claude November 30, 2026 */}),stalled]);
 /* Code by Daniel using Claude November 30, 2026 */
}

// Music asks for byte ranges. A kept copy answers them itself; otherwise the network does.
async function rangeFromCopy(request,key){
 const kept=await caches.match(key,{cacheName:CACHE});
 // Online, only a saved copy answers; a copy kept in passing might be out of date.
 if(!kept)return fetch(request);
 if(!kept.headers.has('x-offline-hash')&&self.navigator.onLine!==false){try{return await fetch(request);}catch{}}
 const blob=await kept.blob(),size=blob.size,m=/bytes=(\d*)-(\d*)/.exec(request.headers.get('range')||'');
 let start=0,end=size-1;
 if(m&&m[1])start=Number(m[1]);
 if(m&&m[2])end=m[1]?Math.min(Number(m[2]),size-1):size-1;
 if(m&&!m[1]&&m[2])start=Math.max(0,size-Number(m[2]));
 if(start>=size)return new Response(null,{status:416,headers:{'content-range':'bytes */'+size}});
 return new Response(blob.slice(start,end+1),{status:206,headers:{
  'content-type':kept.headers.get('content-type')||'application/octet-stream',
  'content-range':'bytes '+start+'-'+end+'/'+size,'content-length':String(end-start+1),'accept-ranges':'bytes'}});
 /* Code by Daniel using Claude November 30, 2026 */
}
