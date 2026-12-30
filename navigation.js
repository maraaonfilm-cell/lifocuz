(() => {
  const toggle=document.querySelector('.site-header .menu');
  const nav=document.getElementById('nav');
  function setOpen(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.addEventListener('click',()=>setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a')) setOpen(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')) {setOpen(false);toggle.focus()}
  });
  document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))setOpen(false)});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.site-header'))setOpen(false)});
})();

// Progressive enhancements. Content remains readable if scripts are unavailable.
(() => {
 const filter = document.getElementById('differences');
 if (filter) {
   const rows = [...document.querySelectorAll('.compare tbody tr')];
   function compare(){
     for(const row of rows){
       const entries=[...row.cells].slice(1).map(cell=>cell.textContent.trim());
       row.hidden=filter.checked && new Set(entries).size===1;
     }
   }
   filter.closest('label').hidden=false;
   filter.addEventListener('change',compare);
   compare();
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(!reduce.matches && 'IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>{
     for(const item of entries) if(item.isIntersecting){
       item.target.classList.add('revealed');
       observer.unobserve(item.target);
     }
   },{threshold:0.06});
   document.querySelectorAll('.home-section-head,.home-journey-item,.story-photo,.journal-card,.spread + .section,.home-service').forEach(el=>{
     if(el.getBoundingClientRect().top>innerHeight) observer.observe(el);
   });
 }
 const builder=document.getElementById('builder');
 if(!builder)return;
 for(const id of ['grand-total','inline-grand','mobile-grand']){
   const el=document.getElementById(id);
   if(!el)continue;
   let last=el.textContent;
   new MutationObserver(()=>{
     if(el.textContent===last)return;
     last=el.textContent;
     if(!reduce.matches && el.animate)el.animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:260});
   }).observe(el,{childList:true,characterData:true,subtree:true});
 }
 function reflectChoices(){
   for(const field of builder.querySelectorAll('.qty output'))field.toggleAttribute('data-positive',Number(field.textContent)>0);
   for(const tile of builder.querySelectorAll('[data-event]')){
      const selected=tile.getAttribute('aria-pressed')==='true';
      tile.querySelector('small').textContent=selected?'Selected':tile.dataset.event==='pre'?'Add session':'Add event';
   }
 }
 reflectChoices();
 for(const id of ['wedding-services','reception-services','pre-services']){
   const list=document.getElementById(id);
   if(list)new MutationObserver(reflectChoices).observe(list,{childList:true});
 }
})();

// Shared public contact links. Keep form-generated WhatsApp messages separate.
(() => {
  if (!document.body) return;
  const header=document.querySelector('.site-header');
  const footer=document.querySelector('.lifocuz-footer > div');
  const nav=document.getElementById('nav');
  const menu=header.querySelector('.menu');
  const path=location.pathname;
  const topic=path.includes('wedding-photography-trial')?'the Wedding Photography Trial':
    /build-your-package|fit-my-budget/.test(path)?'building a custom wedding package':
    path.includes('wedding-photography-packages')?'your wedding photography packages':
    path.includes('pre-wedding-photography')?'a pre-wedding shoot':
    path.includes('cinematography')?'wedding films':
    path.includes('delivery-process')?'photo and film delivery':
    path.includes('cancellation-rescheduling')?'cancellation and rescheduling':
    path.includes('candid-wedding')?'candid wedding photography':
    path.includes('traditional-wedding')?'traditional wedding photography':'wedding photography';
  const links={
    Instagram:'https://www.instagram.com/lifocuz_photography/',
    YouTube:'https://www.youtube.com/@lifocuz4795',
    WhatsApp:'https://wa.me/917695831470?text='+encodeURIComponent('Hi Lifocuz! I’d like to know more about '+topic+'. Could you share the details?')
  };
  // Plain conversation links only. Package and form links carry their own drafts.
  for(const a of document.querySelectorAll('a[href="https://wa.me/917695831470"]')){
    const label=a.textContent.trim();
    if(label==='Discuss your wedding'){
      const subject=path.includes('fit-my-budget')?'a package that fits our budget':topic;
      a.href='https://wa.me/917695831470?text='+encodeURIComponent(
        "Hi Lifocuz! We'd love to discuss our wedding plans and get your advice on "+subject+".");
    }else if(label==='WhatsApp Lifocuz'){
      a.href=links.WhatsApp;
    }
  }
  const shapes={
    Instagram:'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.5" r="1.3"/>',
    YouTube:'<path fill-rule="evenodd" d="M12 4.2c-9 0-10 .5-10.6 3A23 23 0 0 0 1 12c0 7.5.6 7.8 11 7.8S23 19.5 23 12c0-1.9-.1-3.5-.4-4.8C22 4.7 21 4.2 12 4.2ZM10 8.5v7l6-3.5Z"/>',
    WhatsApp:'<path d="M3 21.4l1.3-4.8a9.3 9.3 0 1 1 3.4 3.3Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.1 7.1c.6-.4 1.4-.3 1.6.2l1 2.3c.3.6-.4 1.1-1 1.8.9 1.7 2 2.6 3.8 3.3l1.2-1.4c.4-.4.7-.2 1.2 0l1.9.9c.5.3.1 1.8-.5 2.3-1.3 1.2-3.1 1-5.4-.2-2-1-4.1-3.3-4.8-5.3-.6-1.7 0-3 .9-3.9Z"/>'
  };
  function icon(platform,a=document.createElement('a')){
    a.className='lf-social';
    a.dataset.platform=platform;
    a.href=links[platform];a.target='_blank';a.rel='noopener noreferrer';
    a.title=platform==='WhatsApp'?'Chat with Lifocuz on WhatsApp':'Lifocuz on '+platform;
    a.setAttribute('aria-label',a.title);
    a.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">'+shapes[platform]+'</svg>';
    return a;
  }
  for(const platform of ['Instagram','YouTube']){
    for(const a of document.links ? Array.from(document.links) : []){
      if(a.href===links[platform]) icon(platform,a);
    }
  }
  function group(withChat){
    const row=document.createElement('span');
    row.className='lf-socials';
    row.append(icon('Instagram'),icon('YouTube'));
    if(withChat)row.append(icon('WhatsApp'));
    return row;
  }
  const top=group(false);
  const compact=matchMedia('(max-width:1100px)');
  function place(){if(compact.matches)menu.before(top);else nav.insertBefore(top,nav.querySelector('.cta'))}
  place();
  compact.addEventListener('change',place);
  footer.append(group(true));
  const chat=icon('WhatsApp');
  chat.classList.add('lf-chat');
  document.body.append(chat);
  const bar=document.querySelector('.mobile-total');
  if(bar){
    const lift=()=>chat.style.setProperty('--bar-height',bar.offsetHeight+'px');
    lift();
    if('ResizeObserver' in window)new ResizeObserver(lift).observe(bar);
    else window.addEventListener('resize',lift);
  }
})();


// Free FAQ assistant; load from this script's directory so nested pages work.
(() => {
  const source = document.currentScript;
  if (!source || document.body.classList.contains('planner') || /\/(?:build-your-package\.html|fit-my-budget\/?)(?:$)/.test(location.pathname)) return;
  const faq = document.createElement('script');
  faq.src = new URL('faq-chatbot.js?v=1', source.src).href;
  faq.defer = true;
  document.head.append(faq);
})();
