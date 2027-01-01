const fs = require('node:fs'), path = require('node:path')
const {buildSync} = require('esbuild')
const {zipSync} = require('fflate')
const {version} = require('./package.json')
const icons = Object.fromEntries([16,32,48,64,96,128].map(size=>[size,'icon'+size+'.png']))
const matches = ['https://*/*','http://*/*']
const count = Object.keys(require('./src/rules.json')).length
for (const target of ['chrome','edge','firefox']) {
  const out = 'dist/'+target, ff = target==='firefox'
  fs.mkdirSync(out,{recursive:true})
  const entries = {}
  function add(name, data){
    const dest=path.join(out,name)
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    entries[name]=Buffer.from(data)
    fs.writeFileSync(dest,entries[name])
  }
  const manifest = {
    manifest_version:3, name:'Cookie Cooker', version, default_locale:'en',
    description:'__MSG_description__', icons,
    action:{default_title:'Cookie Cooker',default_icon:icons,default_popup:'popup.html'},
    options_ui:{page:'options.html',open_in_tab:true},
    permissions:['storage'],host_permissions:matches,
    background:ff?{scripts:['background.js']}:{service_worker:'background.js'},
    content_scripts:[{matches,js:['content.js'],css:['content.css'],all_frames:true,match_about_blank:true,run_at:'document_start'}]
  }
  if(ff)manifest.browser_specific_settings={gecko:{id:'{24e6635e-0518-485e-8373-2a956f1ba372}',strict_min_version:'142.0',data_collection_permissions:{required:['none']}}}
  add('manifest.json',JSON.stringify(manifest,null,2))
  for(const [lang,message] of Object.entries({
    en:'Answer supported cookie banners automatically with your preferences. Set separate rules for individual sites.',
    tr:'Desteklenen çerez bildirimlerini tercihlerine göre otomatik yanıtla. Her site için ayrı seçim yap.'
  }))add('_locales/'+lang+'/messages.json',JSON.stringify({description:{message}}))
  for(const icon of Object.values(icons))add(icon,fs.readFileSync('assets/'+icon))
  add('LICENSE.txt',fs.readFileSync('LICENSE','utf8').replace(/\r\n/g,'\n'))
  for(const name of ['content.css','ui.css','options.html','popup.html'])add(name,fs.readFileSync('src/'+name,'utf8').replace(/\r\n/g,'\n'))
  for(const name of ['content','background','ui']){
    const result=buildSync({entryPoints:['src/'+name+'.js'],bundle:true,minifySyntax:true,write:false,
      charset:'utf8',target:['chrome110','firefox140'],define:{IS_FIREFOX:String(ff),RULE_COUNT:String(count)}})
    add(name+'.js',result.outputFiles[0].contents)
  }
  const zip=zipSync(entries,{mtime:new Date(2025,0,1),level:9})
  fs.writeFileSync('dist/Cookie-Cooker-'+version+'-'+target+'.zip',zip)
  console.log(target,count,'rules',zip.length,'bytes')
}
