import {read,write,site} from './shared.js'
chrome.runtime.onInstalled.addListener(({reason})=>{
  if(reason==='install') chrome.runtime.openOptionsPage()
})
// Serialize counter updates from concurrent frames.
let queue=Promise.resolve()
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
  if(sender.id!==chrome.runtime.id || !sender.tab) return
  const tabId=sender.tab.id
  if(m.kind==='host'){reply(site(sender.tab.url));return}
  if(m.kind==='handled' && Number.isSafeInteger(m.clicks) && m.clicks>0){
    chrome.action.setBadgeText({text:'✓',tabId})
    chrome.action.setBadgeBackgroundColor({color:'#087461',tabId})
    chrome.action.setTitle({title:'Cookie Cooker · '+m.rule,tabId})
    queue=queue.then(async ()=>{
      const {stats}=await read()
      await write({stats:{forms:stats.forms+1,clicks:stats.clicks+m.clicks}})
    }).catch(console.error)
    queue.then(()=>reply(true))
    return true
  }
})
chrome.tabs.onUpdated.addListener((tabId,change)=>{
  if(change.status==='loading'){
    chrome.action.setBadgeText({text:'',tabId})
    chrome.action.setTitle({title:'Cookie Cooker',tabId})
  }
})
