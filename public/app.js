'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const icon=n=>'<svg aria-hidden="true" class="ic"><use href="#i-'+n+'"/></svg>';
const img=n=>'./img/'+n+'.webp';
const out=(link,txt,css='')=>'<a href="'+esc(link)+'" class="'+css+'" target="_blank" rel="noopener noreferrer">'+txt+'</a>';
const today=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
const unique=(items,prop)=>[...new Map(items.map(i=>[i[prop],i])).values()];
const feeds={...window.ohnanData};
const readFeed=k=>feeds[k]?.items||[];
const storyFor=s=>stories.find(x=>x.slug===s);
const storyPath=slug=>'/stories/'+encodeURIComponent(slug)+'/';
const standalone=window.ohnanStandalone||location.protocol==='file:';
const state={category:'すべて',stories:6,source:'all',news:6,channel:'show',videos:6,slide:0};
const sourceNames={all:'すべて',social:'SNS・動画',press:'報道',briefs:'要約あり',voices:'みんなのnote',town:'暮らし・町政',notice:'募集・参加',tourism:'観光・お店',school:'矢上高校',welfare:'福祉・仕事',magazine:'広報おおなん',train:'江の川鐵道',note:'協力隊のnote'};
const channelNames={show:'Ohnanオールナイト',archive:'ゲスト・ロケ',press:'地元ニュース',townVideo:'町の公式動画',partner:'地域の動画'};
const hero=[
 {img:'ohnan',label:'OHNAN, SHIMANE',heading:'邑南町、<br>まだまだ面白い<span>。</span>',copy:'島根県邑南町の人、食、遊び、暮らしを届けるローカルメディア。',action:'動画を観る',target:'library',more:'町をめぐる'},
 {img:'cloud',label:'YAKAMI, OHNAN',heading:'雲の下には、<br>いつもの田んぼ<span>。</span>',copy:'標高約400メートル。於保知盆地展望台から、矢上を見渡す。',action:'特集を読む',story:'view',target:'events',more:'イベント'},
 {img:'waterfall',label:'FUSE, OHNAN',heading:'赤馬滝で出会う、<br>赤い牛の物語<span>。</span>',copy:'邑南町布施の森で、滝の名前にまつわる言い伝えをたどる。',action:'特集を読む',story:'waterfall',target:'news',more:'ニュース・SNS'}
];
function slide(d){
  state.slide=(state.slide+d+hero.length)%hero.length;
  const s=hero[state.slide];
  $('#land').src=img(s.img);$('#place').textContent=s.label;
  $('#coverText').innerHTML='<h1>'+s.heading+'</h1><p>'+s.copy+'</p>';
  $('#watch').innerHTML=icon(s.story?'link':'play')+'<span>'+s.action+'</span>';
  $('#explore').href='#'+s.target;$('#explore span').textContent=s.more;
  $('#cur').textContent='0'+(state.slide+1);$('#progress').style.width=(state.slide+1)/3*100+'%';
}
$('#prev').onclick=()=>slide(-1);$('#next').onclick=()=>slide(1);
let finger;
$('.hero').addEventListener('touchstart',e=>{finger=e.touches[0]},{passive:true});
$('.hero').addEventListener('touchend',e=>{const a=e.changedTouches[0];if(finger&&Math.abs(a.clientY-finger.clientY)<50&&Math.abs(a.clientX-finger.clientX)>65)slide(a.clientX<finger.clientX?1:-1)},{passive:true});
$('#watch').onclick=()=>{const s=hero[state.slide];if(s.story)openItem('story',s.story);else openItem('video',readFeed('show')[0]?.id||'8HekOa1sxow')};
function menu(on){$('#nav').classList.toggle('open',on);const b=$('#mobile');b.setAttribute('aria-expanded',on);b.setAttribute('aria-label',on?'メニューを閉じる':'メニューを開く');b.innerHTML=icon(on?'close':'menu')}
$('#mobile').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('#mobile'))&&$('#nav').classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);if(e.key==='/'&&!$('#modal').open){e.preventDefault();openSearch()}});
const nav=[...document.querySelectorAll('#nav a')];
function markNav(){
  const active=nav.filter(a=>$(a.hash).getBoundingClientRect().top<=120).pop()||nav[0];
  nav.forEach(a=>{a.classList.toggle('here',a===active);if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',markNav,{passive:true});markNav();
function filters(id,values,field,onSelect){
  const holder=$(id);
  holder.innerHTML=Object.entries(values).map(([value,label])=>'<button aria-pressed="'+(state[field]===value)+'" data-value="'+esc(value)+'">'+esc(label)+'</button>').join('');
  holder.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    state[field]=b.dataset.value;
    for(const el of holder.children)el.setAttribute('aria-pressed',b===el);
    if(holder.scrollWidth>holder.clientWidth){
      const delta=b.getBoundingClientRect().left-holder.getBoundingClientRect().left;
      if(delta<0||delta+b.offsetWidth>holder.clientWidth)holder.scrollBy({left:delta-(holder.clientWidth-b.offsetWidth)/2});
    }
    onSelect();
  };
}
function more(id,field,total,render,label,step=6){
  const div=$(id);
  div.innerHTML=state[field]<total?'<button class="btn ghost">'+label+icon('plus')+'</button>':'';
  if(div.firstChild)div.firstChild.onclick=()=>{state[field]+=step;render()};
}
function storyGrid(){
  const list=stories.filter(s=>state.category==='すべて'||s.category===state.category);
  $('#stories').innerHTML=list.slice(0,state.stories).map((s,i)=>'<a class="tile" href="'+(standalone?'#story/'+s.slug:storyPath(s.slug))+'"><span class="art"><img '+(i>=3?'loading="lazy"':'')+' src="'+img(s.image)+'" alt=""><span class="tag">'+s.category+'</span>'+(s.videos?'<span class="play" aria-label="関連動画あり">'+icon('play')+'</span>':'')+'</span><span class="title">'+esc(s.title)+'</span><span class="meta">'+icon('pin')+s.area+'</span></a>').join('');
  more('#storyMore','stories',list.length,storyGrid,'もっと記事を読む');
}
const cats=['すべて','人・仕事','食・お店','おでかけ','祭り・文化','暮らし'];
filters('#categories',Object.fromEntries(cats.map(k=>[k,k])),'category',()=>{state.stories=6;storyGrid()});
storyGrid();
const byDate=(a,b)=>b.date.localeCompare(a.date);
const regional=k=>k==='tskVideo'||k==='bssVideo';
function localReports(){
  const saved=briefs.filter(x=>x.clip||x.id).map(x=>({id:x.clip||x.id,key:x.clip?'tskVideo':'bssVideo',date:x.date,source:x.source,title:x.title,url:'https://www.youtube.com/watch?v='+(x.clip||x.id)}));
  return unique([...saved,...readFeed('tskVideo'),...readFeed('bssVideo')],'id').sort(byDate);
}
const tidyTitle=t=>t.normalize('NFKC').replace(/[\s…、。！：・「」【】]/g,'');
function newsItems(key='all'){
  const stream=['town','notice','tourism','note','train','school','magazine','instagram','show','townVideo','tsk','web','welfare','voices'].flatMap(readFeed);
  const live=unique([...stream,...localReports(),...pressLinks].sort(byDate).reverse(),'url').reverse();
  const mapped=new Map(live.map(x=>[x.url,x]));
  const featured=[];
  for(const b of briefs){
    const match=mapped.get(b.url);
    if(match&&match.date>b.date)continue;
    if(b.end&&b.end<today())continue;
    const merged={...match,...b,original:match?.title};
    featured.push(merged);
    mapped.delete(b.url);
    if(b.clip)mapped.delete('https://www.youtube.com/watch?v='+b.clip);
  }
  const content=[...featured,...mapped.values()].sort(byDate);
  const indexed=new Map(),outlets=[];
  for(const item of content){
    const x={...item};
    const group=x.key==='school'?'school':x.key==='tsk'||x.key==='tskVideo'?'tsk':'';
    const sig=group+'|'+x.date+'|'+tidyTitle(x.title);
    if(group&&indexed.has(sig)){
      const prev=indexed.get(sig);
      if(x.id&&!prev.id)prev.clip=x.id;
      if(prev.id&&!x.id){const savedId=prev.id;Object.assign(prev,x,{clip:savedId,id:undefined})}
      continue;
    }
    if(group)indexed.set(sig,x);
    outlets.push(x);
  }
  if(key==='all')return outlets;
  if(key==='briefs')return outlets.filter(x=>x.summary);
  if(key==='press')return outlets.filter(x=>x.key==='press'||x.key==='web'||x.key==='tsk'||regional(x.key));
  if(key==='social')return outlets.filter(x=>x.id||x.clip||x.key==='instagram'||x.key==='note'||x.key==='voices'||x.social?.length);
  if(key==='notice')return outlets.filter(x=>x.key==='notice'||readFeed('notice').some(i=>i.url===x.url));
  if(key==='town')return outlets.filter(x=>x.key==='town'||readFeed('town').some(i=>i.url===x.url));
  return outlets.filter(x=>x.key===key);
}
function entry(x){
  return out(x.url,'<time datetime="'+esc(x.date)+'">'+esc(x.date.replaceAll('-','.'))+'</time><span class="source">'+esc(x.source)+'</span><strong>'+esc(x.title)+'</strong>','entry')
}
const timeTag=d=>'<time datetime="'+esc(d)+'">'+esc(d.replaceAll('-','.'))+'</time>';
const clipBtn=(id,title,label='動画を観る')=>'<button data-video="'+esc(id)+'" aria-label="'+esc(title+'の動画を観る')+'">'+icon('youtube')+label+'</button>';
function newsLinks(x){
  let actions=[];
  if(x.clip||x.id)actions.push(clipBtn(x.clip||x.id,x.title,'YouTube'));
  if(x.story)actions.push('<button data-story="'+x.story+'">関連特集を読む'+icon('next')+'</button>');
  if(x.slug==='forest')actions.push('<button data-event>開催情報'+icon('next')+'</button>');
  if(x.ig)actions.push(out(insta(x.ig),icon('instagram')+'日程変更の確認'));
  for(const [i,url] of (x.social||[]).entries())actions.push(out(url,icon('instagram')+'記事で紹介された投稿'+(i+1)));
  return actions.length?'<div class="newsLinks">'+actions.join('')+'</div>':'';
}
function digest(){
  const bySlug=slug=>briefs.find(b=>b.slug===slug);
  const x=bySlug('rail');
  const cover='<article class="lead"><button class="reportPhoto" data-video="'+x.id+'" aria-label="宇都井の特集映像を観る"><img src="'+img('lights')+'" alt="青い光に染まる旧宇都井駅"><span class="tag">動画特集</span><span class="film">'+icon('play')+'</span><small>写真　江の川鐵道</small></button><div class="by">'+timeTag(x.date)+'<span>'+x.source+'</span></div><h3><button data-video="'+x.id+'">'+esc(x.title)+'</button></h3><p>'+esc(x.summary)+'</p>'+newsLinks(x)+'</article>';
  const side=['soba','line','forest'].map(bySlug).map(b=>'<article><div class="by"><b>'+esc(b.topic)+'</b>'+timeTag(b.date)+'<span>'+esc(b.source)+'</span></div><h3>'+out(b.url,esc(b.title)+icon('next'))+'</h3><p>'+esc(b.summary)+'</p>'+newsLinks(b)+'</article>').join('');
  const stories='<div class="editionPanel">'+cover+'<div class="briefs">'+side+'</div></div>';
  const archive=today()>'2026-12-20';
  $('#digest').innerHTML=archive?'<details><summary>'+edition.replaceAll('-','.')+' 版のニュースを読む</summary>'+stories+'</details>':stories;
}
function newsRow(x){
  const social=x.id||x.clip?'YouTube':(x.key==='note'||x.key==='voices')?'note':x.key==='instagram'?'Instagram':'';
  const label=social||x.topic||sourceNames[x.key]||'報道';
  const title=x.id?'<button data-video="'+esc(x.id)+'">'+esc(x.title)+icon('play')+'</button>':out(x.url,esc(x.title)+icon('next'));
  const desc=x.summary||x.excerpt;
  const blurb=desc?'<p>'+(x.summary?'':'<small>冒頭より</small>')+esc(desc)+'</p>':'';
  const source=x.key==='instagram'?x.source.replace('Instagram · ',''):x.key==='voices'?x.source.replace('note · ',''):x.source;
  const via=x.key==='web'?'<small>Google ニュース経由</small>':x.key==='voices'?'<small>個人の投稿</small>':'';
  return '<article class="wire"><div class="origin">'+timeTag(x.date)+'<span>'+esc(label)+'</span>'+out(x.url,esc(source)+' ↗')+via+'</div><div><h4>'+title+'</h4>'+blurb+newsLinks(x)+'</div></article>';
}
function newsList(){
  const days=Number($('#period').value);
  const start=days?new Date(Date.parse(today())-86400000*(days-1)).toISOString().slice(0,10):'';
  const all=newsItems(state.source).filter(x=>!start||(x.date.length===7?x.date>=start.slice(0,7):x.date>=start));
  $('#resultCount').textContent=sourceNames[state.source]+'　'+all.length+'件';
  $('#updates').innerHTML=all.slice(0,state.news).map(newsRow).join('')||(days?'<p class="noNews">この期間には新着がありません。<button id="clearPeriod">全期間で見る</button></p>':'<p>現在、表示できる記事がありません。</p>');
  if($('#clearPeriod'))$('#clearPeriod').onclick=()=>{$('#period').value='0';state.news=6;newsList();$('#period').focus()};
  more('#newsMore','news',all.length,newsList,'新着をもっと見る');
}
$('#period').onchange=()=>{state.news=6;newsList()};
filters('#sources',sourceNames,'source',()=>{
  state.news=6;newsList();
  const anchor=state.source==='social'?'#social':state.source==='all'?'#updates-top':'#feed/'+state.source;
  history.replaceState(null,'',anchor);
});
function filterRoute(){
  const hash=location.hash;
  const key=hash==='#social'?'social':hash==='#updates-top'?'all':hash.startsWith('#feed/')?hash.slice(6):'';
  if(!Object.hasOwn(sourceNames,key))return;
  const selected=$('#sources [data-value="'+key+'"]');
  if(state.source!==key)selected.click();
  if($('#period').value!=='0'){$('#period').value='0';state.news=6;newsList()}
  if(hash.startsWith('#feed/'))$('#updates-top').scrollIntoView();
}
// A filter button may already have placed the target hash in the URL.
$('.jumps').addEventListener('click',evt=>{
  const link=evt.target.closest('a');
  if(link&&link.hash===location.hash)filterRoute();
});
digest();
const videoMap=()=>unique([...linkedVideos,...window.ohnanData.show.items,...window.ohnanData.townVideo.items,...readFeed('show'),...readFeed('townVideo'),...localReports(),...archives,guestsVideo],'id');
const videoFor=id=>videoMap().find(v=>v.id===id);
function picture(v){
  const local=v.image||localVideos[v.id];
  return local?img(local):'https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';
}
document.addEventListener('error',e=>{
  const el=e.target;
  if(el.tagName==='IMG'&&el.src.includes('i.ytimg.com')){el.src='./img/logo.svg';el.style.objectFit='contain';}
},true);
function videos(){
  const list=state.channel==='press'?localReports():state.channel==='archive'?archives:state.channel==='partner'?[guestsVideo]:readFeed(state.channel);
  $('#videos').innerHTML=list.slice(0,state.videos).map(v=>'<button class="tile" data-video="'+esc(v.id)+'"><span class="art"><img loading="lazy" alt="" src="'+esc(picture(v))+'"><span class="play">'+icon('play')+'</span></span><span class="title">'+esc(v.title)+'</span><span class="meta">'+esc(v.source)+(v.date?'　'+v.date.replaceAll('-','.'):'')+'</span></button>').join('');
  more('#videoMore','videos',list.length,videos,'もっと動画を観る');
}
filters('#channels',channelNames,'channel',()=>{state.videos=6;videos()});
function eventList(){
  const ongoing=today()<='2027-02-28';
  $('#spotlight').innerHTML=ongoing?'<div><div class="kind">香木の森公園・いわみ温泉 霧の湯</div><h3>イルミで飾ろう！</h3><p>2026年12月13日（日）〜2027年2月末　17:00〜21:00</p></div><button class="btn primary" data-event>開催情報を見る</button>':'';
  const other=readFeed('tourism').filter(x=>x.event&&!x.url.endsWith('/2335'));
  $('#eventNews').innerHTML=[...other,...readFeed('notice')].slice(0,4).map(entry).join('');
}
function profiles(){
  const extra=readFeed('tourism').flatMap(i=>(i.handles||[]).map(handle=>[handle,'紹介記事　'+i.title.replace(/^[0-9/・～\s]+/,'')]));
  const all=unique([...accounts,...extra].map(([handle,label])=>({handle,label:accounts.find(a=>a[0]===handle)?.[1]||label})),'handle');
  $('#accounts').innerHTML=all.map(a=>out(insta(a.handle),icon('instagram')+'<span><strong>'+esc(a.label)+'</strong><small>@'+esc(a.handle)+'</small></span>','handle')).join('');
  const fromArticles=[...newsItems(),...videoMap()].flatMap(x=>(x.social||[]).map(url=>({...x,url,source:'Instagram · '+x.source})));
  const posts=unique([...readFeed('instagram'),...fromArticles],'url');
  $('#posts').innerHTML=posts.length?'<h3>Instagramの投稿と関連記事</h3>'+posts.slice(0,8).map(entry).join(''):'';
}
function renderFeeds(){
  newsList();eventList();videos();profiles();
  const dates=Object.values(feeds).filter(Boolean).map(v=>v.checked).sort();
  if(dates.length)$('#stamp').textContent=(window.ohnanStandalone?'保存版　':'最終取得　')+new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(dates.at(-1)));
}
const WEEK_MS=7*24*60*60*1000;
const feedDue=()=>Math.max(0,...Object.values(feeds).map(v=>Date.parse(v?.checked)||0))+WEEK_MS;
let busy=false,timer,due=feedDue();
function scheduleCheck(){
  clearTimeout(timer);
  if(window.ohnanStandalone||document.hidden||busy||!location.protocol.startsWith('http'))return;
  const wait=due-Date.now();
  if(wait>0)timer=setTimeout(scheduleCheck,Math.min(wait,WEEK_MS));
  else refresh();
}
async function refresh(){
  busy=true;
  try{
    const r=await fetch('./api/feed',{signal:AbortSignal.timeout(20000)});
    if(!r.ok)throw Error();
    const next=await r.json();
    for(const [k,v] of Object.entries(next))if(v?.items?.length||((['tsk','web','voices','instagram'].includes(k)||regional(k))&&Array.isArray(v?.items)))feeds[k]=v;
    renderFeeds();
    if(Object.values(next).some(v=>!v))$('#stamp').textContent+='（一部は保存分）';
  }catch{$('#stamp').textContent=$('#stamp').textContent.split('（')[0]+'（保存分を表示）'}
  finally{
    busy=false;
    const next=feedDue();
    due=next>Date.now()?next:Date.now()+WEEK_MS;
    scheduleCheck();
  }
}
renderFeeds();scheduleCheck();
document.addEventListener('visibilitychange',scheduleCheck);
const modal=$('#modal'),pane=$('#pane');
function display(html){
  pane.innerHTML='<div class="details">'+html+'</div>';
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('.close').focus({preventScroll:true});
}
function dismiss(){
  if(modal.open)modal.close();
  if(/^#(story|video|event)\//.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
}
modal.addEventListener('close',()=>{if(!modal.open)pane.replaceChildren()});
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
modal.querySelector('.close').onclick=dismiss;
modal.onclick=e=>{if(e.target===modal)dismiss()};
function relate(s){return '<button class="related" data-story="'+s.slug+'"><img src="'+img(s.image)+'" alt="">'+esc(s.title)+'</button>'}
function videoLink(v){return '<button class="related" data-video="'+esc(v.id)+'">'+icon('play')+'<span>'+esc(v.title)+'<br><small class="meta">'+esc(v.source)+'</small></span></button>'}
function share(){if(location.protocol==='file:'||window.ohnanStandalone)return '';return '<button class="btn ghost" data-copy>'+icon('link')+'リンクをコピー</button><span role="status" class="copied"></span>'}
function article(s){
  const related=(s.videos||[]).map(videoFor).filter(Boolean);
  display('<div class="kind">'+s.category+'　／　'+s.area+'</div><h2 id="modalTitle">'+s.title+'</h2><img class="photo" src="'+img(s.image)+'" alt="'+esc(s.area+'・'+s.category)+'"><div class="meta">画像　'+esc(s.credit||'Ohnanオールナイト')+'</div>'+s.text.map(x=>'<p>'+esc(x)+'</p>').join('')+(related.length?'<h3>関連動画を観る</h3>'+related.map(videoLink).join(''):'')+'<h3>取材先・参考リンク</h3>'+s.links.map(([name,url])=>out(url,icon('link')+esc(name),'related')).join('')+'<h3>次に読む</h3>'+relate(storyFor(s.next))+'<div class="action row">'+share()+'</div>');
}
function movie(v){
  if(!/^[\w-]{11}$/.test(v.id))return;
  const related=stories.filter(s=>s.videos?.includes(v.id));
  const brief=briefs.find(b=>b.clip===v.id||b.id===v.id);
  const context=brief?'<p>'+esc(brief.summary)+'</p>'+(brief.clip?out(brief.url,icon('link')+'ニュース記事を読む','related'):''):'';
  const same=videoMap().filter(x=>x.key===v.key&&x.id!==v.id).slice(0,2);
  display('<div class="kind">'+esc(v.source)+(v.date?'　／　'+v.date.replaceAll('-','.'):'')+'</div><h2 id="modalTitle">'+esc(v.title)+'</h2>'+(window.ohnanStandalone||location.protocol==='file:'?out('https://www.youtube.com/watch?v='+v.id,'<img class="photo" alt="YouTubeで再生" src="'+esc(picture(v))+'">'):'<iframe title="'+esc(v.title)+'" src="https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&amp;playsinline=1&amp;rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>')+'<div class="action row">'+out('https://www.youtube.com/watch?v='+v.id,icon('youtube')+'YouTubeで観る','btn primary')+share()+'</div>'+context+(related.length?'<h3>町の話を読む</h3>'+related.map(relate).join(''):'')+(same.length?'<h3>同じチャンネルから</h3>'+same.map(videoLink).join(''):''));
}
function eventInfo(){
  display('<div class="kind">イベント　／　矢上</div><h2 id="modalTitle">イルミで飾ろう！</h2><p>2026年12月13日（日）から2027年2月末まで、香木の森公園といわみ温泉 霧の湯の２カ所で、17時から21時まで点灯予定です。</p><p>天候によって予定が変わることがあります。お出かけ前には「やまんばの里 矢上」の最新のお知らせを確認してください。</p>'+out(tour+'2335','邑南町観光協会の開催案内','related')+out(insta('yamanbanosato'),icon('instagram')+'やまんばの里 矢上','related')+out(insta('kouboku_park'),icon('instagram')+'香木の森・霧の湯','related')+'<h3>会場の近くで</h3>'+relate(storyFor('kouboku'))+'<div class="action row">'+share()+'</div>');
}
function openItem(type,id,write=true){
  if(type==='story'&&storyFor(id)){
    if(write&&!standalone){location.assign(storyPath(id));return true}
    article(storyFor(id));
    window.gtag?.('event','story_open',{content_id:id});
  }
  else if(type==='video'&&videoFor(id)){
    movie(videoFor(id));
    window.gtag?.('event','video_open',{video_id:id});
  }
  else if(type==='event'&&id==='illumination')eventInfo();
  else return false;
  if(write){const newHash='#'+type+'/'+id;if(location.hash!==newHash)history.pushState(null,'',newHash)}
  return true;
}
function route(){
  filterRoute();
  const [type,id]=location.hash.slice(1).split('/');
  if(!openItem(type,id,false)&&modal.open)dismiss()
}
window.addEventListener('hashchange',route);route();
const norm=s=>s.normalize('NFKC').toLocaleLowerCase('ja');
function searchResults(){
  const q=$('#query').value.trim();
  const terms=norm(q).split(/\s+/).filter(Boolean);
  const found=$('#found');
  if(!q){found.innerHTML='';return}
  const match=s=>terms.every(t=>norm(s).includes(t));
  const results=[];
  function result(meta,title,action,value){
    const text='<small>'+esc(meta)+'</small><strong>'+esc(title)+'</strong>';
    if(action==='guide'){results.push('<a class="result" href="/blog/'+esc(value)+'/">'+text+'</a>');return}
    results.push(action==='link'?out(value,text,'result'):'<button class="result" data-'+action+'="'+esc(value)+'">'+text+'</button>');
  }
  for(const g of window.ohnanGuides||[])if(match([g.category,g.title,g.text].join(' ')))result('ガイド　'+g.category,g.title,'guide',g.slug);
  for(const s of stories)if(match([s.category,s.area,s.title,...s.text].join(' ')))result('記事　'+s.category+' / '+s.area,s.title,'story',s.slug);
  if(today()<='2027-02-28'&&match('イルミで飾ろう！ 香木の森公園 いわみ温泉 霧の湯 矢上'))result('イベント','イルミで飾ろう！','event','illumination');
  for(const v of videoMap())if(match(v.source+' '+v.title+' '+(v.date||'')))result('動画　'+v.source,v.title,'video',v.id);
  for(const n of newsItems())if(match([n.source,n.title,n.original,n.date,n.topic,n.summary,n.excerpt].join(' '))){
    if(n.id){const v=videoFor(n.id);if(v&&!match(v.source+' '+v.title+' '+(v.date||'')))result(n.source+'　'+n.date,n.title,'video',n.id)}
    else result(n.source+'　'+n.date,n.title,'link',n.url);
  }
  for(const item of document.querySelectorAll('#accounts a'))if(match('Instagram '+item.textContent))result('Instagram',item.textContent,'link',item.href);
  found.innerHTML='<div class="meta" role="status">'+(results.length?results.length+'件の検索結果':'該当する情報がありません。別の地名やキーワードをお試しください。')+'</div>'+results.join('');
}
function openSearch(){
  display('<h2 id="modalTitle">邑南町を検索</h2><input type="text" inputmode="search" id="query" aria-label="キーワード" placeholder="場所、人の名前、気になる話題" autocomplete="off"><div id="keys" class="filters">'+['矢上','やまんば','神楽','日和','トロッコ','石見ポーク'].map(s=>'<button data-key="'+s+'">'+s+'</button>').join('')+'</div><div id="found"></div>');
  $('#query').oninput=searchResults;$('#query').focus();
}
$('#credits').onclick=()=>display('<div class="kind">OHNAN ALLNIGHT</div><h2 id="modalTitle">掲載情報・出典について</h2><p>このサイトは小泉篤と武田正文の番組から生まれた独立系の地域メディアです。特集は編集記事です。町の公式発表やイベントの最新情報は各記事のリンク先をご確認ください。</p><p>オンライン版では、前回の取得から７日後に、新着・SNS・動画の更新をまとめて確認します。閲覧がない場合は、次にページが開かれたときに確認します。ニュースの要約は2026年12月12日に各発信元で確認しました。新着欄は公式サイトの更新や動画、noteの投稿を発信日順に並べています。「冒頭より」は配信元の抜粋です。TSKの記事とTSK・BSSの動画は、見出しや説明文に町名や地域の固有名詞が含まれるものを抽出しています。地域紙などの見出しはGoogle ニュースの検索結果から選別し、配信元を表示します。「みんなのnote」は #邑南町 の投稿のうち、地域に関わる見出しを抽出したものです。内容は投稿者の見解です。動画特集の写真は江の川鐵道のサイトから掲載しました。取得に失敗した場合は保存分を表示します。InstagramとXは公式アカウントへのリンクです。記事で紹介された投稿は元の記事の日付で案内します。</p><p>冒頭の夕景は邑南町をイメージしたAI生成のカバー画像です。２枚目の於保知盆地と３枚目の赤馬滝は邑南町観光協会の写真です。記事の写真の出典はそれぞれの本文に記載しています。動画のサムネイルは各チャンネルに帰属します。</p><p>動画を開くとYouTubeの埋め込みプレーヤーを読み込みます。町の話題やゲストのご提案は、番組のYouTubeコメントへどうぞ。個人情報は書き込まないでください。</p>'+out('https://www.youtube.com/@ohnan9451','番組のYouTube','related')+out('https://www.town.ohnan.lg.jp/','邑南町公式サイト','related')+out('https://ohnan-kanko.com/','邑南町観光協会','related')+'<h3>情報源ごとの取得日時</h3>'+Object.values(feeds).filter(Boolean).map(v=>'<div class="meta">'+esc(v.source||v.items[0]?.source)+'　'+new Date(v.checked).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+'</div>').join(''));
document.addEventListener('click',async e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.hasAttribute('data-story'))openItem('story',el.dataset.story);
  if(el.hasAttribute('data-video'))openItem('video',el.dataset.video);
  if(el.hasAttribute('data-event'))openItem('event','illumination');
  if(el.hasAttribute('data-search'))openSearch();
  if(el.hasAttribute('data-key')){$('#query').value=el.dataset.key;searchResults()}
  if(el.hasAttribute('data-copy')){
    const label=el.nextElementSibling;
    const slug=location.hash.startsWith('#story/')&&location.hash.slice(7);
    const url=slug&&storyFor(slug)?new URL(storyPath(slug),location.origin).href:location.href;
    try{await navigator.clipboard.writeText(url);label.textContent='コピーしました'}
    catch{label.textContent=url}
  }
});

