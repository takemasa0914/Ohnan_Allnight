import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {base,esc,page,searchTitles} from './story-pages.mjs';
import {photos,loadPhotos} from './guide-photos.mjs';

const date='2026-12-20';
const verified='<time datetime="'+date+'">2026年12月20日</time>';
const categories=[
  ['trip','旅の計画','daytrip access family onsen stay'],
  ['play','四季と遊び','seasons events rail camp ski'],
  ['food','食とおみやげ','lunch cafe meat souvenir hometown'],
  ['life','移住と暮らし','move housing work childcare school garbage'],
  ['town','町を知る','about population weather']
];
// Two guides and one locally produced feature per article.
const related={
  daytrip:'lunch onsen view', access:'rail weather market', family:'lunch childcare hiwa',
  onsen:'daytrip stay kouboku', stay:'camp cafe uzui', seasons:'weather daytrip waterfall',
  events:'seasons rail summer', rail:'access cafe uzui', camp:'weather stay waterfall',
  ski:'weather stay view', lunch:'meat cafe ajitei', cafe:'souvenir rail market',
  meat:'lunch hometown ajitei', souvenir:'cafe hometown market', hometown:'meat souvenir market',
  move:'housing work fujiya', housing:'move garbage hiwa', work:'move childcare hidaka',
  childcare:'school family fujiya', school:'childcare housing hiwa', garbage:'housing about energy',
  about:'population access start', population:'about move hiwa', weather:'access ski view'
};
const pictures={about:'river',access:'bus',seasons:'valley',population:'hall',rail:'uzui'};
const data=new Map();
for(const file of ['area','visit','routes','food','life','town']){
  const entries=JSON.parse(await readFile(new URL('./guides/'+file+'.json',import.meta.url),'utf8'));
  for(const g of entries){
    if(!/^[a-z0-9-]+$/.test(g.slug)||data.has(g.slug))throw Error('Invalid guide slug '+g.slug);
    data.set(g.slug,g);
  }
}
const path=slug=>'/blog/'+slug+'/';
const chapter=i=>String(i+1).padStart(2,'0');
function figure(id,ready){
  if(!id)return '';
  const p=photos[id];
  const below=id==='lights'||id==='highland';
  const size=ready.get(id);
  const img=size?`<img src="${p.src}" alt="${esc(p.caption)}" width="${size.width}" height="${size.height}" ${below?'loading="lazy"':'fetchpriority="high"'}>`:'';
  return `<figure class="landscape">${img}<figcaption>${esc(p.caption)}（${p.date}撮影）<br>
写真　<a href="${esc(p.source)}">${esc(p.by)} / Wikimedia Commons</a>　
<a href="https://creativecommons.org/licenses/by-sa/${p.license}/">CC BY-SA ${p.license}</a></figcaption></figure>`;
}

function directory(ready){
  const links=[],sections=[];
  const seen=new Set();
  for(const [i,[id,name,slugs]] of categories.entries()){
    links.push(`<a href="#${id}">${name}</a>`);
    const cards=slugs.split(' ').map(slug=>{
      if(seen.has(slug)||!data.has(slug))throw Error('Missing or duplicate guide '+slug);
      seen.add(slug);
      const g=data.get(slug);
      return `<li><a href="${path(slug)}"><h3>${esc(g.title)}</h3><p>${esc(g.description)}</p></a></li>`;
    });
    sections.push(`<section class="chapter" id="${id}"><h2><b>${chapter(i)}</b>${name}</h2>
<ul>${cards.join('\n')}</ul></section>`);
  }
  if(seen.size!==data.size)throw Error('Unlisted guides');
  return `<div class="guide-cover"><div><div class="kicker" lang="en">OHNAN LOCAL GUIDE</div>
<h1>島根県邑南町の<br>観光と暮らし</h1>
<p>矢上でお昼を食べるなら、どのお店へ？　子どもと暮らすなら、学校はどこに？　邑南町（おおなんちょう）を訪ねる人にも、ここで暮らす人にも役立つ${data.size}本のガイドです。</p></div>
${figure('bridge',ready)}</div>
<nav class="topics" aria-label="関心のあるテーマへ">${links.join('')}</nav>
${sections.join('\n')}
<div class="jump"><a href="/stories/">番組で出会った人と場所の特集を読む →</a><a href="#main">先頭へ ↑</a></div>`;
}

function references(g){
  const town=[],links=[];
  let hasID=false;
  for(const [label,href] of g.links){
    const link=new URL(href);
    if(link.protocol!=='https:')throw Error('Invalid reference in '+g.slug);
    // The town asks sites to point at its home page. Give readers the searchable IDs.
    if(link.hostname==='www.town.ohnan.lg.jp'){
      const id=link.pathname.match(/\/(\d+)\.html$/)?.[1];
      const file=link.pathname.match(/\/(\d+\.pdf)$/)?.[1];
      const pageNo=link.hash.match(/^#page=(\d+)$/)?.[1];
      if(id)hasID=true;
      const note=id?'ページID '+id.padStart(7,'0'):file?file+(pageNo?'・'+pageNo+'ページ目':''):'';
      town.push(`<li>${esc(label)}${note?'<small>'+esc(note)+'</small>':''}</li>`);
    }else links.push(`<li><a href="${esc(href)}">${esc(label)} <span aria-hidden="true">↗</span></a></li>`);
  }
  const municipal=town.length?`<div class="town-sources">
<a href="https://www.town.ohnan.lg.jp/" target="_blank" rel="noopener noreferrer">邑南町ホームページ（別ウィンドウ）↗</a>
<p>町のトップページで、${hasID?'「ページID検索」に下記の番号を入力するか、':''}資料名やキーワードから検索できます。</p>
<ul>${town.join('')}</ul></div>`:'';
  return `<section class="sources" id="sources"><h2>出典と最新情報</h2>
<p>確認日　${verified}</p>${links.length?'<ul>'+links.join('')+'</ul>':''}${municipal}</section>`;
}

// Keep comparison rows with the sourced article they summarize.
function comparison(g){
  if(!g.comparison)return '';
  const [caption,header,...rows]=g.comparison;
  if(rows.some(row=>row.length!==header.length))throw Error('Invalid guide table '+g.slug);
  return '<table><caption>'+esc(caption)+'</caption><thead><tr>'+
    header.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(([first,...rest])=>'<tr><th scope="row">'+esc(first)+'</th>'+
      rest.map(value=>'<td>'+esc(value)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}

export function guideRecommendations(){
  const links=new Map();
  for(const [slug,g] of data){
    const feature=related[slug].split(' ')[2];
    if(!links.has(feature))links.set(feature,[]);
    links.get(feature).push({href:path(slug),title:g.title});
  }
  return links;
}

function article(g,id,category,ready){
  const [one,two,story]=related[g.slug].split(' ');
  if(!searchTitles[story])throw Error('Invalid feature '+story);
  const headings=g.sections.map((sec,i)=>`<li><a href="#part-${i+1}">${esc(sec.heading)}</a></li>`);
  const sections=g.sections.map((sec,i)=>`<section id="part-${i+1}"><h2>${esc(sec.heading)}</h2>
${sec.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('\n')}</section>
${g.slug==='rail'&&i===1?figure('lights',ready):''}${g.slug==='ski'&&i===0?figure('highland',ready):''}`);
  return `<article>
<div class="byline"><a href="/blog/#${id}">${category}</a> <span>公開　${verified}</span></div>
<h1>${esc(g.title)}</h1><p class="intro">${esc(g.lead)}</p>
${comparison(g)}
${figure(pictures[g.slug],ready)}
<nav class="contents" aria-label="記事の目次"><strong>この記事の目次</strong>
<ol>${headings.join('')}</ol><a href="#sources">出典と最新情報へ ↓</a></nav>
${sections.join('\n')}
${references(g)}
</article>
<aside><h2>あわせて読みたい</h2>
${[one,two].map(s=>`<a class="related" href="${path(s)}">${esc(data.get(s).title)}</a>`).join('\n')}
<a class="related" href="/stories/${story}/">番組特集　${esc(searchTitles[story])}</a>
<div class="action"><a class="btn ghost" href="/blog/#${id}">${category}の一覧へ</a></div></aside>`;
}

export async function writeGuidePages(){
  const ready=await loadPhotos();
  const index=base+'blog/';
  const urls=[index],search=[];
  await writeFile('public/blog/index.html',page({url:index,guide:true,collection:true,
    title:'島根県邑南町の観光・グルメ・暮らしガイド',
    description:'邑南町の観光モデルコース、ランチ、日帰り温泉、宿泊、三江線トロッコ、移住や子育てまで。地名の読み方や町の人口、バスの乗り継ぎも、目的別に探せます。',
    body:directory(ready)}));
  for(const [id,category,slugs] of categories){
    for(const slug of slugs.split(' ')){
      const g=data.get(slug);
      const url=new URL(path(slug),base).href;
      await mkdir('public'+path(slug),{recursive:true});
      await writeFile('public'+path(slug)+'index.html',page({url,title:g.title,description:g.description,
        guide:true,category,date,body:article(g,id,category,ready)}));
      urls.push(url);
      search.push({slug,category,title:g.title,text:[g.description,g.lead,...g.sections.flatMap(s=>[s.heading,...s.paragraphs])].join(' ')});
    }
  }
  await writeFile('public/guide-search.js','window.ohnanGuides='+JSON.stringify(search).replaceAll('<','\\u003c')+';\n');
  return urls;
}
