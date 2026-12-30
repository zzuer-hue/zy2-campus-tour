(async function(){
 const urls=['campus-00-5f5e900b91.bin', 'campus-01-15186f3c20.bin', 'campus-02-7b53d06cb3.bin', 'campus-03-a2b55d2554.bin', 'campus-04-d991cd3812.bin', 'campus-05-c07df74584.bin', 'campus-06-303afc27cb.bin', 'campus-07-2e027aa8c7.bin', 'campus-08-36b7f322de.bin', 'campus-09-4df05d50f7.bin', 'campus-10-51ea1e8dbf.bin', 'campus-11-f78b1721d9.bin', 'rooms-beb74a61cf.bin', 'surfaces-57721451cc.bin', 'hdsigns-geo-070165656b.bin'],block=8388608,mesh=new Uint8Array(92644122),n=urls.length-3,total=103806509,lengths=[8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 8388608, 369434, 3352557, 7742802, 67028]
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
  a.src='./app-4e9cb867b8.js'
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
