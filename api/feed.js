import {collect} from '../lib/sources.mjs';
import {weeklyReader,savedFeeds,nextCheck,WEEK_MS} from '../lib/weekly.mjs';
const weekly=weeklyReader(savedFeeds,()=>collect({withInstagram:true}));
export default async function handler(req,res){
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).end()}
  const data=await weekly();
  if(!Object.values(data).some(Boolean))return res.status(503).json({unavailable:true});
  const ttl=Math.max(0,Math.min(WEEK_MS/1000,Math.ceil((nextCheck(data)-Date.now())/1000)));
  res.setHeader('Cache-Control','public, max-age='+ttl);
  res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage='+ttl);
  res.status(200).json(data);
}
