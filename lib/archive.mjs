import {writeGuidePages,guideRecommendations} from './guide-pages.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {base,esc,page,archiveTarget,writeStoryPages} from './story-pages.mjs';
const pages=JSON.parse(await readFile(new URL('./archive.json',import.meta.url),'utf8'));
const descriptions={
  aboutus:'島根県邑南町から番組を届ける小泉篤と武田正文。ふたりの経歴や番組への思いを、掲載当時の言葉で紹介します。',
  'ohnanオールナイトはじめました':'邑南町の矢上高校での講座と昼ごはんがきっかけで始まった番組。ClubhouseからYouTubeへ、友だちを紹介する企画が生まれるまでを振り返ります。',
  guest:'島根県邑南町の番組「Ohnanオールナイト」のゲスト紹介。寺井先生、日和人、ふじやさん、日高健吾さんの出演記録を読めます。',
  roke:'Ohnanオールナイトが邑南町で行ったロケの記録。おおなんきらりエネルギーの記者会見を取材した回を紹介します。',
  'お久しぶりです。ohnanオールナイトです。':'邑南町矢上のやまんば祭りで司会を務めた小泉と武田。司会の相談をした配信と、祭りを終えたふたりのアフタートークを紹介します。',
  kegohidaka:'「断れない男」と自己紹介する日高健吾さん。邑南町の番組に寄せてくれたメッセージと、出演回の動画を紹介します。',
  fujiya:'邑南町でそれぞれの才能を生かす暮らしとは。多様性と田舎暮らしについて、ゲストのふじやさんから届いたメッセージと出演回の記録です。',
  kirari:'Ohnanオールナイトが邑南町役場の記者会見を初めて取材。おおなんきらりエネルギーの記者会見の映像を紹介します。',
  hiwa:'島根県邑南町の日和人を迎えた放送の記録。番組の出演回と、日和から発信する日和人チャンネルを紹介します。',
  terai:'邑南町の番組を配信やイベントの企画で支えてくれた準レギュラー、寺井先生の紹介と出演回の動画です。'
};
const entries=paths=>paths.map(k=>'<a class="related" href="/'+encodeURIComponent(pages[k].slug)+'/">'+esc(pages[k].title)+'</a>').join('');
const heads=/^(小泉篤|武田正文|所属|資格|人生経緯|自己紹介|出演者募集！！！|企画募集|はじまりは矢上高校.*|Clubhouseから.*|一周年から.*|夢のフェスへ向けて)$/;
const urls=[base,...await writeStoryPages(guideRecommendations()),...await writeGuidePages()];
for(const [index,p] of pages.entries()){
  if(!/^[A-Za-z0-9ぁ-ゖァ-ヺー一-龯。]+$/u.test(p.slug))throw Error('Archive slug unavailable');
  const url=base+encodeURIComponent(p.slug)+'/';
  urls.push(url);
  const path='public/'+p.slug;
  await mkdir(path,{recursive:true});
  const paragraphs=p.lines.map(t=>heads.test(t)?'<h2>'+esc(t)+'</h2>':'<p>'+esc(t)+'</p>').join('\n');
  const other=index===2?entries([9,8,6,5]):index===3?entries([7]):'';
  const videos=p.links.filter(u=>u.startsWith('https://www.youtube.com/')).map((u,n)=>'<a class="related" href="'+esc(u)+'">'+(u.includes('/channel/')?'日和人チャンネル':p.links.length===2&&index===4?['やまんば祭りのアフタートーク','司会の相談を生配信'][n]+'をYouTubeで観る':'YouTubeで動画を観る')+' ↗</a>').join('');
  const body=`<article><div class="kind">番組アーカイブ　／　<time datetime="${p.date}">${p.date.replaceAll('-','.')}</time></div><h1>${esc(p.title)}</h1>
<div class="meta">旧サイトの記録です。肩書きや配信予定などは掲載当時のものです。</div>
${p.image?'<img class="photo" src="/img/'+esc(p.image)+'.webp" alt="">':''}
${paragraphs}${other}${videos}</article>
<div class="jump"><a class="btn primary" href="${esc(archiveTarget(p.target))}">${index===0?'現在の番組紹介へ':index===2?'動画一覧へ':'関連特集を読む'}</a><a href="/#news">邑南町のニュース・SNSへ →</a></div>`;
  const html=page({url,title:p.title,description:descriptions[p.slug]||p.lines[0],date:p.date,category:'番組アーカイブ',body});
  await writeFile(path+'/index.html',html);
}
await writeFile('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('\n')+'</urlset>');
