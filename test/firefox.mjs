import webExt from 'web-ext'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {unzipSync} from 'fflate'
const dir=path.resolve('test-results/1.0.2/firefox')
fs.mkdirSync(dir,{recursive:true})
for(const [name,bytes] of Object.entries(unzipSync(fs.readFileSync('dist/Cookie-Cooker-1.0.2-firefox.zip')))){
  fs.mkdirSync(path.dirname(path.join(dir,name)),{recursive:true})
  fs.writeFileSync(path.join(dir,name),bytes)
}
const observed=new Set()
const loaded=new Set()
let release
const installed=new Promise(resolve=>{release=resolve})
const server=http.createServer(async(req,res)=>{
  if(req.url==='/start'){
    await installed
    res.writeHead(200,{'Content-Type':'text/html'})
    res.end('<body>'+['one','custom','unknown','unsafe'].map(name=>'<iframe src="/?'+name+'"></iframe>').join('')+'</body>')
    return
  }
  if(req.url.startsWith('/?'))loaded.add(req.url)
  res.writeHead(200,{'Content-Type':'text/html'})
  if(req.url.startsWith('/result/'))observed.add(req.url)
  res.end(req.url.startsWith('/?')?fs.readFileSync('test/fixture.html'):'<body></body>')
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const origin='http://127.0.0.1:'+server.address().port
let runner
try{
  runner=await webExt.cmd.run({target:['firefox-desktop'],sourceDir:dir,firefox:process.env.FIREFOX_BIN,
    noInput:true,noReload:true,args:['-headless'],startUrl:[origin+'/start'],
    artifactsDir:path.resolve('test-results')},{shouldExitProgram:false})
  release()
  const deadline=Date.now()+30000
  while(observed.size<2 && Date.now()<deadline)await new Promise(r=>setTimeout(r,250))
  await new Promise(r=>setTimeout(r,3000))
  assert.equal(loaded.size,4)
  console.log([...observed])
  assert.deepEqual(observed,new Set(['/result/one/declined','/result/custom/000']))
  console.log('PASS firefox')
}finally{
  if(runner)await runner.exit()
  await new Promise(r=>setTimeout(r,1400))
  server.close()
}
