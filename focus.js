// The original cover and booking links work independently of this camera.
(() => {
  const photo = document.querySelector('.cover-photo');
  const image = photo?.querySelector('img');
  if (!image || !window.PointerEvent) return;
  const camera = document.createElement('div');
  camera.className = 'lf-camera';
  camera.innerHTML = `
    <i class="focus-mark" aria-hidden="true"></i><i class="focus-mark" aria-hidden="true"></i>
    <div class="focus-strip" role="group" aria-label="Try the wedding camera">
      <button type="button" class="focus-dial" aria-label="Turn to focus or tap for autofocus"><span></span></button>
      <button type="button" class="focus-prompt" aria-live="polite" aria-atomic="true">
        <strong>Turn to focus</strong><span>or tap to autofocus</span>
      </button>
      <button type="button" class="focus-shutter" aria-label="Focus and click the shutter"></button>
    </div>`;
  photo.append(camera);
  const dial = camera.querySelector('.focus-dial');
  const prompt = camera.querySelector('.focus-prompt');
  const shutter = camera.querySelector('.focus-shutter');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state='ready', drag=null, timer, progress=0;
  const marks = camera.querySelectorAll('.focus-mark');

  // Map face centres in the original portrait through object-fit: cover.
  function locate(){
    const w=photo.clientWidth, h=photo.clientHeight;
    const width=Math.max(w,h*1152/1440), height=width*1440/1152;
    [[.352,.37],[.721,.594]].forEach(([x,y],i)=>{
      marks[i].style.left=(width*x+(w-width)*.5)+'px';
      marks[i].style.top=(height*y+(h-height)*.72)+'px';
      marks[i].style.width=Math.round(Math.min(100,width*.148))+'px';
    });
  }
  locate();
  if (window.ResizeObserver) new ResizeObserver(locate).observe(photo);
  else window.addEventListener('resize',locate);

  function stage(next,headline,hint){
    if(next==='captured' && camera.contains(document.activeElement))prompt.focus({preventScroll:true});
    state=next;
    photo.dataset.camera=next;
    prompt.firstElementChild.textContent=headline;
    prompt.lastElementChild.textContent=hint;
    shutter.setAttribute('aria-label',next==='captured'?'Try again':next==='locked'?'Click the shutter':'Focus and click the shutter');
  }
  function turn(amount){
    progress=Math.min(1,Math.max(0,amount));
    dial.style.setProperty('--turn',(progress*135-65)+'deg');
    photo.style.setProperty('--softness',(3.8*(1-progress))+'px');
  }
  function lock(){
    turn(1);
    stage('locked','In focus','Click the shutter');
  }
  function autofocus(capture){
    stage('auto','Focusing…','Finding your moment');
    turn(0);
    timer=setTimeout(()=>{
      lock();
      if(capture) timer=setTimeout(shoot,reduced.matches?0:350);
    },reduced.matches?0:260);
  }
  function shoot(){
    if(state!=='locked')return;
    clearTimeout(timer);
    stage('snap','In focus','Click the shutter');
    timer=setTimeout(()=>stage('captured','Moment captured','Try again'),reduced.matches?0:430);
  }
  function reset(){
    clearTimeout(timer);
    turn(0);
    stage('ready','Turn to focus','or tap to autofocus');
  }
  function activate(capture){
    if(drag)return;
    if(state==='captured')reset();
    else if(state==='locked')shoot();
    else if(state==='ready'||state==='turning')autofocus(capture);
  }
  prompt.onclick=()=>activate(state==='locked');
  shutter.onclick=()=>activate(true);
  dial.onclick=e=>{
    if(e.detail && moved)return;
    if(state==='locked')shoot();
    else activate(false);
  };
  let moved=false;
  dial.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag||['auto','snap'].includes(state))return;
    if(state==='turning')clearTimeout(timer);
    moved=false;
    const box=dial.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:box.left+box.width/2,cy:box.top+box.height/2,start:state==='turning'?progress:0,angle:0};
    dial.setPointerCapture(e.pointerId);
  };
  dial.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag, dx=e.clientX-d.x, dy=e.clientY-d.y;
    if((moved&&state==='locked')||(!moved&&Math.hypot(dx,dy)<4))return;
    if(!moved)stage('turning','Keep turning','or tap to autofocus');
    moved=true;
    const a=Math.atan2(d.y-d.cy,d.x-d.cx), b=Math.atan2(e.clientY-d.cy,e.clientX-d.cx);
    if(Math.hypot(d.x-d.cx,d.y-d.cy)>8)d.angle+=Math.atan2(Math.sin(b-a),Math.cos(b-a));
    d.x=e.clientX;d.y=e.clientY;
    turn(progress===1?1:Math.max(d.start+Math.abs(d.angle)/2.1,progress+Math.hypot(dx,dy)/74));
    if(progress===1)lock();
  };
  dial.onlostpointercapture=dial.onpointerup=dial.onpointercancel=e=>{
    if(drag?.id!==e.pointerId)return;
    drag=null;
    if(state==='turning')timer=setTimeout(()=>{if(!drag&&state==='turning')lock()},1300);
  };
  dial.onkeydown=e=>{
    if(!['ArrowRight','ArrowUp','ArrowLeft','ArrowDown','End','Home'].includes(e.key)||['auto','snap'].includes(state))return;
    e.preventDefault();
    clearTimeout(timer);
    if(e.key==='Home')return reset();
    turn(e.key==='End'?1:progress+(['ArrowRight','ArrowUp'].includes(e.key) ? .25 : -.25));
    if(progress===1)lock();
    else stage('turning','Keep turning',Math.round(progress*100)+'% focused');
  };
  reset();
})();
