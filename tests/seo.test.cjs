const fs=require('node:fs'),path=require('node:path'),test=require('node:test'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),base='https://maraaonfilm-cell.github.io/lifocuz/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=fs.readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.html')&&!p.startsWith('image-studio/'));
const sitemap=read('sitemap.xml');
test('keep the approved homepage copy and original visual',()=>{
 const s=read('index.html');
 assert.ok(s.includes('<h1 id="hero-title">Your wedding,<br><em>as it felt.</em></h1>'));
 assert.ok(s.includes('<p class="cover-info">The moment you look at each other. The way your mother smiles when you do. We’re there for both.</p>'));
 assert.deepEqual(fs.readFileSync(path.join(root,'images/red-saree-couple-temple-tank.webp')),fs.readFileSync(path.join(root,'optimized/dhasstudio_photography_4522bff467ad4735adbd10f3a6523ceb.webp')));
});
test('unique metadata, sequential headings, descriptive image links and matching sitemap',()=>{
 const titles=new Set(),descs=new Set(),listed=new Set();
 for(const p of pages){
  const s=read(p),url=base+p.replace(/index\.html$/,'');
  assert.ok(s.includes('rel="canonical" href="'+url+'"'),p);
  assert.ok(s.includes('property="og:url" content="'+url+'"'),p);
  const title=s.match(/<title>(.*?)<\/title>/)[1],desc=s.match(/name="description" content="([^"]+)"/)[1];
  for(const [set,value] of [[titles,title],[descs,desc]]){assert.ok(value&&!set.has(value),p);set.add(value)}
  for(const prefix of ['og','twitter']){
   assert.ok(s.includes(prefix+':title" content="'+title+'"'),p);
   assert.ok(s.includes(prefix+':description" content="'+desc+'"'),p);
  }
  let level=0;
  for(const [,n] of s.matchAll(/<h([1-6])\b/g)){assert.ok(+n<=level+1,p);level=+n}
  if(!s.includes('content="noindex'))listed.add(url);
  for(const [img,src] of s.matchAll(/<img [^>]*src="([^"]+)"[^>]*>/g)){
   assert.match(img,/alt="[^"]+"/,p);
   assert.match(src,/images\/[a-z-]+\.(png|webp)$/,p);
   if(src.endsWith('.webp')&&listed.has(url)){
    const entry=sitemap.split('<loc>'+url+'</loc>')[1].split('</url>')[0];
    assert.ok(entry.includes('<image:loc>'+new URL(src,url).href+'</image:loc>'),p);
   }
  }
 }
 assert.deepEqual(new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])),listed);
});
test('all sitemap destinations reachable via indexable HTML links from home',()=>{
 const seen=new Set([base]);
 for(const url of seen){
  const file=url.slice(base.length)+(url.endsWith('/')?'index.html':'');
  const s=read(file);
  if(s.includes('content="noindex'))continue;
  for(const [,href] of s.matchAll(/<a\b[^>]*href="([^"]+)"/g)){
   const dest=new URL(href,url);dest.hash='';dest.search='';
   if(dest.href.startsWith(base))seen.add(dest.href);
  }
 }
 for(const [,url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g))assert.ok(seen.has(url),url);
});
test('structured package offers agree with the visible home prices',()=>{
 const source=read('wedding-photography-packages-chennai/index.html');
 const data=JSON.parse(source.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
 const shown=[...read('index.html').matchAll(/<h3>([^<]+)<\/h3><strong class="home-price">₹([\d,]+)/g)].map(m=>[m[1],m[2].replaceAll(',',''),'INR']);
 assert.equal(shown.length,3);
 assert.deepEqual(data.mainEntity.offers.map(o=>[o.name,o.price,o.priceCurrency]),shown);
});
