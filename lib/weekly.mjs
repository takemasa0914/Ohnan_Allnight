import {readFile} from 'node:fs/promises';

export const WEEK_MS=7*24*60*60*1000;
export function nextCheck(data){
  const last=Math.max(0,...Object.values(data).map(x=>Date.parse(x?.checked)||0));
  return last+WEEK_MS;
}
export async function savedFeeds(){
  try{
    const file=await readFile(new URL('../public/snapshot.js',import.meta.url),'utf8');
    return JSON.parse(file.split(' = ')[1].trim().replace(/;$/,''));
  }catch{return {}}
}

// A cold instance can reuse the edition packaged with the site. Concurrent
// requests handled by a warm instance share one in-flight weekly check.
export function weeklyReader(load,fetchFeeds,now=Date.now){
  let saved,pending;
  return async function getFeeds(){
    if(pending)return pending;
    pending=(async()=>{
      saved??=await load();
      if(nextCheck(saved)>now())return saved;
      const next=await fetchFeeds();
      if(Object.values(next).some(Boolean))saved=next;
      return next;
    })();
    try{return await pending}finally{pending=undefined}
  };
}