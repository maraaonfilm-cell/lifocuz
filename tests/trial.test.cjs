const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function trial(){
 const fields={booking:'Shortlisting photographers',date:'',area:'Velachery',venue:'Chennai',budget:'Still deciding',subject:'Both of us',time:'Morning',slot:'',concern:'Candid portraits',name:'Test',phone:'+91 9000000000'};
 const nodes={};
 const node=id=>nodes[id]??={listeners:{},addEventListener(k,f){(this.listeners[k]??=[]).push(f)},removeAttribute(k){delete this[k]}};
 const form=node('trial-form');
 form.elements=Object.fromEntries(Object.keys(fields).map(k=>[k,{value:fields[k],removeAttribute(key){delete this[key]}}]));
 form.querySelector=()=>node('submit');
 form.reportValidity=()=>true;
 let body;
 const ctx=vm.createContext({document:{getElementById:node},FormData:class{get(k){return form.elements[k]?.value}},fetch:async(_,o)=>{body=o.body;return {type:'opaque'}},setTimeout,clearTimeout,AbortController});
 vm.runInContext(read('lead-capture/enquiry.js'),ctx);
 vm.runInContext(read('wedding-photography-trial-chennai/trial.js'),ctx);
 async function fire(target,event){
   let stop=false;
   for(const fn of node(target).listeners[event]){
     await fn({preventDefault(){},stopImmediatePropagation(){stop=true}});
     if(stop)break;
   }
 }
 return {ctx,node,form,fire,posted:()=>body};
}
test('trial dates use Chennai midnight and clamp six months to month end',()=>{
 const {ctx}=trial();
 const dates=ctx.trialDates(new Date('2027-08-30T18:30:00Z'));
 assert.equal(dates.today,'2027-08-31');
 assert.equal(dates.last,'2028-02-29');
});
test('already booked and out-of-window visitors are redirected without posting',async()=>{
 const {form,fire,node,posted}=trial();
 form.elements.booking.value='Booked';
 await fire('trial-form','submit');
 assert.equal(node('questions').hidden,true);
 form.elements.booking.value='Still exploring';
 form.elements.date.value='2999-01-01';
 await fire('trial-form','submit');
 assert.equal(node('other').hidden,false);
 assert.equal(posted(),undefined);
});
test('trial answers pass through the existing form to mocked Sheets, email and WhatsApp',async()=>{
 const {ctx,form,node,fire,posted}=trial();
 const {date,slot}=form.elements;
 date.value=ctx.trialDates(new Date()).last;
 slot.value=slot.min;
 await fire('trial-form','input');
 assert.ok(slot.max<date.value);
 await fire('trial-form','submit');
 await fire('trial-wa','click');
 let row,mail;
 vm.runInContext(read('lead-capture/Code.gs'),ctx);
 ctx.getSheet_=()=>({appendRow:r=>row=r,getParent:()=>({getUrl:()=>''})});
 ctx.SpreadsheetApp={flush(){}};
 ctx.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};
 ctx.MailApp={sendEmail:(_,title,body)=>mail=body};
 ctx.ContentService={MimeType:{},createTextOutput:data=>({setMimeType:()=>JSON.parse(data)})};
 assert.ok(ctx.doPost({postData:{contents:posted()}}).ok);
 assert.equal(row[3],date.value);
 assert.equal(row[5],2000);
 assert.equal(row[8],'Wedding Photography Trial');
 for(const text of [row[7],mail,new URL(node('trial-wa').href).searchParams.get('text')]){
   for(const key of ['area','booking','budget','subject','slot','time','concern'])assert.ok(text.includes(form.elements[key].value),key);
 }
});
