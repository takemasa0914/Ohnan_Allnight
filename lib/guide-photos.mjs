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

// Read JPEG frame dimensions to reserve the space before the image arrives.
function jpeg(data){
  if(data.length<=1000||data.length>=4000000||data.readUInt16BE(0)!==0xffd8||data.readUInt16BE(data.length-2)!==0xffd9)return null;
  for(let i=2;i+9<data.length&&data[i]===255;){
    const type=data[i+1],length=data.readUInt16BE(i+2);
    if(length<2||i+2+length>data.length||type===0xda)break;
    if([0xc0,0xc1,0xc2].includes(type)){
      const width=data.readUInt16BE(i+7),height=data.readUInt16BE(i+5);
      return width&&height?{width,height}:null;
    }
    i+=length+2;
  }
  return null;
}

// Build only. A missing photo must never break a page or leave a broken image.
export async function loadPhotos(){
  const ready=new Map();
  await mkdir('public/blog/photos',{recursive:true});
  const queue=Object.entries(photos);
  async function worker(){
    while(queue.length){
      const [id,p]=queue.shift();
      const target='public'+p.src;
      const cached=await readFile(target).then(jpeg,()=>null);
      if(cached){ready.set(id,cached);continue}
      if(!process.env.VERCEL && !process.env.OHNAN_PHOTOS)continue;
      for(let attempt=0;attempt<2;attempt++){
        try{
          const r=await fetch(p.url,{headers:{'User-Agent':'OhnanAllnight/1.0 (https://ohnan-allnight.com/)'},signal:AbortSignal.timeout(10000)});
          if(!r.ok||!r.headers.get('content-type')?.startsWith('image/jpeg')){
            if(r.status>=400&&r.status<500){console.warn('Using photo source link for',id,r.status);break}
            throw Error('HTTP '+r.status);
          }
          const bytes=Buffer.from(await r.arrayBuffer());
          const size=jpeg(bytes);
          if(!size)throw Error('Invalid image');
          await writeFile(target,bytes);
          ready.set(id,size);
          break;
        }catch(e){
          if(attempt)console.warn('Using photo source link for',id,e.message);
          else await new Promise(resolve=>setTimeout(resolve,1250));
        }
      }
    }
  }
  await Promise.all([worker(),worker()]);
  console.log('Guide photos:',ready.size,'of',Object.keys(photos).length);
  return ready;
}
