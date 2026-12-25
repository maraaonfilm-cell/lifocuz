const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

test('English pages and metadata contain no Tamil script', () => {
  for (const p of fs.readdirSync(root, { recursive: true }).filter(p => p.endsWith('.html'))) {
    const html = read(p);
    assert.match(html, /<html lang="en(?:-IN)?"/, p);
    assert.doesNotMatch(html, /\p{Script=Tamil}/u, p);
  }
});

test('each journal article has one card and matching structured data', () => {
  const journal = read('wedding-journal/index.html');
  for (const slug of fs.readdirSync(path.join(root,'wedding-journal'), {withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)) {
    const html = read('wedding-journal/'+slug+'/index.html');
    assert.equal(journal.split('<h3><a href="./'+slug+'/">').length-1, 1, slug);
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));
    const article = data.find(x=>x['@type']==='Article');
    assert.equal(article.headline, html.match(/<h1>(.*?)<\/h1>/)[1].replaceAll('&amp;', '&'), slug);
    assert.equal(article.url, html.match(/rel="canonical" href="([^"]+)"/)[1],slug);
    assert.equal(article.url, data.find(x=>x['@type']==='BreadcrumbList').itemListElement.at(-1).item,slug);
  }
});
