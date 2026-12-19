import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source = read('public/analytics.js');
const production = 'https://ohnan-allnight.com';
function simulate(origin, optedOut = false) {
  const scripts = [];
  const context = {
    window:{addEventListener(){}},
    URL, URLSearchParams,
    localStorage:{getItem:() => optedOut ? '1' : null},
    location:new URL(origin+'/stories/uzui/?q=private&utm_campaign=winter&utm_source=instagram&utm_medium=social&utm_term=me%40example.org#secret'),
    document:{
      referrer:'https://www.google.com/search?q=private',
      querySelector:()=>null, createElement:()=>({}), head:{append:script=>scripts.push(script)}
    }
  };
  runInNewContext(source,context);
  runInNewContext(source,context);
  return {scripts,commands:(context.window.dataLayer||[]).map(args=>Array.from(args))};
}
test('Only the production host sends GA4 events, respecting the local opt-out',()=>{
  for (const instance of [simulate('http://127.0.0.1:3917'),simulate('https://ohnan-allnight.vercel.app'),simulate(production,true)]) {
    assert.equal(instance.scripts.length,0);
    assert.equal(instance.commands.length,0);
  }
});
test('One GA4 config per page, with campaign attribution but no raw query, hash or ad data',()=>{
  const {scripts,commands}=simulate(production);
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].src,'https://www.googletagmanager.com/gtag/js?id=G-HB218P3LH0');
  const configs=commands.filter(c=>c[0]==='config');
  assert.equal(configs.length,1);
  const [,id,settings]=configs[0];
  assert.equal(id,'G-HB218P3LH0');
  assert.equal(settings.page_location,production+'/stories/uzui/?utm_source=instagram&utm_medium=social&utm_campaign=winter');
  assert.equal(settings.page_referrer,'https://www.google.com/');
  assert.equal(settings.allow_google_signals,false);
  assert.equal(commands[0][2].ad_storage,'denied');
});
test('Home links to stories and has the same GA4 entry point as the articles',()=>{
  const home=read('public/index.html');
  assert.equal(home.match(/src="\/analytics\.js"/g)?.length,1);
  assert.ok(home.includes('href="/stories/"') && home.includes('id="analytics-settings"'));
  const config=JSON.parse(read('vercel.json'));
  const policy=config.headers[0].headers.find(h=>h.key==='Content-Security-Policy').value;
  assert.match(policy,/script-src 'self' https:\/\/www\.googletagmanager\.com;/);
  assert.match(policy,/connect-src [^;]*https:\/\/\*\.google-analytics\.com/);
});
