const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ids=["JA0LTtcbvqg","cyKT7DuT9No","4YyVZssaOF4","s3lvt0UcQgk","8ncj6PoDk0w"];
test('all short films have matching links, summaries and structured data',()=>{
 const pages=["index.html","about-us/index.html","wedding-photography-packages-chennai/index.html","delivery-process/index.html","wedding-journal/how-to-choose-wedding-photographer-chennai/index.html","wedding-journal/questions-to-ask-before-booking-wedding-photographer/index.html","wedding-journal/how-to-choose-wedding-album/index.html","wedding-journal/what-is-cinematic-wedding-videography/index.html","wedding-journal/common-wedding-photography-booking-mistakes/index.html"];
 pages.forEach((page,i)=>{
  const html=read(page),expected=[[0,1,2,3,4],[1],[0],[2,3],[0],[1],[2],[3],[4]][i].map(n=>ids[n]);
  const films=[...html.matchAll(/data-short="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(films,expected,page);
  assert.ok(!html.includes('<iframe'));
  const graph=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1])).find(d=>d['@graph']?.[0]?.['@type']==='VideoObject')['@graph'];
  assert.equal(graph.length,films.length);
  graph.forEach((v,n)=>{
   assert.equal(v.inLanguage,'ta');
   assert.equal(v.embedUrl,'https://www.youtube-nocookie.com/embed/'+films[n]);
   assert.equal(html.split('href="https://www.youtube.com/shorts/'+films[n]+'"').length,3);
   assert.ok(html.includes(v.description));
  });
 });
 for(const [,file] of read('short-films.css').matchAll(/url\("([^"]+)"\)/g))assert.ok(fs.existsSync(path.join(root,file)));
});
test('the player loads only on demand and removes the iframe on close',()=>{
 const el=()=>({addEventListener(name,fn){this[name]=fn},setAttribute(){},append(){},focus(){},replaceChildren(...nodes){this.nodes=nodes}});
 const dialog={...el(),showModal(){this.open=true}},link={...el(),dataset:{short:ids[0]},getAttribute:()=> 'Play',parentElement:{querySelector:()=>({cloneNode:()=>el()})}};
 const section={querySelector:()=>null,querySelectorAll:()=>[link]};
 const document={querySelector:()=>section,body:el(),createElement:tag=>tag==='dialog'?dialog:el()};
 vm.runInNewContext(read('short-films.js'),{document});
 assert.equal(dialog.nodes,undefined);
 link.click({preventDefault(){}});
 assert.ok(dialog.open);
 assert.ok(dialog.nodes[1].src.includes('/embed/'+ids[0]+'?'));
 dialog.close();
 assert.equal(dialog.nodes.length,0);
});
