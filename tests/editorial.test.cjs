const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('the text-free cover and its five reference images occur once each',()=>{
 const home=read('index.html'), config=JSON.parse(read('homepage-images.json'));
 const slots=[...home.matchAll(/data-home-image="([^"]+)"[^>]*src="([^"]+)"/g)];
 assert.equal(slots.length,6);
 assert.equal(new Set(slots.map(m=>m[2])).size,6);
 assert.match(slots[0][2],/red-saree-couple-temple-tank\.webp$/);
 for(const [,slot,src] of slots)assert.equal(src,config[slot].src);
 assert.match(home,/<div class="cover-photo"><img [^>]+><\/div>/);
});
test('in-page shortcuts have targets across public pages',()=>{
 for(const p of fs.readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.html')&&!p.startsWith('image-studio/'))){
  const html=read(p);
  assert.ok(html.includes('class="lifocuz-footer"'),p);
  for(const [,href] of html.matchAll(/<a [^>]*href="([^"]*#[^"]+)"/g)){
   const u=new URL(href,'https://example.org/'+p);
   if(u.hostname!=='example.org')continue;
   const file=u.pathname.slice(1).replace(/\/$/,'/index.html')||'index.html';
   assert.ok(read(file).includes('id="'+u.hash.slice(1)+'"'),p+' '+href);
  }
 }
});
test('differences mode omits only identical rows and restores all rows',()=>{
 const html=read('wedding-photography-packages-chennai/index.html');
 const rows=[...html.matchAll(/<tr>(<td.*?<\/td>)<\/tr>/g)].map(m=>({cells:[...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(c=>({textContent:c[1]}))}));
 const filter={checked:false,closest:()=>({}),addEventListener:(k,f)=>filter.change=f};
 const document={querySelector:()=>({addEventListener(){}}),getElementById:id=>id==='differences'?filter:id==='nav'?{addEventListener(){}}:null,addEventListener(){},querySelectorAll:()=>rows};
 vm.runInNewContext(read('navigation.js'),{document,matchMedia:()=>({matches:true})});
 assert.equal(rows.length,28);
 filter.checked=true;filter.change();
 for(const row of rows)assert.equal(row.hidden,row.cells.slice(2).every(cell=>cell.textContent===row.cells[1].textContent),row.cells[0].textContent);
 filter.checked=false;filter.change();assert.ok(rows.every(r=>!r.hidden));
});
