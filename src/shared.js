export const defaults = {A:false,B:false,D:false,E:false,F:false,X:false}
export const empty = {enabled:true,values:defaults,sites:{},language:'',stats:{forms:0,clicks:0}}
export const read = () => new Promise(resolve=>chrome.storage.local.get(empty,resolve))
export const write = data => new Promise((resolve,reject)=>chrome.storage.local.set(data,()=>{
  if(chrome.runtime.lastError)reject(new Error(chrome.runtime.lastError.message))
  else resolve()
}))
export function site(url){
  try{
    const u = new URL(url)
    return /^https?:$/.test(u.protocol)?u.host:''
  }catch{return ''}
}
export function language(s){return s.language || (chrome.i18n.getUILanguage().startsWith('tr')?'tr':'en')}
