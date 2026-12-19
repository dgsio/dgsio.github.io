const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const repo='viktor005675600-ops/dgs-releases'
const root='https://github.com/'+repo+'/releases/download/'
const read=p=>fs.readFileSync(p,'utf8')
function select(list,current){
 const candidates=[]
 for(const r of list){
  if(r.draft||r.prerelease||!r.published_at)continue
  for(const a of r.assets){
   const m=/^DGS_(\d+)_(\d+)_(\d+)_(ARM64\.apk|ARMv7\.apk|Windows_x64\.zip)$/i.exec(a.name)
   if(m&&+m[3]>current)candidates.push({r,m})
  }
 }
 candidates.sort((a,b)=>+b.m[3]-a.m[3])
 if(!candidates.length)return
 const {r,m}=candidates[0],prefix='DGS_'+m.slice(1,4).join('_')+'_'
 assert(candidates.filter(x=>x.m[3]===m[3]).every(x=>x.r===r&&x.m[1]===m[1]&&x.m[2]===m[2]),'Conflicting releases')
 assert(/^[\w.-]+$/.test(r.tag_name))
 const files=['ARM64.apk','ARMv7.apk','Windows_x64.zip','SHA256.txt'].map(s=>{
  const matches=r.assets.filter(a=>a.name.toLowerCase()===(prefix+s).toLowerCase())
  assert.equal(matches.length,1,'Missing or ambiguous '+s)
  const a=matches[0]
  assert(a.state==='uploaded'&&Number.isSafeInteger(a.size)&&a.size>0)
  assert.equal(a.browser_download_url,root+r.tag_name+'/'+a.name)
  return {url:a.browser_download_url,bytes:a.size}
 })
 const version=m[1]+'.'+m[2]+' ('+m[3]+')'
 const date=new Date(r.published_at).toISOString().slice(0,10)
 const note=(r.body||'').replace(/<!--[\s\S]*?-->/g,'').split(/\r?\n/).map(x=>x.replace(/^[#*>\s-]+/,'').replaceAll('**','').trim()).filter(x=>x&&!/https?:|sha256|<|>|^DGS_/i.test(x)).join(' ').slice(0,900)||'Полные сборки Android и Windows.'
 return {version,date,note,files,id:m[3]}
}
function render(data,x){
 if(x){
 delete data.smartPatch
 const {version,date,note,files}=x
 assert.equal(data.downloads.length,3)
 data.archive.unshift(...data.downloads.map(a=>({...a,title:a.version+' · '+a.title})))
 data.history.unshift([version,date,note])
 data.build=version
 data.downloads=data.downloads.map((a,i)=>({...a,...files[i],version,date}))
 data.checksumsUrl=files[3].url
 }
 return 'window.DGS = '+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+';\n'
}
async function check(a){
 const res=await fetch(a.url,{headers:{Range:'bytes=0-0'},signal:AbortSignal.timeout(25000)})
 await res.body?.cancel()
 assert((res.status===206&&res.headers.get('content-range')==='bytes 0-0/'+a.bytes)||(res.status===200&&Number(res.headers.get('content-length'))===a.bytes),'Download check failed')
}
const publicKey=`-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAgZL11kMdHsmCwr1rctj2
yXBUqruU7oXy/rDo/wbGfdUZg7mNEvMZmBDLBLjixva+hJ2zdxpXq4auVXZthxm+
elXYqjn+5RlODvZRdMScGf/WgHZ25DNJu5nMGF/qX1TAAu7p+/HhMaawA2XnOHiA
aQd+lyjdQYZNBHnvt0nDeDSlhexnHAGz95BdpSmguW0orUUbS+vD0+bT5n0scNL9
sG7ECLqlrUhsDeWwKPJfPLCi1bwZIOlbqDtnE2ILXq/47437ICAW3i1VtCbS0ITp
Li1PnBj4oGDFOEpinLaWNApsqWmw5vhCldxJrWpzJJgxwlgfL2vdRbuU5R09pOF4
iwIDAQAB
-----END PUBLIC KEY-----`
const number=v=>Number(v.match(/\((\d+)\)$/)[1])
const feedName='DGS_SmartUpdate.json'
function decode(raw){
 assert(Buffer.byteLength(raw)<=131072)
 const f=JSON.parse(raw),b=Buffer.from(f.signed,'base64')
 assert(require('node:crypto').verify('sha256',Buffer.concat([Buffer.from('DGS_SMART_UPDATE_V1\n'),b]),publicKey,Buffer.from(f.signature,'base64')),'Invalid Smart Update signature')
 const d=JSON.parse(b)
 assert(d.channel==='stable'&&d.format===1&&Number.isSafeInteger(d.build)&&d.version==='2.0.'+d.build&&d.notes?.trim()&&Array.isArray(d.assets))
 return d
}
const platforms={'windows-x64':'Windows','android-arm64':'Android 64','android-armv7':'Android 32'}
function patch(data,d,list){
 const base=number(data.downloads[0].version)
 if(d.build<=number(data.build))return
 const files=[]
 for(const [platform,label] of Object.entries(platforms)){
  const a=d.assets.filter(a=>a.kind==='patch'&&a.platform===platform&&a.origins.some(o=>o.base===base)).sort((a,b)=>a.bytes-b.bytes)[0]
  if(!a)continue
  assert(a.url.startsWith(root+'v2.0.'+d.build+'/')&&/^[\w.-]+\.dgspatch$/.test(a.url.slice((root+'v2.0.'+d.build+'/').length)))
  assert(Number.isSafeInteger(a.bytes)&&a.bytes>=128)
  files.push({label,url:a.url,bytes:a.bytes})
 }
 if(!files.length)return
 const release=list.find(r=>r.tag_name==='v2.0.'+d.build)
 if(!release||release.draft||release.prerelease||!release.published_at)return
 for(const f of files)assert(release.assets.some(a=>a.browser_download_url===f.url&&a.size===f.bytes&&a.state==='uploaded'),'Missing patch file')
 const date=new Date(release.published_at).toISOString().slice(0,10)
 const version=data.downloads[0].version.replace(/\(\d+\)$/,'('+d.build+')')
 const unique=[...new Map(files.map(f=>[f.url,f])).values()]
 const size=f=>(f.bytes/1e6).toLocaleString('ru-RU',{maximumFractionDigits:2})+' МБ'
 const info=(files.every(f=>f.bytes===files[0].bytes)?files.map(f=>f.label).join(', ')+' · '+size(files[0]):files.map(f=>f.label+' '+size(f)).join(', '))
 data.build=version
 data.smartPatch={id:d.build,info,base:data.downloads[0].version}
 data.history.unshift([version,date,'Smart Update · '+info+'. '+d.notes.trim()])
 for(const a of unique)data.archive.unshift({title:'Smart Update · '+version,date,bytes:a.bytes,note:files.filter(f=>f.url===a.url).map(f=>f.label).join(', ')+' · через игру'})
 return unique
}
async function feeds(list,current){
 const out=[]
 if(fs.existsSync(feedName))out.push(decode(read(feedName)))
 const rel=list.filter(r=>!r.draft&&!r.prerelease&&/^v2\.0\.\d+$/.test(r.tag_name)&&Number(r.tag_name.slice(5))>current&&r.assets.some(a=>a.name===feedName&&a.state==='uploaded')).sort((a,b)=>Number(b.tag_name.slice(5))-Number(a.tag_name.slice(5)))[0]
 if(rel){
  const res=await fetch(root+rel.tag_name+'/'+feedName,{signal:AbortSignal.timeout(25000)})
  assert(res.ok)
  out.push(decode(await res.text()))
 }
 return out.sort((a,b)=>b.build-a.build)
}
async function run(){
 const w={}
 vm.runInNewContext(read('content.js'),{window:w},{timeout:2000})
 const current=Number(w.DGS.build.match(/\((\d+)\)$/)[1])
 const res=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=100',{signal:AbortSignal.timeout(25000)})
 assert(res.ok,'GitHub API '+res.status)
 const list=await res.json(),data=w.DGS
 const x=select(list,number(data.downloads[0].version))
 if(x){
  await Promise.all(x.files.map(check))
  render(data,x)
 }
 let updated=false
 for(const d of await feeds(list,number(data.build))){
  const files=patch(data,d,list)
  if(files){
   await Promise.all(files.map(check))
   updated=true
   break
  }
 }
 if(!updated&&!x)return console.log('Already up to date',current)
 assert(number(data.build)>=current,'Refusing downgrade')
 const output={'content.js':render(data)}
 for(const p of ['index.html','archive.html']){
  const src=read(p),re=/content\.js\?v=[\w.-]+/g
  assert.equal(src.match(re)?.length,1)
  output[p]=src.replace(re,'content.js?v='+number(data.build)+'b'+number(data.downloads[0].version))
 }
 for(const [p,s] of Object.entries(output))fs.writeFileSync(p,s)
 console.log('Verified',data.build)
}
module.exports={select,render,decode,patch}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1})
