const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('trial follows the reels and explains the wedding credit',()=>{
 const home=read('index.html'),trial=read('wedding-photography-trial-chennai/index.html');
 assert.match(home,/id="short-films"[\s\S]*?<\/section>\s*<section class="trial-invite"/);
 assert.match(home,/What if it were <em>your photographs<\/em> that made you choose us/);
 for(const page of [home,trial]){
   assert.match(page,/₹5,000<\/s> <strong>₹2,000<\/strong> <span>Save 60%/);
   assert.match(page,/deduct the full ₹2,000/);
 }
 assert.doesNotMatch(trial,/ask separately before sharing|no automatic deduction/i);
});
test('consented click events omit the WhatsApp message and query',()=>{
 const window={},location={origin:'https://example.org',pathname:'/trial/'};
 let click;
 const document={querySelector:()=>null,createElement:()=>({}),head:{append(){}},addEventListener:(key,f)=>{if(key==='click')click=f}};
 vm.runInNewContext(read('site-analytics.js').replace("const GA_ID = ''","const GA_ID = 'G-TEST123'"),{window,document,location,localStorage:{getItem:()=> 'allow'}});
 for(const [href,platform,type] of [['https://wa.me/123?text=private','WhatsApp','whatsapp_click'],['https://www.instagram.com/','Instagram','social_click'],['#request',undefined,'trial_cta_click']]){
   const a={getAttribute:()=>href,dataset:{platform},classList:{contains:()=>false},closest:()=>null};
   click({target:{closest:k=>k==='a[href]'?a:null}});
   const event=window.dataLayer.at(-1);
   assert.equal(event[1],type);
   assert.equal(event[2].page_path,'/trial/');
   assert.ok(!JSON.stringify(event).includes('private'));
 }
});
