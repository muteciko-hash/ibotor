/* TorBox: afişleri telefonda saklar ve sayfayı internet yavaşken de açar */
const IMG='posters-v1',APP='app-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.destination==='image'){
    e.respondWith((async()=>{
      const c=await caches.open(IMG);
      const m=await c.match(r.url,{ignoreVary:true});
      if(m)return m;
      try{
        const res=await fetch(r);
        if(res&&(res.ok||res.type==='opaque'))e.waitUntil(c.put(r.url,res.clone()));
        return res;
      }catch(err){return Response.error()}
    })());
    return;
  }
  if(u.origin===location.origin&&!u.pathname.endsWith('/sw.js')){
    e.respondWith((async()=>{
      const c=await caches.open(APP);
      const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res});
      net.catch(()=>{});
      try{
        return await Promise.race([net,new Promise((_,rej)=>setTimeout(rej,4000))]);
      }catch(err){
        const m=await c.match(r,{ignoreSearch:true});
        return m||net;
      }
    })());
  }
});
