// The bundled content remains available offline. Accept only a complete newer set.
(function(){
'use strict'
const source='https://raw.githubusercontent.com/viktor005675600-ops/dgs-releases/main/site-latest.json'
const root='https://github.com/viktor005675600-ops/dgs-releases/releases/download/'
function version(v){
 const m=/^(\d{1,3})\.(\d{1,3}) \((\d{1,9})\)$/.exec(v)
 if(!m)throw Error('version')
 return +m[3]
}
function merge(d,x){
 const current=version(d.build),oldBase=version(d.downloads[0].version)
 const latest=version(x.build),base=version(x.downloads[0].version)
 if(latest<current||base<oldBase||base>latest||latest===current&&base===oldBase)return false
 const bv=x.downloads[0].version
 if(x.downloads.length!==3||x.build.split(' ')[0]!==bv.split(' ')[0])return false
 const prefix='DGS_'+bv.replace(' (','_').replace('.','_').replace(')','')+'_'
 function valid(url,suffix){
  if(typeof url!=='string'||!url.startsWith(root))return false
  const rest=url.slice(root.length).split('/')
  return rest.length===2&&/^[\w.-]+$/.test(rest[0])&&rest[1].toLowerCase()===(prefix+suffix).toLowerCase()
 }
 const suffixes=['ARM64.apk','ARMv7.apk','Windows_x64.zip']
 if(!valid(x.checksumsUrl,'SHA256.txt')||x.downloads.some((f,i)=>f.version!==bv||!valid(f.url,suffixes[i])||!Number.isSafeInteger(f.bytes)||f.bytes<1))return false
 if(base===oldBase&&x.downloads.some((f,i)=>f.url!==d.downloads[i].url||f.bytes!==d.downloads[i].bytes))return false
 const p=x.smartPatch
 if(latest>base?(!p||p.id!==latest||p.base!==bv||typeof p.info!=='string'||p.info.length>300):!!p)return false
 if(!Array.isArray(x.history)||x.history.length!==(p?2:1)||x.history[0][0]!==x.build||x.history.at(-1)[0]!==bv||!x.history.every(h=>Array.isArray(h)&&/^\d{4}-\d\d-\d\d$/.test(h[1])&&typeof h[2]==='string'&&h[2].length<=9000))return false
 const archive=[]
 if(p){
  if(!Array.isArray(x.archive)||!x.archive.length||x.archive.length>3)return false
  for(const a of x.archive){
   if(!Number.isSafeInteger(a.bytes)||a.bytes<1||typeof a.note!=='string')return false
   archive.push({title:'Smart Update · '+x.build,bytes:a.bytes,note:a.note,date:x.history[0][1]})
  }
 }
 if(base>oldBase){
  archive.push(...d.downloads.map(f=>({...f,title:f.version+' · '+f.title})))
  d.downloads=d.downloads.map((f,i)=>({...f,url:x.downloads[i].url,bytes:x.downloads[i].bytes,version:bv,date:x.history.at(-1)[1]}))
  d.checksumsUrl=x.checksumsUrl
 }
 d.build=x.build
 d.smartPatch=p?{id:latest,base:bv,info:p.info}:null
 d.history.unshift(...x.history.filter(h=>!d.history.some(v=>v[0]===h[0])))
 d.archive.unshift(...archive)
 return true
}
if(typeof module!=='undefined'&&module.exports){module.exports=merge;return}
let busy=false,last=0
async function refresh(){
 if(document.hidden||busy||Date.now()-last<60000)return
 busy=true;last=Date.now()
 try{
  const response=await fetch(source+'?t='+Math.floor(last/60000),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
  if(!response.ok)return
  const raw=await response.text()
  if(raw.length<65536&&merge(window.DGS,JSON.parse(raw)))window.dispatchEvent(new Event('dgs-release'))
 }catch{/* Keep the verified local copy when GitHub is unreachable. */}
 finally{busy=false}
}
refresh()
document.addEventListener('visibilitychange',refresh)
window.addEventListener('pageshow',refresh)
setInterval(refresh,300000)
})()
