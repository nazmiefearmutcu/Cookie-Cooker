import {read,write,site,defaults,language} from './shared.js'
const copy={
  en:{
    title:'Which cookies can stay?',desc:'Cookie Cooker answers supported banners for you. Essential cookies stay on. Turn on only the extras you want.',
    active:'Automatically answer banners',optional:'Optional categories',reject:'Decline all extras',
    A:['Site preferences','Remember your language, region and display settings.'],
    B:['Analytics','Measure traffic and how people use the site.'],
    D:['Device storage and access','Store or read identifiers and other data on your device.'],
    E:['Personalized content','Choose and measure content based on your interests.'],
    F:['Advertising','Select, personalize and measure ads.'],
    X:['Other purposes','Allow uses that the site does not clearly classify.'],
    sites:'Site exceptions',empty:'Open the toolbar button on a site to give it separate settings.',
    paused:'Paused',specific:'Custom',remove:'Remove',reset:'Reset counts',
    saved:'Saved locally. Changes apply on the next page load.',error:'Could not save. Please try again.',
    privacy:'Preferences, site exceptions and counts stay in this browser. A check mark means the extension interacted with a banner. Sites control how they honor your choice.',
    rules:'bundled rules',forms:'banners',clicks:'clicks',auto:'Answer on this site',
    custom:'Use separate preferences',options:'All settings',unavailable:'Open a website to set its preferences.',
    globalOff:'Automation is off in settings.',matched:'Interacted with',ready:'Using your general preferences.',local:'Using this site’s preferences.',off:'Paused on this site.'
  },
  tr:{
    title:'Hangi çerezlere izin verilsin?',desc:'Cookie Cooker desteklenen bildirimleri senin yerine yanıtlar. Zorunlu çerezler açık kalır. Diğerlerinden yalnızca istediklerini aç.',
    active:'Bildirimleri otomatik yanıtla',optional:'İsteğe bağlı çerezler',reject:'Tümünü reddet',
    A:['Site tercihleri','Dil, bölge ve görünüm seçimlerin hatırlansın.'],
    B:['Analiz','Ziyaret sayısı ve site kullanımı ölçülsün.'],
    D:['Cihazda veri saklama ve okuma','Tanımlayıcılar ve diğer veriler cihazına yazılabilsin ve okunabilsin.'],
    E:['Kişiselleştirilmiş içerik','İçerikler ilgi alanlarına göre seçilsin ve etkileri ölçülsün.'],
    F:['Reklam','Reklamlar kişiselleştirilsin ve performansları ölçülsün.'],
    X:['Diğer amaçlar','Sitenin açıkça sınıflandırmadığı kullanımlara izin ver.'],
    sites:'Site istisnaları',empty:'Bir siteye özel seçim yapmak için o sitedeyken araç çubuğundaki simgeye tıkla.',
    paused:'Duraklatıldı',specific:'Özel',remove:'Kaldır',reset:'Sayaçları sıfırla',
    saved:'Bu cihaza kaydedildi. Seçimler sayfa yeniden yüklendiğinde uygulanır.',error:'Kaydedilemedi. Tekrar dene.',
    privacy:'Tercihler, site istisnaları ve sayaçlar bu tarayıcıda tutulur. Onay işareti, eklentinin bildirimle etkileşime geçtiğini gösterir. Tercihini uygulamak sitenin sorumluluğundadır.',
    rules:'yerleşik kural',forms:'bildirim',clicks:'tıklama',auto:'Bu sitede yanıtla',
    custom:'Siteye özel tercihleri kullan',options:'Tüm ayarlar',unavailable:'Site tercihleri için bir web sayfası aç.',
    globalOff:'Otomatik yanıt ayarlardan kapatıldı.',matched:'İşlem yapılan bildirim',ready:'Genel tercihler kullanılıyor.',local:'Siteye özel tercihler kullanılıyor.',off:'Bu sitede duraklatıldı.'
  }
}
const $=id=>document.getElementById(id)
const popup=!!$('host')
let host='',tab,rule='',s,t
function element(tag,text){
  const e=document.createElement(tag)
  if(text)e.textContent=text
  return e
}
async function save(changes){
  try{
    await write(changes)
    await render()
  }catch(e){$('saved').textContent=t.error}
}
async function changeSite(patch){
  const {sites}=await read()
  const next={...(Object.hasOwn(sites,host)?sites[host]:{}),...patch}
  if(!next.values)delete next.values
  if(!next.paused&&!next.values)delete sites[host]
  else Object.defineProperty(sites,host,{value:next,enumerable:true,configurable:true,writable:true})
  await save({sites})
}
function category(key){
  const label=element('label'),span=element('span'),input=element('input')
  label.className='row'
  input.id=key
  input.type='checkbox'
  input.setAttribute('role','switch')
  input.onchange=async ()=>{
    const {values,sites}=await read()
    if(popup)await changeSite({values:{...(sites[host]?.values||values),[key]:input.checked}})
    else await save({values:{...values,[key]:input.checked}})
  }
  span.append(element('b'),element('small'))
  label.append(span,input)
  $('list').append(label)
}
function exceptions(){
  const box=$('sites')
  box.replaceChildren()
  if(!Object.keys(s.sites).length)box.append(element('p',t.empty))
  for(const [domain,mode] of Object.entries(s.sites)){
    const row=element('div'),name=element('span',domain),btn=element('button',t.remove)
    name.append(element('small',mode.paused?t.paused:t.specific))
    row.className='row'
    btn.onclick=async()=>{const {sites}=await read();delete sites[domain];await save({sites})}
    row.append(name,btn)
    box.append(row)
  }
}
async function render(){
  s=await read()
  const lang=language(s)
  document.documentElement.lang=lang
  t=copy[lang]
  $('lang').textContent=lang==='tr'?'EN':'TR'
  $('lang').onclick=()=>save({language:lang==='tr'?'en':'tr'})
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t[el.dataset.t])
  const local=Object.hasOwn(s.sites,host)?s.sites[host]:{}
  for(const k of Object.keys(defaults)){
    const input=$(k),name=input.previousElementSibling
    name.firstChild.textContent=t[k][0]
    name.lastChild.textContent=t[k][1]
    input.checked=(local.values||s.values)[k]
  }
  if(popup){
    $('host').textContent=host||'Cookie Cooker'
    $('controls').hidden=!host||!s.enabled
    $('status').textContent=!host?t.unavailable:!s.enabled?t.globalOff:local.paused?t.off:rule?t.matched+' · '+rule:local.values?t.local:t.ready
    $('active').checked=!local.paused
    $('active').onchange=()=>changeSite({paused:!$('active').checked})
    $('custom').checked=!!local.values
    $('custom').disabled=!!local.paused
    $('custom').onchange=()=>changeSite({values:$('custom').checked?s.values:null})
    $('list').hidden=!local.values||!!local.paused
    $('options').onclick=()=>chrome.runtime.openOptionsPage()
  }else{
    $('active').checked=s.enabled
    $('active').onchange=()=>save({enabled:$('active').checked})
    $('reject').onclick=()=>save({values:defaults})
    $('reset').onclick=()=>save({stats:{forms:0,clicks:0}})
    $('counts').textContent=s.stats.forms+' '+t.forms+' · '+s.stats.clicks+' '+t.clicks
    $('version').textContent='Cookie Cooker '+chrome.runtime.getManifest().version+'   ·   '+RULE_COUNT+' '+t.rules
    exceptions()
  }
}
async function init(){
  if(popup){
    tab=await new Promise(resolve=>chrome.tabs.query({currentWindow:true,active:true},tabs=>resolve(tabs[0])))
    host=site(tab?.url)
    if(host)rule=await new Promise(resolve=>chrome.action.getTitle({tabId:tab.id},title=>resolve(title?.split(' · ')[1]||'')))
  }
  Object.keys(defaults).forEach(category)
  await render()
  chrome.storage.onChanged.addListener((_,area)=>{if(area==='local')render()})
}
init()
