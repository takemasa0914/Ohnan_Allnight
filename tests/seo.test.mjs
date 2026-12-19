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
const archive=JSON.parse(load('lib/archive.json'));

test('Generated pages are reachable, canonical, described and measured once',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'ohnan-seo-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  execFileSync(process.execPath,[fileURLToPath(new URL('../lib/archive.mjs',import.meta.url))],{cwd});
  const read=path=>readFileSync(join(cwd,'public',decodeURIComponent(path)),'utf8');
  const entries=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  const paths=['/','/stories/',...stories.map(s=>'/stories/'+s.slug+'/'),...archive.map(p=>'/'+encodeURIComponent(p.slug)+'/')];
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
