// Only use an explicit, visible rejection button inside its known banner.
const targets = [
  ['OneTrust','#onetrust-banner-sdk #onetrust-reject-all-handler'],
  ['Cookiebot','#CybotCookiebotDialog #CybotCookiebotDialogBodyButtonDecline'],
  ['CookieYes','.cky-consent-container button.cky-btn-reject'],
  ['Didomi','#didomi-host #didomi-notice-disagree-button'],
  ['Klaro','#klaro .cookie-notice button.cm-btn-decline'],
  ['Amazon','#sp-cc #sp-cc-rejectall-link']
]
export function rejectDirectly(){
  for(const [rule,selector] of targets){
    const btn=document.querySelector(selector)
    if(!btn || btn.matches(':disabled,[aria-disabled=true]') || !btn.getClientRects().length)continue
    const css=getComputedStyle(btn)
    if(css.visibility!=='visible' || css.opacity==='0')continue
    const label = (btn.textContent+' '+(btn.getAttribute('aria-label')||'')).trim().toLowerCase()
    if(/accept all|allow all|tümünü kabul|hepsini kabul|alle akzeptieren|tout accepter/.test(label)) continue
    btn.click()
    return rule
  }
}
