/* Run from the repository: node --test tests/website-audit.test.cjs */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),builder=read('build-your-package.html'),planner=require('../budget-planner.js');
function mockBuilder(preset=''){
 const els=new Map(),listeners={};
 function el(id){if(!els.has(id))els.set(id,{id,checked:id==='wedding-on'||id==='reception-on',value:'',innerHTML:'',textContent:'',hidden:false,addEventListener(n,f){this[n]=f},classList:{toggle(){}},setAttribute(){},scrollIntoView(){},focus(){},insertAdjacentHTML(){}});return els.get(id)}
 const doc={getElementById:el,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(n,f){listeners[n]=f}};
 const ctx=vm.createContext({document:doc,window:{},location:{search:preset?'?preset='+preset:''},URLSearchParams,planBudget:planner,setupLeadForm(o){ctx.leadConfig=o},console});
 vm.runInContext([...builder.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1],ctx);
 return {ctx,el,listeners,run:s=>vm.runInContext(s,ctx)};
}
test('all published preset totals and complete live streaming',()=>{for(const [preset,price]of [['essential',86000],['signature',126000],['complete',198000]]){const x=mockBuilder(preset);assert.equal(x.run('calc().total'),price);assert.equal(x.el('grand-total').textContent,'₹'+price.toLocaleString('en-IN'));if(preset==='complete')assert.equal(x.run('state.wedding.live'),1)}});
test('event toggles retain quantities but exclude disabled events',()=>{const x=mockBuilder('essential');x.el('reception-on').checked=false;x.run('render()');assert.equal(x.run('calc().total'),43000);assert.equal(x.el('reception-services').hidden,true);x.el('reception-on').checked=true;assert.equal(x.run('calc().total'),86000)});
test('quantity change updates total and clears selected preset',()=>{const x=mockBuilder('essential');x.listeners.click({target:{closest:()=>({dataset:{group:'wedding',key:'candid',delta:'1'},disabled:false})}});assert.equal(x.run('calc().total'),98000);assert.equal(x.run('activePreset'), '');});
test('budget planner handles low budgets, priorities, pre-wedding, single or two events',()=>{const rates=mockBuilder().run('rates');for(const enabled of [{wedding:true,reception:true},{wedding:true,reception:false},{wedding:false,reception:true},{wedding:false,reception:false}])for(const pre of [{prePhoto:0,preFilm:0},{prePhoto:1,preFilm:0}])for(const budget of [1000,19000,38000,50000,75000,100000,198000,500000])for(const first of ['candid','cinematic','album','extras','traditional','balanced']){
 const r=planner({rates,enabled,pre,budget,first,second:'album'});
 if(r.empty||r.minimum>budget){assert.equal(r.picks.length,0);continue;}
 assert.ok(r.picks.length);for(const p of r.picks){assert.ok(p.total<=budget);let expected=(pre.prePhoto||0)*rates.prePhoto+(pre.preFilm||0)*rates.preFilm;for(const g of ['wedding','reception']){if(enabled[g]){assert.ok(p.s[g].traditional>=1);assert.ok(p.s[g].traditionalVideo>=1);for(const [k,q]of Object.entries(p.s[g]))expected+=rates[k]*q}else assert.equal(Object.keys(p.s[g]).length,0)}assert.equal(expected,p.total)}
 }});
test('unaffordable cinematic does not block cheaper 50k two-event option',()=>{const rates=mockBuilder().run('rates'),r=planner({rates,enabled:{wedding:true,reception:true},pre:{prePhoto:0,preFilm:0},budget:50000,first:'cinematic',second:'none'});assert.ok(r.picks.some(p=>p.total===50000));});
test('budget UI invalidates old options when selections change',()=>{const x=mockBuilder('essential');x.el('budget').value='50000';x.el('priority').value='cinematic';x.el('priority2').value='none';x.run('suggestions()');assert.ok(x.ctx.window._budgetOptions.length>0);x.el('budget').input();assert.equal(x.ctx.window._budgetOptions.length,0);assert.equal(x.el('results').innerHTML,'')});
test('enquiry payload excludes summary subtotals',()=>{const x=mockBuilder('complete'),data=x.ctx.leadConfig.getSelection();assert.equal(data.total,198000);assert.equal(data.selection.reduce((a,b)=>a+b.sum,0),data.total);assert.ok(data.selection.every(l=>!l.subtotal));});
function mockLead({values,fetchResult,fail=false}){
 const button={disabled:false,textContent:''},status={},wa={addEventListener(n,f){this[n]=f}},form={querySelector:()=>button,addEventListener(n,f){this[n]=f}};
 let posted;
 const ctx=vm.createContext({document:{getElementById:id=>({form,status,wa})[id]},FormData:class{get(k){return values[k]}},fetch:async(u,o)=>{posted=JSON.parse(o.body);if(fail)throw Error('offline');return fetchResult},AbortController,setTimeout,clearTimeout,console});
 vm.runInContext(read('lead-capture/enquiry.js'),ctx);
 vm.runInContext("setupLeadForm({formId:'form',statusId:'status',whatsappId:'wa',source:'Website contact page'})",ctx);
 return {form,button,status,wa,get posted(){return posted}};
}
test('invalid form is not sent',async()=>{const x=mockLead({values:{name:'',phone:'12'},fetchResult:{type:'opaque'}});await x.form.submit({preventDefault(){}});assert.equal(x.posted,undefined);assert.match(x.status.textContent,/valid 10-digit/);});
test('valid inquiry normalizes +91 and opaque response never claims receipt',async()=>{const x=mockLead({values:{name:' Test ',phone:'+91 98765 43210'},fetchResult:{type:'opaque'}});await x.form.submit({preventDefault(){}});assert.equal(x.posted.phone,'9876543210');assert.equal(x.posted.name,'Test');assert.equal(x.posted.source,'Website contact page');assert.match(x.status.textContent,/cannot confirm receipt/);assert.equal(x.button.disabled,true)});
test('network failure offers retry and WhatsApp',async()=>{const x=mockLead({values:{name:'Test',phone:'9876543210'},fail:true});await x.form.submit({preventDefault(){}});assert.equal(x.button.disabled,false);assert.match(x.status.textContent,/WhatsApp/);x.wa.click();assert.match(decodeURIComponent(x.wa.href),/Name: Test/);});
test('wedding drone and reception live stream are ineligible in manual and budget options',()=>{
 const x=mockBuilder('complete');
 assert.equal(x.run("eligible('wedding','drone')"),false);
 assert.equal(x.run("eligible('reception','live')"),false);
 assert.equal(x.run("state.wedding.live"),1);
 assert.equal(x.run("state.reception.drone"),1);
 assert.equal(x.run("state.wedding.drone=3;state.reception.live=3;calc().total"),198000);
 const r=planner({rates:x.run('rates'),enabled:{wedding:true,reception:true},pre:{prePhoto:0,preFilm:0},budget:500000,first:'extras',second:'balanced'});
 for(const p of r.picks){assert.equal(p.s.wedding.drone||0,0);assert.equal(p.s.reception.live||0,0)}
});
test('all indexable pages declare live canonicals and JSON-LD parses',()=>{
 const pages=fs.readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.html')&&p!=='image-studio/index.html');
 const urls=new Set(),base='https://maraaonfilm-cell.github.io/lifocuz/';
 for(const page of pages){
  const text=read(page);
  assert.equal((text.match(/<h1\b/g)||[]).length,1,page);
  const canonical=text.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert.ok(canonical.startsWith(base),page);
  assert.ok(!urls.has(canonical),page);
  urls.add(canonical);
  for(const s of text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>JSON.parse(s[1]),page);
  assert.ok(text.includes('class="skip-link"'),page);
  if(!text.includes('name="robots" content="noindex'))assert.ok(read('sitemap.xml').includes(canonical),page);
 }
});
test('tracking hooks are opt-in and do not pass enquiry PII',()=>{
 const script=read('site-analytics.js'),form=read('lead-capture/enquiry.js');
 assert.match(script,/choice!=='allow'/);
 assert.match(form,/lifocuzTrack\('enquiry_request_sent',\{source,value:d.total\|\|0\}\)/);
 assert.match(form,/lifocuzTrack\('enquiry_confirmed',\{source,value:d.total\|\|0\}\)/);
});
