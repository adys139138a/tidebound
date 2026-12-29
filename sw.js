'use strict'
const build={"version":"4698529115bf85b6","cover":"sky-d2c4660eaed7.webp","tall":"sea-66876776b75b.webp","shell":"4698529115bf85b67c80cd0ebe4ddcee8fb6803b90633f8a71be3f5a17081619"}
const base=self.registration.scope,book='tidebound-sky-'+build.version
const resources=['',build.cover,build.tall,'crest.png','crest-192.png','crest-512.png','arena.webmanifest'].map(name=>new URL(name,base).href)
const fingerprint=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('')
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(book)
 for(const mode of ['force-cache','reload']){
  try{
   const res=await fetch(base,{cache:mode,credentials:'omit',redirect:'error'})
   if(res.ok&&await fingerprint(await res.clone().arrayBuffer())===build.shell){
    await cache.put(base,res)
    return self.skipWaiting()
   }
  }catch{}
 }
 throw Error('Edition unavailable')
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 const prior=(await caches.keys()).filter(k=>k.startsWith('tidebound-sky-')&&k!==book)
 await Promise.all(prior.slice(0,-1).map(k=>caches.delete(k)))
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const url=new URL(req.url)
 url.hash='';url.search=''
 if(url.href===base+'index.html')url.href=base
 if(!resources.includes(url.href))return
 e.respondWith((async()=>{
  const cache=await caches.open(book)
  const hit=await cache.match(url.href)
  if(url.href!==base){
   if(hit)return hit
   try{
    const res=await fetch(req)
    if(res.ok){try{await cache.put(url.href,res.clone())}catch{}}
    return res
   }catch{
    if(url.pathname.endsWith('.webmanifest'))return new Response('{}',{headers:{'content-type':'application/manifest+json'}})
    const tiny=Uint8Array.from(atob('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='),c=>c.charCodeAt(0))
    return new Response(tiny,{headers:{'content-type':'image/gif'}})
   }
  }
  if(!hit)return fetch(req)
  if(self.navigator.onLine===false)return hit
  const task=fetch(base,{cache:'no-cache',credentials:'omit',redirect:'error'}).then(async r=>{
   if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))return hit
   const str=await r.clone().text()
   return str.includes('id="gateStyle"')&&str.includes('id="access"')?r:hit
  }).catch(()=>hit)
  return Promise.race([task,new Promise(resolve=>setTimeout(()=>resolve(hit),1450))])
 })())
})
