import ConsentEngine from './engine/ConsentEngine.js'
import rules from './rules.json'
import {read,site,defaults,language} from './shared.js'
async function run(){
  if(document.contentType!=='text/html')return
  const host=window===window.top?site(location.href):await new Promise(resolve=>{
    chrome.runtime.sendMessage({kind:'host'},r=>resolve(chrome.runtime.lastError?'':r))
  })
  if(!host)return
  const settings=await read()
  const override=Object.hasOwn(settings.sites,host)?settings.sites[host]:null
  if(!settings.enabled || override?.paused)return
  ConsentEngine.debugValues={}
  ConsentEngine.generalSettings={hideInsteadOfPIP:true}
  ConsentEngine.topFrameUrl=host
  ConsentEngine.tr=language(settings)==='tr'
  ConsentEngine.singleton=new ConsentEngine(rules,{...defaults,...(override?.values||settings.values)},evt=>{
    if(evt.handled && evt.clicks>0)chrome.runtime.sendMessage({kind:'handled',rule:evt.cmpName,clicks:evt.clicks})
  })
}
run().catch(console.error)
