const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function init(){
 const button=()=>({style:{setProperty(){}},setAttribute(){},firstElementChild:{},lastElementChild:{},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:60,height:60}}});
 const dial=button(),prompt=button(),shutter=button(),marks=[button(),button()];
 const camera={querySelector:s=>({'.focus-dial':dial,'.focus-prompt':prompt,'.focus-shutter':shutter}[s]),querySelectorAll:()=>marks,contains:()=>false};
 const photo={...button(),querySelector:()=>({}),append(){},dataset:{},clientWidth:360,clientHeight:330};
 const pending=new Set();
 vm.runInNewContext(fs.readFileSync(require.resolve('../focus.js'),'utf8'),{document:{querySelector:()=>photo,createElement:()=>camera},window:{PointerEvent:true,addEventListener(){}},matchMedia:()=>({matches:false}),setTimeout:f=>{pending.add(f);return f},clearTimeout:f=>pending.delete(f)});
 return {dial,prompt,shutter,marks,state:()=>photo.dataset.camera,flush(){for(const f of pending){pending.delete(f);f()}}};
}
test('tap focus, lock, shoot, replay and single tap shutter',()=>{
 const {prompt,shutter,state,flush}=init();
 assert.equal(state(),'ready');prompt.onclick();flush();assert.equal(state(),'locked');
 shutter.onclick();assert.equal(state(),'snap');flush();assert.equal(state(),'captured');
 prompt.onclick();assert.equal(state(),'ready');shutter.onclick();flush();assert.equal(state(),'captured');
});
test('dragging the ring locks focus without accidentally firing the shutter',()=>{
 const {dial,state,marks}=init();
 const event=x=>({isPrimary:true,pointerId:1,button:0,clientX:x,clientY:30});
 dial.onpointerdown(event(30));dial.onpointermove(event(48));assert.equal(state(),'turning');
 dial.onpointermove(event(110));dial.onpointerup(event(110));dial.onclick({detail:1});
 assert.equal(state(),'locked');assert.ok(parseFloat(marks[0].style.top)<parseFloat(marks[1].style.top));
});
test('keyboard focus control supports arrow keys and reset',()=>{
 const {dial,state}=init();
 const key=key=>dial.onkeydown({key,preventDefault(){}});
 for(let i=0;i<4;i++)key('ArrowRight');
 assert.equal(state(),'locked');key('Home');assert.equal(state(),'ready');
});
