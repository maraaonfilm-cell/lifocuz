/* Privacy-respecting measurement. Use verified IDs only; no third-party code until consent. */
(() => {
  'use strict';
  const GA_ID = ''; // Set to the real GA4 web-stream Measurement ID (G-...).
  const META_ID = ''; // Set to the real Meta Pixel/Dataset numeric ID.
  const gaEnabled = /^G-[A-Z0-9]+$/.test(GA_ID);
  const metaEnabled = /^\d{10,25}$/.test(META_ID);
  if (!gaEnabled && !metaEnabled) return;
  const key = 'lifocuz_measurement_consent_v1';
  const allowed = new Set(['package_selected','budget_explored','budget_package_applied','enquiry_request_sent','enquiry_confirmed','whatsapp_click','social_click','trial_cta_click','phone_click','email_click','builder_open']);
  const getConsent = () => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  let choice=getConsent(), loaded=false, panel;
  const sitePath=location.pathname;
  // Exclude query and fragment from explicit page_location (they may contain private values).
  function start() {
    if(loaded || choice!=='allow')return;
    loaded=true;
    if(gaEnabled){
      window.dataLayer=window.dataLayer||[];
      window.gtag=function(){window.dataLayer.push(arguments)};
      window.gtag('js',new Date());
      window.gtag('config',GA_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+sitePath});
      window.gtag('event','page_view',{page_location:location.origin+sitePath,page_title:document.title});
      const g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.append(g);
    }
    if(metaEnabled){
      const f=window.fbq=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};if(!window._fbq)window._fbq=f;f.push=f;f.loaded=true;f.version='2.0';f.queue=[];
      const p=document.createElement('script');p.async=true;p.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(p);
      f('init',META_ID);f('track','PageView');
    }
  }
  function track(name,params={}) {
    if(choice!=='allow'||!loaded||!allowed.has(name))return;
    // Only non-identifying event categories; never send form data, free text or phone numbers.
    const data={};
    if(['Instagram','YouTube','WhatsApp'].includes(params.platform))data.platform=params.platform;
    if(['header','footer','floating','content','form'].includes(params.placement))data.placement=params.placement;
    if(params.placement)data.page_path=sitePath;
    if(typeof params.source==='string'&&['Website contact page','Website package builder','Wedding Photography Trial'].includes(params.source))data.source=params.source;
    if(typeof params.preset==='string'&&['essential','signature','complete'].includes(params.preset))data.preset=params.preset;
    if(typeof params.value==='number'&&Number.isFinite(params.value)&&params.value>=0&&params.value<=10000000){data.value=params.value;data.currency='INR';}
    if(gaEnabled&&window.gtag)window.gtag('event',name==='enquiry_confirmed'?'generate_lead':name,data);
    if(metaEnabled&&window.fbq){if(name==='enquiry_confirmed')window.fbq('track','Lead',data);else window.fbq('trackCustom',name,data)}
  }
  window.lifocuzTrack=track;
  function privacyURL(){const script=[...document.scripts].find(s=>new URL(s.src,location.href).pathname.endsWith('/site-analytics.js'));return script?new URL('../../privacy-policy/',script.src).href:'privacy-policy/'}
  function show(){
    if(panel)return;
    panel=document.createElement('aside');panel.className='measurement-panel';panel.setAttribute('aria-label','Optional website measurement');
    panel.innerHTML='<h2>Privacy choices</h2><p>Allow optional measurement of site usage and enquiry actions? You can use every feature without allowing it. <a>Privacy policy</a>.</p><div><button type="button" data-choice="allow">Allow measurement</button><button type="button" data-choice="deny">No thanks</button></div>';
    panel.querySelector('a').href=privacyURL();
    panel.addEventListener('click',e=>{const btn=e.target.closest('[data-choice]');if(!btn)return;const next=btn.dataset.choice;try{localStorage.setItem(key,next)}catch(_){};const revoke=loaded&&next==='deny';choice=next;panel.remove();panel=undefined;if(revoke){if(gaEnabled)window['ga-disable-'+GA_ID]=true;if(metaEnabled&&window.fbq)window.fbq('consent','revoke');location.reload();return;}start();});
    document.body.append(panel);
  }
  function ready(){
    const footer=document.querySelector('footer,.builder-footer');
    if(footer){const button=document.createElement('button');button.type='button';button.className='privacy-settings';button.textContent='Privacy settings';button.addEventListener('click',show);footer.append(button);}
    document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a){const href=a.getAttribute('href')||'';const placement=a.classList.contains('lf-chat')?'floating':a.closest('header')?'header':a.closest('footer')?'footer':a.closest('form')?'form':'content';
      if(href.includes('wa.me/'))track('whatsapp_click',{placement,platform:'WhatsApp'});
      else if(a.dataset.platform || href.includes('youtube.com/'))track('social_click',{placement,platform:a.dataset.platform||'YouTube'});
      else if(href.includes('wedding-photography-trial-chennai/') || href==='#request')track('trial_cta_click',{placement});
      else if(href.startsWith('tel:'))track('phone_click');else if(href.startsWith('mailto:'))track('email_click');else if(href.includes('build-your-package.html'))track('builder_open');}
      const p=e.target.closest('[data-preset]');if(p)track('package_selected',{preset:p.dataset.preset});
      const b=e.target.closest('#fit,#fit-side');if(b)track('budget_explored');
      if(e.target.closest('[data-apply-budget]'))track('budget_package_applied');
    });
    if(choice==='allow')start();else if(choice!=='deny')show();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
