// Read only the fixed editorial sources. Never forward a visitor-provided URL.
const yt = id => 'https://www.youtube.com/feeds/videos.xml?channel_id=' + id;
const town = num => 'https://www.town.ohnan.lg.jp/rss/10/list' + num + '.xml';
export const sources = {
  show: ['Ohnanオールナイト', yt('UCr79C5kqAYEEYQyO-LKmuNg')],
  townVideo: ['邑南町公式YouTube',yt('UCZSO4co3dQY6gSr5KQzEpcw')],
  tskVideo: ['TSK news イット！',yt('UC2IZ5vF-E699LBp7NNqQrpw')],
  bssVideo: ['BSS テレポート山陰',yt('UC9J9Zv8m2nsOpiGk7FITvRw')],
  town: ['邑南町', town(1)],
  notice: ['邑南町 イベント・募集',town(8)],
  tourism: ['邑南町観光協会','https://ohnan-kanko.com/feed/'],
  train: ['江の川鐵道','https://gounokawa.com/feed/'],
  school: ['矢上高校','https://www.yakami.ed.jp/'],
  magazine: ['広報おおなん','https://www.town.ohnan.lg.jp/soshiki/3/1002.html'],
  tsk: ['TSKさんいん中央テレビ','https://www.fnn.jp/list/feed/rss?station=TSK'],
  welfare: ['邑智福祉振興会','https://ohfukukai.jp/feed/'],
  voices: ['note #邑南町','https://note.com/hashtag/%E9%82%91%E5%8D%97%E7%94%BA/rss'],
  web: ['地域報道（Google ニュース）','https://news.google.com/rss/search?q=%22%E9%82%91%E5%8D%97%E7%94%BA%22+when:21d&hl=ja&gl=JP&ceid=JP:ja'],
  note: ['邑南町地域おこし協力隊','https://note.com/ohnan_okoshi/rss']
};
function plain(value) {
  const chars = {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '};
  return String(value || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')
    .replace(/<[^>]{0,500}>/g,' ').replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(_,code)=>{
      if(code[0]!=='#') return Object.hasOwn(chars,code)?chars[code]:' ';
      const n = code[1]==='x'?parseInt(code.slice(2),16):Number(code.slice(1));
      return n>=32 && n<=0x10ffff ? String.fromCodePoint(n):' ';
    }).replace(/\s+/g,' ').trim();
}
const field=(body,tag)=>plain(body.match(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+tag+'>','i'))?.[1]);
export function dateJST(raw){
  const date=new Date(String(raw).replace(/^(\d{4}-\d\d-\d\d) /,'$1T'));
  if(!Number.isFinite(+date))return '';
  return new Date(+date+32400000).toISOString().slice(0,10);
}
function cleanURL(value,host,key) {
  try {
    const url=new URL(value);
    if(url.protocol!=='https:'||url.username||url.password||url.port)return '';
    const trusted=host==='www.town.ohnan.lg.jp'&&['www.pref.shimane.lg.jp','www.town.ohnan.lg.jp'].includes(url.hostname);
    if(!trusted&&host!==url.hostname)return '';
    if(host==='note.com'&&(!/^\/[a-z0-9_]+\/n\/n[a-f0-9]{12}\/?$/i.test(url.pathname)||(key!=='voices'&&!url.pathname.startsWith('/ohnan_okoshi/'))))return '';
    if(host==='news.google.com'&&!/^\/rss\/articles\/[\w-]+$/.test(url.pathname))return '';
    url.hash='';
    for(const k of [...url.searchParams.keys()])if(k.startsWith('utm_'))url.searchParams.delete(k);
    return url.href;
  }catch{return ''}
}
const localNames=/邑南町|おおなんちょう|矢上高校|矢上高等学校|宇都井駅|瑞穂ハイランド|井原そばづくり同好会|香木の森公園|INAKAイルミ/i;
const localChannel=key=>key==='tskVideo'||key==='bssVideo';
function validChannel(key,xml){
  const expected=new URL(sources[key][1]).searchParams.get('channel_id');
  const id=field(xml,'yt:channelId');
  // The feed-level channel ID can omit the UC prefix used in entry-level IDs.
  return id===expected||'UC'+id===expected;
}
export function parseFeed(key,xml) {
  const [label,url]=sources[key],host=new URL(url).hostname;
  if(key==='school'){
    const list=xml.match(/<div[^>]+class=["']news-list news-all["'][^>]*>([\s\S]*?)<\/ul>/i)?.[1]||'';
    const result=[];
    for(const [,body] of list.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)){
      const date=body.match(/(\d{4}\.\d{2}\.\d{2})/)?.[1].replaceAll('.','-');
      const anchor=body.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
      if(!anchor||!date||date>dateJST(new Date().toISOString())||!/^\/[^\/\\]/.test(anchor[1]))continue;
      const link=cleanURL(new URL(anchor[1],url).href,host);
      const title=plain(anchor[2]).slice(0,155);
      if(link&&title)result.push({key,source:label,title,date,url:link});
    }
    return result.slice(0,12);
  }
  if(key==='magazine'){
    return [...xml.matchAll(/<a\s+href="(\/uploaded\/attachment\/\d+\.pdf)">(\d{4})年(\d{1,2})月号\s+\[PDF[^<]*<\/a>/gi)].slice(0,12).map(([,path,y,m])=>({key,source:label,title:'広報おおなん '+y+'年'+m+'月号（PDF）',url:new URL(path,url).href,date:y+'-'+m.padStart(2,'0')}));
  }
  const video=key==='show'||key==='townVideo'||localChannel(key);
  if(video&&!validChannel(key,xml))return [];
  const pattern=video?/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi:/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  const items=[],seen=new Set();
  for(const [,body] of xml.matchAll(pattern)){
    let title=field(body,'title').slice(0,155);
    const date=dateJST(field(body,video?'published':'pubDate')||field(body,'dc:date'));
    const id=video?field(body,'yt:videoId'):'';
    if(video&&field(body,'yt:channelId')&&!validChannel(key,body))continue;
    const link=video?'https://www.youtube.com/watch?v='+id:cleanURL(field(body,'link'),host,key);
    if(!link||!date||!title||seen.has(link)||(video&&!/^[\w-]{11}$/.test(id)))continue;
    const description=field(body,video?'media:description':'description');
    if((key==='tsk'||localChannel(key))&&!localNames.test([title,description,field(body,'content:encoded')].join(' ')))continue;
    let outlet=label;
    if(key==='voices'){
      if((!localNames.test(title)&&!/邑南|まちづくり|石見養護学校|江の川鐵道|於保知盆地/.test(title))||link.includes('/ohnan_okoshi/'))continue;
      const author=field(body,'dc:creator').slice(0,36);
      outlet='note · '+(author||'@'+new URL(link).pathname.split('/')[1]);
    }
    if(key==='web'){
      const paper=field(body,'source').slice(0,48);
      if(!localNames.test(title)||!paper||!/新聞|新報|47NEWS|山陰|NHK|朝日|読売|毎日|日経|時事通信|日本海テレビ|広島テレビ|産経|中国放送|島根日日|共同通信|TBS NEWS DIG|テレ朝/.test(paper))continue;
      if(paper==='TBS NEWS DIG'&&/INAKAイルミ/.test(title)&&date==='2026-11-21')continue;
      if(title.endsWith(' - '+paper))title=title.slice(0,-paper.length-3);
      outlet=paper;
    }
    if(date>dateJST(new Date().toISOString())) continue;
    seen.add(link);
    const social=[];
    for(const match of body.matchAll(/https:\/\/(?:www\.)?instagram\.com\/(?:(?:[a-z0-9_.]+)\/)?(p|reel|tv)\/([\w-]{5,30})/gi)){
      const post='https://www.instagram.com/'+match[1]+'/'+match[2]+'/';
      if(!social.includes(post))social.push(post);
    }
    const item={key,source:outlet,title,date,url:link};
    if(id)item.id=id;
    if(key==='note'||key==='tourism'||key==='train'||key==='show'||key==='townVideo'){
      const opening=description.split(/https?:|<|続きを読む|【関連記事】|#{1,2}[^ ]/)[0].replace(/^\s+|\s+$/g,'');
      const sentence=opening.match(/^.{12,85}?[。！？]/u)?.[0];
      if(sentence&&!title.includes(sentence)&&!sentence.includes(title))item.excerpt=sentence;
    }
    if(key!=='voices'&&key!=='web'&&social.length)item.social=social.slice(0,4);
    if(key==='tourism'&&body.includes('募集中')&&!body.includes('過去のイベント'))item.event=true;
    items.push(item);
    if(items.length>= (video?15:24))break;
  }
  return items;
}
async function read(url,headers={}){
  const response=await fetch(url,{headers,signal:AbortSignal.timeout(8000),redirect:headers.Authorization?'error':'follow'});
  if(!response.ok)throw new Error('Source unavailable');
  const arr=[];let size=0;
  for await(const buf of response.body){
    if((size+=buf.length)>4096000)throw new Error('Source too large');
    arr.push(buf);
  }
  return Buffer.concat(arr).toString('utf8');
}
// Extract only outbound Instagram links published by the tourism association.
// No copying photos or requesting HTML from Instagram.
export function instagramLinks(html){
  const handles=new Set(),posts=new Set();
  const main=html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]||html;
  for(const [,raw] of main.matchAll(/href=["'](https:\/\/(?:www\.)?instagram\.com\/[^"'<>\s]+)["']/gi)){
    const path=raw.split(/[?#]/)[0].replace(/^https:\/\/(?:www\.)?instagram\.com\//i,'').replace(/\/$/,'');
    if(/^(?:p|reel|tv)\/[\w-]{5,30}$/.test(path))posts.add('https://www.instagram.com/'+path+'/');
    if(/^[a-z0-9_.]{2,30}$/i.test(path)&&!['ohnan_kanko','explore','reels','accounts','stories','tags','direct','about'].includes(path))handles.add(path);
  }
  return {handles:[...handles].slice(0,6),posts:[...posts].slice(0,6)};
}
async function relatedSocial(items){
  const active=items.filter(x=>x.event||Date.now()-Date.parse(x.date)<1000*3600*24*135).slice(0,5);
  await Promise.allSettled(active.map(async item=>{
    if(!/^https:\/\/ohnan-kanko\.com\/ohnanpost\/\d+\/?$/.test(item.url))return;
    const {handles,posts}=instagramLinks(await read(item.url));
    if(handles.length)item.handles=handles;
    if(posts.length)item.social=[...new Set([...(item.social||[]),...posts])];
  }));
}
async function instagram(token) {
  const base='https://graph.instagram.com/v25.0/me/media?fields=id,permalink,timestamp,caption,username&limit=12';
  const data=JSON.parse(await read(base,{Authorization:'Bearer '+token})).data;
  return data.flatMap(row=>{
    const url=cleanURL(row.permalink,'www.instagram.com'),date=dateJST(row.timestamp);
    if(!date||date>dateJST(new Date().toISOString())||!/^https:\/\/www\.instagram\.com\/(?:p|reel|tv)\/[\w-]+\/?$/.test(url))return [];
    return [{key:'instagram',source:'Instagram · @'+String(row.username||'').slice(0,32),date,url,title:plain(row.caption).slice(0,72)||'Instagramの投稿'}];
  });
}
export async function collect({withInstagram=false}={}){
  const keys=Object.keys(sources);
  if(withInstagram&&process.env.INSTAGRAM_ACCESS_TOKEN)keys.push('instagram');
  const output=await Promise.all(keys.map(async key=>{
    try{
      const xml=key==='instagram'?'':await read(sources[key][1]);
      const items=key==='instagram'?await instagram(process.env.INSTAGRAM_ACCESS_TOKEN):parseFeed(key,xml);
      if(key==='tourism')await relatedSocial(items);
      items.sort((a,b)=>b.date.localeCompare(a.date));
      const filtered=(['tsk','voices','web'].includes(key)&&/<item[\s>]/i.test(xml))||(localChannel(key)&&validChannel(key,xml)&&/<entry[\s>]/i.test(xml));
      if(filtered&&!items.length)return [key,{source:sources[key][0],items:[],checked:new Date().toISOString()}];
      if(items.length)return [key,{source:sources[key]?.[0]||'Instagram',items,checked:new Date().toISOString()}];
    }catch{ /* retain the last verified snapshot on the client */ }
    console.warn('Feed unavailable:',key);
    return [key,null];
  }));
  return Object.fromEntries(output);
}
