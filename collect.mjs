import fs from 'node:fs/promises';
const config=JSON.parse(await fs.readFile('config.json','utf8'));
const old=JSON.parse(await fs.readFile('data/items.json','utf8'));
const decode=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const extract=(s,k)=>decode((s.match(new RegExp(`<${k}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${k}>`,'i'))||[])[1]||'').trim();
const clean=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const items=[...old.items];let failures=0;
for(const feed of config.feeds){try{
 const res=await fetch(feed.url,{headers:{'User-Agent':'SRAHorizonMonitor/1.0 (RSS reader)'} ,signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('HTTP '+res.status);
 const xml=await res.text();const chunks=[...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map(m=>m[1]);
 for(const x of chunks){const title=clean(extract(x,'title'));const link=extract(x,'link');const pubDate=extract(x,'pubDate');if(!title||!/^https?:\/\//.test(link))continue;
 const hay=title+' '+clean(extract(x,'description'));const matches=config.topics.filter(t=>{const needles=({ 'Sugar Tax / Sugar-sweetened beverages':['설탕세','당류','sugar tax','ssb'], 'Sweeteners (low- and no-calorie)':['감미료','sweetener','아스파탐','수크랄로스'], 'Flavourings':['향료','flavour','flavor'], 'Caramel':['카라멜','caramel'], 'Caffeine':['카페인','caffeine'], 'Phosphoric Acid':['인산','phosphoric'], 'HFCS':['액상과당','hfcs','고과당'], 'Colors':['착색료','색소','color additive'], 'Emulsifiers':['유화제','emulsifier'], 'Preservatives':['보존료','preservative'], 'PFAS':['pfas','과불화'], 'Microplastics':['미세플라스틱','microplastic'], 'BPA':['비스페놀','bpa'], 'rPET':['rpet','재생페트','재활용 페트'], 'Pesticide Residues':['잔류농약','pesticide residue'], 'Phthalates':['프탈레이트','phthalate'], 'Ultra-processed foods (UPFs)':['초가공','ultra-processed','upf'], 'Front of Pack Labeling (FOPL)':['전면표시','fopl','front of pack']})[t]||[t.toLowerCase()];return needles.some(w=>hay.toLowerCase().includes(w.toLowerCase()))});
 if(!matches.length)continue;const id=link;if(items.some(i=>i.id===id))continue;
 items.unshift({id,title,link,source:feed.name,date:Number.isFinite(Date.parse(pubDate))?new Date(pubDate).toISOString():null,topics:matches,summary:clean(extract(x,'description')).slice(0,350),reviewStatus:'미검토'});
 }
 console.log(feed.name,chunks.length);
}catch(e){failures++;console.warn('Feed failed:',feed.name,e.message)}}
items.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
await fs.writeFile('data/items.json',JSON.stringify({updatedAt:new Date().toISOString(),feedFailures:failures,items:items.slice(0,600)},null,2));
console.log('Saved',items.length,'items');
