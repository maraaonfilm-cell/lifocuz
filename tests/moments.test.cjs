const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html=read('index.html');
const parts=read('moments.js').trim().split(/\n\n(?=\(\(\) =>)/);
function run(n,els,other={}){
 vm.runInNewContext(parts[n],{document:{querySelector:k=>els[k],...other},matchMedia:()=>({matches:true}),window:{addEventListener(){}}});
}
test('family detail views centre each subject without exposing the edges',()=>{
 const points=[...html.matchAll(/--x:(\d+)%;--y:(\d+)%.*?data-zoom="([.0-9]+)" data-line="([^"]+)"/g)].map(([,x,y,zoom,line])=>({style:{getPropertyValue:k=>k==='--x'?x:y},dataset:{zoom,line}}));
 assert.equal(points.length,3);
 const controls=Array.from({length:4},()=>({focus(){},setAttribute(k,v){this.value=v}}));
 const caption={textContent:'Tap'},image={style:{}},choices={querySelectorAll:()=>controls};
 run(0,{'.family-scene':{querySelector:()=>image,querySelectorAll:()=>points},'.family-caption':caption,'.family-choices':choices});
 points[0].onclick();
 for(let i=0;i<3;i++){
   if(i)controls[i+1].onclick();
   assert.equal(controls.filter(c=>c.value==='true').length,1);
   assert.equal(caption.textContent,points[i].dataset.line);
   assert.ok(points.every(p=>p.hidden));
   const [x,y,z]=image.style.transform.match(/-?[0-9.]+/g).map(Number);
   assert.ok(z>1.7);
   for(const [offset,axis] of [[x,'--x'],[y,'--y']]){
     assert.ok(offset<=0&&offset+100*z>=99.99);
     assert.ok(Math.abs(offset+z*points[i].style.getPropertyValue(axis)-50)<16);
   }
 }
 controls[0].onclick();assert.equal(image.style.transform,'none');
 assert.ok(points.every(p=>!p.hidden));assert.equal(caption.textContent,'Tap');
});
test('one tap reveals and resets the print independently of the trial link',()=>{
 const action={},caption={textContent:'Portrait'};
 const print={querySelector:()=>({complete:true,naturalWidth:1155}),parentElement:{querySelector:k=>k==='button'?action:caption},append(){}};
 const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},drawImage(){},fillText(){}};
 run(1,{'.instant-print':print},{createElement:()=>({style:{},getContext:()=>ctx,setAttribute(){}})});
 action.onclick();assert.equal(caption.textContent,'Portrait');
 action.onclick();assert.match(caption.textContent,/Rub/);
 assert.match(html,/class="trial-button" href=".\/wedding-photography-trial-chennai\//);
});
test('film viewer opens, wraps with arrow keys and closes',()=>{
 const label={},stage={replaceChildren(){}},close={};
 const viewer={querySelector:k=>k==='.film-stage'?stage:label,querySelectorAll:()=>[{}, {}, close],showModal(){this.open=true},close(){this.open=false}};
 const children=[0,1,2,3].map(i=>({append(b){this.button=b},querySelector:()=>({cloneNode:()=>({querySelector:()=>({alt:String(i),removeAttribute(){}})})})}));
 run(2,{'.film':{children,addEventListener(){}},'.film-tools':{querySelectorAll:()=>[{},{}]},'.film-view':viewer},{createElement:()=>({setAttribute(){}})});
 children[0].button.onclick({});assert.ok(viewer.open);
 viewer.onkeydown({key:'ArrowLeft'});assert.match(label.textContent,/4 \/ 4/);
 viewer.onkeydown({key:'ArrowRight'});assert.match(label.textContent,/1 \/ 4/);
 close.onclick();assert.equal(viewer.open,false);
});
test('footer shutter opens a composed enquiry on the existing WhatsApp number',()=>{
 assert.match(html,/class="closing-shot"[\s\S]*?href="https:\/\/wa.me\/917695831470\?text=Hi%20Lifocuz/);
});
