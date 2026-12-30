(async function(){
 const urls=['campus-00-8a152a2ba1.bin', 'campus-01-06391bccde.bin', 'campus-02-639eae2fcb.bin', 'campus-03-0a5f4ccccf.bin', 'campus-04-a96892657f.bin', 'campus-05-0b5471dd89.bin', 'campus-06-cc8419f179.bin', 'campus-07-7f8a951ad0.bin', 'campus-08-1926370f32.bin', 'campus-09-ba62f05447.bin', 'campus-10-0575530a25.bin', 'campus-11-3335927067.bin', 'rooms-358f9ab31d.bin', 'surfaces-6849f51686.bin', 'hdsigns-geo-b7ad02ce8c.bin'],block=8388608,mesh=new Uint8Array(92644122),n=urls.length-3,total=104404304,lengths=[8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 369434, 3950352, 7742802, 67028]
 const text=document.getElementById('info'),progress=document.querySelector('#splash progress')
 const CACHE='zy2-campus-assets-v3'
 let completed=0,queue=0,cachedCount=0,rooms,floor,hdsigns,cache=null
 try{if('caches'in window)cache=await caches.open(CACHE)}catch{}
 const show=()=>{
  const pc=Math.min(100,Math.round(completed*100/total))
  const verb=cachedCount===urls.length?'从本地缓存载入校园资源':cachedCount>0?'载入校园资源（含缓存）':'下载校园资源'
  text.textContent=verb+'  '+pc+'%  ·  '+Math.round(completed/1048576)+' / '+Math.ceil(total/1048576)+' MB'
  const mapped=Math.round(5+pc*.60)
  progress.setAttribute('value',String(mapped))
  progress.value=mapped
 }
 async function loadChunk(url,expectedLen){
  const reqUrl=new URL('./'+url,location.href).href
  if(cache){
   try{
    const hit=await cache.match(reqUrl)
    if(hit){
     const buf=new Uint8Array(await hit.arrayBuffer())
     if(buf.length===expectedLen){cachedCount++;return buf}
    }
   }catch{}
  }
  for(let retry=0;retry<3;retry++){
   try{
    const r=await fetch('./'+url)
    if(!r.ok)throw Error('HTTP '+r.status)
    const clone=cache?r.clone():null
    const a=new Uint8Array(await r.arrayBuffer())
    if(a.length!==expectedLen)throw Error('资源不完整')
    if(cache&&clone)cache.put(reqUrl,clone).catch(()=>{})
    return a
   }catch(e){
    if(retry===2)throw e
    await new Promise(r=>setTimeout(r,500*(retry+1)))
   }
  }
 }
 async function worker(){
  while(queue<urls.length){
   const idx=queue++
   const a=await loadChunk(urls[idx],lengths[idx])
   if(idx<n)mesh.set(a,idx*block)
   else if(idx===n)rooms=a
   else if(idx===n+1)floor=a
   else hdsigns=a
   completed+=a.length
   show()
  }
 }
 try{
  if(location.protocol==='file:')throw Error('请通过静态网站访问，离线游玩请使用单文件版')
  show()
  await Promise.all(Array.from({length:4},worker))
  if(cache){
   const keep=new Set(urls.map(u=>new URL('./'+u,location.href).href))
   cache.keys().then(keys=>Promise.all(keys.filter(k=>!keep.has(k.url)).map(k=>cache.delete(k)))).catch(()=>{})
  }
  text.textContent='正在解析教室与地形数据'
  progress.setAttribute('value','66');progress.value=66
  window.readyCampus={web:true,mesh:()=>mesh,hdsigns:()=>hdsigns,rooms:()=>rooms,floor:()=>{delete window.readyCampus;return floor}}
  const a=document.createElement('script')
  a.src='./app-74688d5e0b.js'
  a.onerror=()=>{text.textContent='启动失败，请刷新重试'}
  document.body.append(a)
 }catch(e){
  text.textContent='加载失败 · '+e.message
  const b=document.createElement('button')
  b.textContent='重新加载'
  b.onclick=()=>location.reload()
  text.append(b)
 }
})()
