const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),base='https://maraaonfilm-cell.github.io/lifocuz/';
const pages=fs.readdirSync(root,{recursive:true}).filter(x=>x.endsWith('.html')&&!x.startsWith('image-studio/'));
let anchors=0,assets=0,schemas=0;const errors=[];
for(const p of pages){
 const text=fs.readFileSync(path.join(root,p),'utf8');
 const url=new URL(p.replace(/index\.html$/,''),base);
 for(const match of text.matchAll(/<(a|link|script|img)\b[^>]*?\b(href|src)="([^"]+)"/g)){
  let [_,tag,attr,href]=match;if(href.startsWith('#'))continue;
  const target=new URL(href,url);if(!target.href.startsWith(base))continue;
  let file=decodeURIComponent(target.pathname.slice(new URL(base).pathname.length));
  if(!file||file.endsWith('/'))file+='index.html';
  if(!fs.existsSync(path.join(root,file)))errors.push(p+' -> '+href);
  if(tag==='a')anchors++;else assets++;
 }
 for(const m of text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){try{JSON.parse(m[1]);schemas++}catch(e){errors.push(p+' invalid JSON-LD')}}
 for(const m of text.matchAll(/<img\b[^>]*>/g))if(!/\balt="/.test(m[0]))errors.push(p+' image has no alt');
 if(!/<meta name="viewport"/.test(text))errors.push(p+' missing viewport');
}
assert.deepEqual(errors,[]);
console.log({pages:pages.length,internalLinks:anchors,internalAssetReferences:assets,structuredDataBlocks:schemas});
