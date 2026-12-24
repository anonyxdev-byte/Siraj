/* Siraj AI hors ligne. La version est remplacée à chaque construction. */
const VERSION='1';
const SHELL='siraj-shell-'+VERSION,AUDIO='siraj-audio';
const FILES=["./", "index.html", "app.css", "pages.css", "config.js", "data.js", "ai.js", "extra.js", "more.js", "app.js", "manifest.webmanifest", "favicon.svg", "mark.svg", "prophetes.webp", "fatiha.mp3", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "a-propos.html", "faq.html", "douas.html", "sourates.html", "priere.html", "confidentialite.html", "LICENCES.txt", "naskhsiraj-400.woff2", "sanssiraj-400.woff2", "sanssiraj-500.woff2", "sanssiraj-600.woff2", "serifsiraj-400-italic.woff2", "serifsiraj-400.woff2"];
const root=new URL('./',self.location).href;

self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(keys=>Promise.all(keys.filter(k=>k.startsWith('siraj-shell-')&&k!==SHELL).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim())));

self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.hostname.endsWith('mp3quran.net'))return e.respondWith(audio(req));
 if(url.origin!==location.origin)return;
 /* Les réglages sont relus en ligne pour qu’un changement soit pris en compte. */
 if(url.pathname.endsWith('/config.js'))return e.respondWith(fetch(req).then(res=>{
  if(res.ok){const copy=res.clone();e.waitUntil(caches.open(SHELL).then(c=>c.put(req,copy)))}
  return res;
 }).catch(()=>caches.match(req,{ignoreSearch:true})));
 e.respondWith(caches.open(SHELL).then(async cache=>{
  const hit=await cache.match(req,{ignoreSearch:true});
  if(hit)return hit;
  try{return await fetch(req)}
  catch(err){if(req.mode==='navigate'){const home=await cache.match(root);if(home)return home}throw err}
 }));
});

/* Sourate téléchargée : servie depuis l’appareil, y compris par morceaux. */
async function audio(req){
 const hit=await (await caches.open(AUDIO)).match(req.url);
 if(!hit)return fetch(req);
 const range=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');
 if(hit.type==='opaque'||!range)return hit;
 const blob=await hit.blob();
 let start=range[1]?+range[1]:0,end=range[2]?+range[2]:blob.size-1;
 if(!range[1]&&range[2]){start=Math.max(0,blob.size-+range[2]);end=blob.size-1}
 end=Math.min(end,blob.size-1);
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${start}-${end}/${blob.size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
