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
