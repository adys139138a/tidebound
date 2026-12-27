'use strict'
const build={"version":"e5fbb62b942d2b1e","cover":"sky-d2c4660eaed7.webp","tall":"sea-66876776b75b.webp","shell":"e5fbb62b942d2b1e9f04f64faf33bd0d5b48be6f1ab8ff6a00ea06cf11d9ba3e"}
const base=self.registration.scope,book='tidebound-sky-'+build.version
const resources=['',build.cover,build.tall,'crest.png','crest-192.png','crest-512.png','arena.webmanifest'].map(name=>new URL(name,base).href)
const fingerprint=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('')
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(book)
 await Promise.all(resources.map(async url=>{
  const res=await fetch(url,{cache:'no-cache',credentials:'omit',redirect:'error'})
  if(!res.ok)throw Error('Missing shell')
  if(url===base&&await fingerprint(await res.clone().arrayBuffer())!==build.shell)throw Error('Edition mismatch')
  await cache.put(url,res)
 }))
 await self.skipWaiting()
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
  if(!hit)return fetch(req)
  if(url.href!==base)return hit
  const task=fetch(base,{cache:'no-cache',credentials:'omit',redirect:'error'}).then(async r=>{
   if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))return hit
   const str=await r.clone().text()
   return str.includes('id="gateStyle"')&&str.includes('id="access"')?r:hit
  }).catch(()=>hit)
  return Promise.race([task,new Promise(resolve=>setTimeout(()=>resolve(hit),1450))])
 })())
})
