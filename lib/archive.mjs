import {readFile,writeFile,mkdir} from 'node:fs/promises';
const pages=JSON.parse(await readFile(new URL('./archive.json',import.meta.url),'utf8'));
const base='https://ohnan-allnight.com/';
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const entries=paths=>paths.map(k=>'<a class="related" href="/'+encodeURIComponent(pages[k].slug)+'/">'+esc(pages[k].title)+'</a>').join('');
const heads=/^(小泉篤|武田正文|所属|資格|人生経緯|自己紹介|出演者募集！！！|企画募集|はじまりは矢上高校.*|Clubhouseから.*|一周年から.*|夢のフェスへ向けて)$/;
const urls=[base];
for(const [index,p] of pages.entries()){
  if(!/^[A-Za-z0-9ぁ-ゖァ-ヺー一-龯。]+$/u.test(p.slug))throw Error('Archive slug unavailable');
  const url=base+encodeURIComponent(p.slug)+'/';
  urls.push(url);
  const path='public/'+p.slug;
  await mkdir(path,{recursive:true});
  const paragraphs=p.lines.map(t=>heads.test(t)?'<h2>'+esc(t)+'</h2>':'<p>'+esc(t)+'</p>').join('\n');
  const other=index===2?entries([9,8,6,5]):index===3?entries([7]):'';
  const videos=p.links.filter(u=>u.startsWith('https://www.youtube.com/')).map((u,n)=>'<a class="related" href="'+esc(u)+'">'+(u.includes('/channel/')?'日和人チャンネル':p.links.length===2&&index===4?['やまんば祭りのアフタートーク','司会の相談を生配信'][n]+'をYouTubeで観る':'YouTubeで動画を観る')+' ↗</a>').join('');
  const html=`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}｜Ohnanオールナイト</title><link rel="canonical" href="${url}"><link rel="icon" href="/img/logo.svg"><link rel="stylesheet" href="/style.css">
<style>main.details{max-width:806px;margin:auto;padding-block:40px}.details h1{font:700 clamp(24px,4.6vw,36px)/1.55 sans-serif;white-space:normal;letter-spacing:.01em;margin:16px 0}.details h2{margin-top:2em;font-size:1.24rem}.details .photo{max-height:465px}.details .meta{padding:0 0 6px}.toplink{display:flex;align-items:center;gap:16px;padding-bottom:19px;margin-bottom:26px;border-bottom:1px solid #444}.jump{border-top:1px solid #444;margin-top:32px;padding-block:24px;display:flex;gap:18px;flex-wrap:wrap;align-items:center}</style></head>
<body><main class="details"><a class="toplink brand" href="/"><img src="/img/logo.svg" width="65" height="45" alt="">OHNAN ALLNIGHT</a>
<article><div class="kind">番組アーカイブ　／　<time datetime="${p.date}">${p.date.replaceAll('-','.')}</time></div><h1>${esc(p.title)}</h1>
<div class="meta">旧サイトの記録です。肩書きや配信予定などは掲載当時のものです。</div>
${p.image?'<img class="photo" src="/img/'+p.image+'.webp" alt="">':''}
${paragraphs}${other}${videos}</article>
<div class="jump"><a class="btn primary" href="/#${p.target}">${index===0?'現在の番組紹介へ':index===2?'動画一覧へ':'関連特集を読む'}</a><a href="/#news">邑南町のニュース・SNSへ →</a></div></main></body></html>`;
  await writeFile(path+'/index.html',html);
}
await writeFile('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('\n')+'</urlset>');