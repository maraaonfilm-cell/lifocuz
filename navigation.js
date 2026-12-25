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
