import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

export const base='https://ohnan-allnight.com/';
export const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const name='Ohnanオールナイト';
const cover=base+'img/ohnan.webp';
const storyPath=slug=>'/stories/'+slug+'/';
// Name the place or subject when the original, conversational headline omits it.
const searchTitles={
  start:'邑南町矢上で小泉篤と武田正文がラジオを始めた日',
  ajitei:'邑南町矢上の「味亭石見」で選ぶ石見ポークのランチ',
  uzui:'邑南町の旧宇都井駅とINAKAイルミ｜天空の駅に人が集まる理由',
  summer:'邑南町矢上のやまんば祭り｜司会のふたりが語る本番の前と後',
  view:'邑南町の於保知盆地展望台から見る矢上の田んぼと雲海',
  market:'道の駅 邑南の里でおみやげを選ぶ｜下田所の産直市と秋の手しごと',
  kagura:'邑南町の石見神楽と大元神楽｜神楽の夜、誰を迎えるのか',
  hidaka:'邑南町の「断れない男」日高健吾さんが、みんなに頼みたいこと',
  fujiya:'邑南町の田舎暮らしと多様性｜ふじやさんと考える自分らしい暮らし',
  hiwa:'邑南町日和の話をしよう｜日和人とつながった夜',
  terai:'邑南町の番組を支える準レギュラー、寺井先生',
  energy:'おおなんきらりエネルギーの記者会見と邑南町のゼロカーボン',
  waterfall:'邑南町布施の赤馬滝を歩く｜滝に伝わる赤い牛の物語',
  kouboku:'邑南町の香木の森でランチ｜こうぼく野菜やの地元野菜と石見ポーク'
};

// Use the same editorial data as the home page, without evaluating feeds or fetching updates.
const source=await readFile(new URL('../public/stories.js',import.meta.url),'utf8');
const {stories,archives,linkedVideos,guestsVideo,briefs}=runInNewContext(
  source+'\n;({stories,archives,linkedVideos,guestsVideo,briefs})',{}
);
export {searchTitles};
const bySlug=new Map(stories.map(s=>[s.slug,s]));
const videoNames=new Map([...archives,...linkedVideos,guestsVideo,...briefs.filter(b=>b.id)].map(v=>[v.id,v.title]));
if(bySlug.size!==stories.length)throw Error('Duplicate story slug');
for(const s of stories){
  if(!/^[a-z0-9-]+$/.test(s.slug)||!bySlug.has(s.next))throw Error('Invalid story link: '+s.slug);
}

export function archiveTarget(target){
  if(!target.startsWith('story/'))return '/#'+target;
  const slug=target.slice(6);
  if(!bySlug.has(slug))throw Error('Unknown story for archive: '+target);
  return storyPath(slug);
}

export function page({url,title,headline=title,description,date,category,body,collection=false,guide=false}){
  const fullTitle=title.includes(name)?title:title+'｜'+name;
  const schema={
    '@context':'https://schema.org', '@type':collection?'CollectionPage':'Article',
    url, name:title, description, inLanguage:'ja',
    isPartOf:{'@type':'WebSite',url:base,name},
    ...(guide&&!collection&&{author:{'@type':'Organization',name,url:base},image:cover}),
    ...(!collection&&{headline,articleSection:category,datePublished:date,mainEntityOfPage:url})
  };
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:locale" content="ja_JP">
<meta property="og:site_name" content="${name}">
<meta property="og:type" content="${collection?'website':'article'}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${cover}">
<meta property="og:image:alt" content="邑南町の夕景をイメージした番組カバー">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/logo.svg">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<script src="/analytics.js" defer></script>
<style>
.reading{width:min(89%,740px);margin:auto}
.reading.details{padding:0}
.reading .masthead{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-block:22px;margin-bottom:32px;border-bottom:1px solid #444}
.reading .masthead a,.reading .jump a{min-height:44px;display:inline-flex;align-items:center}
.reading .masthead .brand{max-width:100%;white-space:normal;text-decoration:none}
.reading h1{font-size:clamp(24px,4.6vw,36px);line-height:1.55;white-space:normal;letter-spacing:.01em;margin:14px 0 22px;text-wrap:pretty;-webkit-text-stroke:0}
.reading h2{margin:2em 0 .25em;font-size:1.24rem}
.reading .photo{aspect-ratio:16/9;max-height:none;object-fit:contain}
.reading figure{margin:0}
.reading .jump{border-top:1px solid #444;margin-top:38px;padding-block:24px;display:flex;gap:8px 24px;flex-wrap:wrap;align-items:center}
.reading.directory{width:min(89%,1240px)}
.directory .cards{list-style:none;margin:32px 0 0;padding:0}
.skip,.reading .primary{background:#d20519}
.directory .tag,.reading .primary:hover{background:#bf0015}
.directory .tile:focus-visible .title,.directory .tile:hover .title{color:#ff6573}
</style>
${guide?'<link rel="stylesheet" href="/guide.css">':''}
</head>
<body>
<a class="skip" href="#main">本文へ移動</a>
<div class="reading ${guide?'guide ':''}${collection?'directory':'details'}">
<header class="masthead"><a class="brand row" href="/"><img src="/img/logo.svg" width="65" height="45" alt="">OHNAN ALLNIGHT</a>
<a class="inline" href="${guide?(collection?'/stories/':'/blog/'):collection?'/#news':'/stories/'}">${guide?(collection?'特集一覧':'邑南町ガイド一覧'):collection?'邑南町のニュース・SNS':'特集一覧'}</a></header>
<main id="main">${body}</main>
<footer class="jump"><a href="/">ホーム</a><a href="/blog/">邑南町ガイド</a><a href="/#movies">動画一覧</a><a href="/#about">番組紹介</a><a href="/#analytics-settings">アクセス解析の設定</a></footer>
</div>
</body>
</html>`;
}

function references(s){
  const videos=(s.videos||[]).map((id,i)=>{
    if(!/^[\w-]{11}$/.test(id))throw Error('Invalid video ID: '+s.slug);
    const title=videoNames.get(id)||'関連動画 '+(i+1);
    return `<a class="related" href="https://www.youtube.com/watch?v=${id}">${esc(title)} ↗</a>`;
  });
  const links=s.links.map(([label,href])=>{
    const link=new URL(href);
    if(link.protocol!=='https:')throw Error('Invalid source: '+s.slug);
    const local=link.origin===new URL(base).origin;
    // Old WordPress references sometimes omit the trailing slash of the directory index.
    if(local&&!link.pathname.endsWith('/')&&!link.pathname.split('/').pop().includes('.'))link.pathname+='/';
    const destination=local?link.pathname+link.search+link.hash:href;
    return `<a class="related" href="${esc(destination)}">${esc(label)}${local?'':' ↗'}</a>`;
  });
  return (videos.length?'<h2>関連動画をYouTubeで観る</h2>'+videos.join(''):'')+
    '<h2>取材先・参考リンク</h2>'+links.join('');
}

function article(s,guides=[]){
  const next=bySlug.get(s.next);
  return `<article>
<div class="kind">${esc(s.category)}　／　${esc(s.area)}</div>
<h1>${esc(s.title)}</h1>
<figure><img class="photo" src="/img/${esc(s.image)}.webp" alt="${esc(s.area+'・'+s.category)}" fetchpriority="high">
<figcaption class="meta">画像　${esc(s.credit||name)}</figcaption></figure>
${s.text.map(t=>'<p>'+esc(t)+'</p>').join('\n')}
${references(s)}
</article>
<aside><h2>次に読む</h2><a class="related" href="${storyPath(next.slug)}">${esc(next.title)}</a>
${guides.map(g=>'<a class="related" href="'+esc(g.href)+'">ガイド　'+esc(g.title)+'</a>').join('\n')}
<div class="action"><a class="btn ghost" href="/stories/">特集一覧へ</a></div></aside>`;
}

function directory(){
  const cards=stories.map((s,i)=>`<li><a class="tile" href="${storyPath(s.slug)}">
<span class="art"><img src="/img/${esc(s.image)}.webp" alt=""${i>=3?' loading="lazy"':''}><span class="tag">${esc(s.category)}</span></span>
<span class="title">${esc(s.title)}</span><span class="meta">${esc(s.area)}　／　画像　${esc(s.credit||name)}</span></a></li>`);
  return `<h1>邑南町の特集記事</h1><a class="inline" href="/blog/">観光・グルメ・暮らしのガイドを読む →</a><ul class="cards">${cards.join('\n')}</ul>
<nav aria-label="番組アーカイブ"><h2>番組の記録</h2>
<a class="related" href="/aboutus/">小泉篤と武田正文の自己紹介</a>
<a class="related" href="/guest/">歴代ゲストと出演回を探す</a>
<a class="related" href="/roke/">邑南町のロケの記録を読む</a></nav>`;
}

export async function writeStoryPages(guides=new Map()){
  const index=base+'stories/';
  const urls=[index];
  await mkdir('public/stories',{recursive:true});
  await writeFile('public/stories/index.html',page({
    url:index, title:'島根県邑南町の特集記事', collection:true, body:directory(),
    description:'島根県邑南町の食とお店、おでかけ、祭りと文化、人と仕事、暮らしをめぐる特集一覧。旧宇都井駅、矢上のやまんば祭り、石見ポークなどを番組の動画や取材先とともに紹介します。'
  }));
  for(const s of stories){
    const path=storyPath(s.slug);
    const url=new URL(path,base).href;
    urls.push(url);
    await mkdir('public'+path,{recursive:true});
    await writeFile('public'+path+'index.html',page({
      url, title:searchTitles[s.slug]||s.title+'｜島根県邑南町', headline:s.title,
      description:s.text[0], category:s.category, body:article(s,guides.get(s.slug))
    }));
  }
  return urls;
}
