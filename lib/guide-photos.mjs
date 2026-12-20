import {mkdir,writeFile,readFile} from 'node:fs/promises';

// Sources verified 2026-12-20. Unedited 1280px renditions, with the licence
// and the file's author rendered next to each image by guide-pages.mjs.
const catalog={
  valley:['c/c1','Dangyokei.jpg','Jack serow','3.0','断魚渓の岩肌と渓流','2012年10月'],
  river:['e/e1','Gonokawa_River_from_bridge_of_Sanko_Line_between_Ikawashi_Station_and_Kuchiba_Station.jpg','そらみみ','4.0','三江線の伊賀和志駅と口羽駅の間から見た江の川','2018年3月'],
  bus:['4/4c','Onan_Town_Yagami_Line.jpg','Psjk2106','4.0','口羽駅前に停まる邑南町営バス矢上線の車両','2017年9月'],
  hall:['7/75','Onan_town_hall.JPG','アラツク','4.0','邑南町役場の外観','2015年4月'],
  uzui:['f/f6','Uzui_Station_20170914.jpg','切干大根','4.0','下から見上げた三江線の宇都井駅','2017年9月'],
  highland:['7/7f','夏の瑞穂ハイランド_-_panoramio.jpg','菅野崇','3.0','夏の瑞穂ハイランド','2012年8月'],
  lights:['9/9a','ライトアップされる宇都井駅.jpg','Misei sen','4.0','ライトアップされた宇都井駅','2018年3月'],
  bridge:['c/c7','Gonokawa_River_and_Tandobashi_Bridge_from_train_at_Gobira_Station.jpg','そらみみ','4.0','旧江平駅から見た江の川と丹渡橋','2018年3月']
};

export const photos=Object.fromEntries(Object.entries(catalog).map(([id,[path,name,by,license,caption,date]])=>{
  const file=encodeURIComponent(name);
  return [id,{by,license,caption,date,src:'/blog/photos/'+id+'.jpg',
    source:'https://commons.wikimedia.org/wiki/File:'+file,
    url:'https://thumb.wikimedia.org/wikipedia/commons/thumb/'+path+'/'+file+'/1280px-'+file}];
}));

function jpeg(data){
  return data.length>1000 && data.length<4000000 && data[0]===255 && data[1]===216 &&
    data.at(-2)===255 && data.at(-1)===217;
}

// Build only. A missing photo must never break a page or leave a broken image.
export async function loadPhotos(){
  const ready=new Set();
  await mkdir('public/blog/photos',{recursive:true});
  const queue=Object.entries(photos);
  async function worker(){
    while(queue.length){
      const [id,p]=queue.shift();
      const target='public'+p.src;
      if(await readFile(target).then(jpeg,()=>false)){ready.add(id);continue}
      if(!process.env.VERCEL && !process.env.OHNAN_PHOTOS)continue;
      try{
        const r=await fetch(p.url,{headers:{'User-Agent':'OhnanAllnight/1.0 (https://ohnan-allnight.com/)'},signal:AbortSignal.timeout(5000)});
        if(!r.ok||!r.headers.get('content-type')?.startsWith('image/jpeg'))throw Error('HTTP '+r.status);
        const bytes=Buffer.from(await r.arrayBuffer());
        if(!jpeg(bytes))throw Error('Invalid image');
        await writeFile(target,bytes);
        ready.add(id);
      }catch(e){console.warn('Using photo source link for',id,e.message)}
    }
  }
  await Promise.all([worker(),worker()]);
  console.log('Guide photos:',ready.size,'of',Object.keys(photos).length);
  return ready;
}
