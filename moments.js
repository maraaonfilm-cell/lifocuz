(() => {
  const scene=document.querySelector('.family-scene');
  const image=scene.querySelector('img');
  const caption=document.querySelector('.family-caption');
  const points=[...scene.querySelectorAll('button')];
  const choices=document.querySelector('.family-choices');
  const controls=[...choices.querySelectorAll('button')];
  const initial=caption.textContent;
  let selected=0;
  function select(index){
    selected=index;
    const point=points[index-1];
    // Centre the chosen detail, clamping at the edges of the visible group portrait.
    if(point){
      const zoom=Number(point.dataset.zoom);
      const offset=axis=>{
        const position=parseFloat(point.style.getPropertyValue(axis))/100;
        return Math.min(0,Math.max(1-zoom,.5-position*zoom))*100;
      };
      image.style.transform='translate('+offset('--x')+'%, '+offset('--y')+'%) scale('+zoom+')';
    }else image.style.transform='none';
    controls.forEach((control,i)=>control.setAttribute('aria-pressed',String(i===index)));
    points.forEach(marker=>marker.hidden=Boolean(point));
    caption.textContent=point?point.dataset.line:initial;
  }
  caption.hidden=choices.hidden=false;
  controls.forEach((control,i)=>control.onclick=()=>select(selected===i?0:i));
  points.forEach((point,i)=>point.onclick=()=>{
    controls[i+1].focus({preventScroll:true});
    select(i+1);
  });
  choices.onkeydown=e=>{
    if(e.key==='Escape'){select(0);controls[0].focus({preventScroll:true})}
  };
  select(0);
})();

(() => {
  const print=document.querySelector('.instant-print');
  const image=print.querySelector('img');
  const caption=print.parentElement.querySelector('figcaption');
  const action=print.parentElement.querySelector('button');
  const message=caption.textContent;
  const layer=document.createElement('canvas');
  layer.width=layer.height=480;
  layer.setAttribute('aria-hidden','true');
  const ctx=layer.getContext('2d');
  if(!ctx)return;
  let last=null,open=false;
  function cover(){
    open=false;
    ctx.globalCompositeOperation='source-over';
    const g=ctx.createLinearGradient(0,0,480,480);
    g.addColorStop(0,'#efe5ce');g.addColorStop(1,'#bbab94');
    ctx.fillStyle=g;ctx.fillRect(0,0,480,480);
    ctx.filter='blur(21px)';ctx.globalAlpha=.52;
    ctx.drawImage(image,-30,-58,540,673);
    ctx.globalAlpha=1;ctx.filter='none';
    ctx.fillStyle='#fff9eb';ctx.font='36px Georgia';ctx.textAlign='center';
    ctx.shadowColor='#282019';ctx.shadowBlur=12;
    ctx.fillText('↔',240,258);ctx.shadowBlur=0;
    ctx.globalCompositeOperation='destination-out';
    ctx.lineWidth=108;ctx.lineCap='round';
    layer.style.opacity='1';layer.style.pointerEvents='auto';
    caption.textContent='Rub to reveal the photograph';
    action.textContent='Reveal with one tap';
  }
  function reveal(){
    open=true;last=null;
    layer.style.opacity='0';layer.style.pointerEvents='none';
    caption.textContent=message;action.textContent='Try again';
  }
  function rub(e){
    if(open||!e.isPrimary)return;
    const rect=layer.getBoundingClientRect();
    const x=(e.clientX-rect.left)*480/rect.width,y=(e.clientY-rect.top)*480/rect.height;
    ctx.beginPath();ctx.moveTo(last?.x??x,last?.y??y);ctx.lineTo(x+.01,y);ctx.stroke();
    last={x,y};
  }
  layer.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    layer.setPointerCapture(e.pointerId);rub(e);
  };
  layer.onpointermove=e=>{if(last)rub(e)};
  layer.onlostpointercapture=()=>{
    if(!last)return;
    last=null;
    const pixels=ctx.getImageData(0,0,480,480).data;
    let cleared=0;
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]<100)cleared++;
    if(cleared>480*480*.32)reveal();
  };
  action.onclick=()=>open?cover():reveal();
  function init(){
    if(!image.naturalWidth)return;
    print.append(layer);cover();action.hidden=false;
  }
  if(image.complete)init();else image.addEventListener('load',init,{once:true});
})();

(() => {
  const film=document.querySelector('.film');
  const tools=document.querySelector('.film-tools');
  const cells=[...film.children];
  const [back,next]=tools.querySelectorAll('button');
  const viewer=document.querySelector('.film-view');
  const stage=viewer.querySelector('.film-stage');
  const [prev,forward,close]=viewer.querySelectorAll('button');
  const label=viewer.querySelector('.film-controls span');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0,drag=null,moved=false;
  function show(index){
    active=(index+cells.length)%cells.length;
    const frame=cells[active].querySelector('.film-window').cloneNode(true);
    const img=frame.querySelector('img');
    img.removeAttribute('data-home-image');img.loading='eager';
    stage.className='film-stage print-'+(active+1);
    stage.replaceChildren(frame);
    label.textContent=(active+1)+' / '+cells.length+' · '+img.alt;
    if(!viewer.open)viewer.showModal();
  }
  function update(){
    back.disabled=film.scrollLeft<2;
    next.disabled=film.scrollLeft+film.clientWidth>=film.scrollWidth-2;
  }
  function step(direction){
    const distance=cells[1].offsetLeft-cells[0].offsetLeft;
    const start=film.scrollLeft/distance;
    const target=direction>0?Math.floor(start+.03)+1:Math.ceil(start-.03)-1;
    film.scrollTo({left:distance*target,behavior:motion.matches?'instant':'smooth'});
  }
  tools.hidden=false;
  back.onclick=()=>step(-1);next.onclick=()=>step(1);
  film.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  update();
  film.onpointerdown=e=>{
    moved=false;
    if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,start:film.scrollLeft};
  };
  film.onpointermove=e=>{
    if(!drag)return;
    if(!e.buttons){end();return}
    const dx=e.clientX-drag.x;
    if(!moved&&Math.abs(dx)<5)return;
    if(!moved){
      film.setPointerCapture(e.pointerId);film.classList.add('dragging');moved=true;
    }
    film.scrollLeft=drag.start-dx;
  };
  function end(){drag=null;film.classList.remove('dragging')}
  film.onpointerup=film.onpointercancel=film.onlostpointercapture=end;
  if(!viewer.showModal)return;
  cells.forEach((cell,i)=>{
    const button=document.createElement('button');
    button.type='button';button.setAttribute('aria-label','Enlarge '+cell.querySelector('img').alt);
    button.onclick=e=>{if(!moved||!e.detail)show(i)};
    cell.append(button);
  });
  prev.onclick=()=>show(active-1);forward.onclick=()=>show(active+1);
  close.onclick=()=>viewer.close();
  viewer.onkeydown=e=>{
    if(e.key==='ArrowLeft')show(active-1);
    if(e.key==='ArrowRight')show(active+1);
  };
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
})();
