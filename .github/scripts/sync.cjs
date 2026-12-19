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
 const {version,date,note,files}=x
 assert.equal(data.downloads.length,3)
 data.archive.unshift(...data.downloads.map(a=>({...a,title:a.version+' · '+a.title})))
 data.history.unshift([version,date,note])
 data.build=version
 data.downloads=data.downloads.map((a,i)=>({...a,...files[i],version,date}))
 data.checksumsUrl=files[3].url
 return 'window.DGS = '+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+';\n'
}
async function check(a){
 const res=await fetch(a.url,{headers:{Range:'bytes=0-0'},signal:AbortSignal.timeout(25000)})
 await res.body?.cancel()
 assert((res.status===206&&res.headers.get('content-range')==='bytes 0-0/'+a.bytes)||(res.status===200&&Number(res.headers.get('content-length'))===a.bytes),'Download check failed')
}
async function run(){
 const w={}
 vm.runInNewContext(read('content.js'),{window:w},{timeout:2000})
 const current=Number(w.DGS.build.match(/\((\d+)\)$/)[1])
 const res=await fetch('https://api.github.com/repos/'+repo+'/releases?per_page=100',{signal:AbortSignal.timeout(25000)})
 assert(res.ok,'GitHub API '+res.status)
 const x=select(await res.json(),current)
 if(!x)return console.log('No newer full release',current)
 await Promise.all(x.files.map(check))
 const output={'content.js':render(w.DGS,x)}
 for(const p of ['index.html','archive.html']){
  const src=read(p),re=/content\.js\?v=[\w.-]+/g
  assert.equal(src.match(re)?.length,1)
  output[p]=src.replace(re,'content.js?v='+x.id)
 }
 for(const [p,s] of Object.entries(output))fs.writeFileSync(p,s)
 console.log('Verified',x.version)
}
module.exports={select,render}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1})
