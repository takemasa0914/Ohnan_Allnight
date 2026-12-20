import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';

const origin='https://ohnan-allnight.com';
const load=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const stories=runInNewContext(load('public/stories.js')+'\n;stories');
const guides=['area','visit','food','life','routes','town'].flatMap(name=>JSON.parse(load('lib/guides/'+name+'.json')));
const archive=JSON.parse(load('lib/archive.json'));

test('Generated pages are reachable, canonical, described and measured once',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'ohnan-seo-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  execFileSync(process.execPath,[fileURLToPath(new URL('../lib/archive.mjs',import.meta.url))],{cwd});
  const read=path=>readFileSync(join(cwd,'public',decodeURIComponent(path)),'utf8');
  const entries=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  const paths=['/','/blog/',...guides.map(g=>'/blog/'+g.slug+'/'),'/stories/',...stories.map(s=>'/stories/'+s.slug+'/'),...archive.map(p=>'/'+encodeURIComponent(p.slug)+'/')];
  assert.equal(entries.length,paths.length);
  assert.deepEqual(new Set(entries),new Set(paths.map(p=>origin+p)));
  const directory=read('/stories/index.html');
  const titles=new Set(),descriptions=new Set();
  for(const path of paths.slice(1)){
    const html=read(path+'index.html');
    assert.equal((html.match(/<h1\b/g)||[]).length,1,path);
    assert.equal((html.match(/<script src="\/analytics\.js" defer><\/script>/g)||[]).length,1,path);
    assert.ok(html.includes('<link rel="canonical" href="'+origin+path+'">'),path);
    assert.ok(html.includes('<meta property="og:url" content="'+origin+path+'">'),path);
    const title=html.match(/<title>([^<]+)<\/title>/)[1];
    const description=html.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(!titles.has(title)&&!descriptions.has(description),path);
    titles.add(title);descriptions.add(description);
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(schema.url,origin+path);
    if(path.startsWith('/stories/'))assert.equal(schema.datePublished,undefined);
    for(const [,link] of html.matchAll(/<a\b[^>]* href="(\/[^"]*)"/g)){
      const destination=new URL(link,origin+path);
      assert.ok(entries.includes(destination.origin+destination.pathname),path+' → '+link);
    }
  }
  const blog=read('/blog/index.html');
  const context={window:{}};
  runInNewContext(read('guide-search.js'),context);
  const search=context.window.ohnanGuides;
  assert.equal(search.length,guides.length);
  assert.ok(load('public/index.html').includes('href="/blog/"'));
  assert.ok(directory.includes('href="/blog/"'));
  const pictures=new Set();
  for(const g of guides){
    const path='/blog/'+g.slug+'/';
    const html=read(path+'index.html');
    assert.ok(blog.includes('href="'+path+'"'),path);
    assert.ok(search.some(r=>r.slug===g.slug&&r.title===g.title&&r.text.includes(g.lead)),path);
    assert.ok(html.includes('確認日　<time datetime="2026-12-20">'),path);
    assert.ok(html.includes('href="/stories/'),path);
    if(g.comparison)assert.ok(html.includes('<caption>'+g.comparison[0]+'</caption>'),path);
    assert.ok(stories.some(s=>read('/stories/'+s.slug+'/index.html').includes('href="'+path+'"')),path);
    for(const [label,url] of g.links){
      assert.equal(new URL(url).protocol,'https:');
      assert.ok(html.includes(label.replaceAll('&','&amp;')),label);
      const target=new URL(url).hostname==='www.town.ohnan.lg.jp'?'https://www.town.ohnan.lg.jp/':url;
      assert.ok(html.includes('href="'+target.replaceAll('&','&amp;')+'"'),url);
    }
    for(const [i,s] of g.sections.entries()){
      assert.ok(html.includes('id="part-'+(i+1)+'"')&&html.includes('href="#part-'+(i+1)+'"'),path);
      assert.ok(s.paragraphs.length>0);
    }
    for(const [,src] of html.matchAll(/href="(https:\/\/commons\.wikimedia\.org\/wiki\/File:[^"]+)"/g)){
      pictures.add(src);
      assert.ok(html.includes('creativecommons.org/licenses/by-sa/'),src);
    }
  }
  assert.ok(blog.includes('commons.wikimedia.org/wiki/File:')&&blog.includes('creativecommons.org/licenses/by-sa/'));
  assert.equal(pictures.size,7);
  for(const story of stories){
    const path='/stories/'+story.slug+'/';
    assert.ok(directory.includes('href="'+path+'"'),path);
    const html=read(path+'index.html');
    assert.ok(html.includes('href="/stories/'+story.next+'/"'),path);
    assert.ok(html.includes('src="/img/'+story.image+'.webp"'),path);
    for(const paragraph of story.text){
      assert.ok(html.includes(paragraph.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')),path);
    }
  }
});
