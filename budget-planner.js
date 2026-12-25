/* Budget planner: exhaustive optional-service combinations, with a fixed event baseline.
   Priority is ranked ahead of coverage count and budget spend. No option exceeds the budget. */
function planBudget({rates,enabled,pre,budget,first='balanced',second='none'}){
 const groups=['wedding','reception'].filter(g=>enabled[g]), preCosts=(pre.prePhoto||0)*rates.prePhoto+(pre.preFilm||0)*rates.preFilm;
 const minimum=groups.length*(rates.traditional+rates.traditionalVideo)+preCosts;
 if(!groups.length&&!preCosts)return {empty:true,minimum,picks:[]};
 if(minimum>budget)return {minimum,picks:[]};
 const base={wedding:{},reception:{},shared:{},pre:{...pre}};
 for(const g of groups)base[g]={traditional:1,traditionalVideo:1};
 const order={candid:['candid'],cinematic:['cinematic'],album:['album'],extras:['drone','live','led'],traditional:['traditional','traditionalVideo'],balanced:['candid','cinematic'],none:[]};
 const keys=['candid','cinematic','album','drone','live','led',...(first==='traditional'||second==='traditional'?['traditional','traditionalVideo']:[])];
 const items=groups.flatMap(g=>keys.filter(k=>!(g==='wedding'&&k==='drone'||g==='reception'&&k==='live')).map(k=>({g,k,cost:rates[k],p1:Number((order[first]||[]).includes(k)),p2:Number((order[second]||[]).includes(k))})));
 const size=1<<items.length;
 let priorityBest=null,coverageBest=null;
 const better=(a,b,fields)=>!b||fields.some((f,i)=>a[f]>b[f]&&fields.slice(0,i).every(k=>a[k]===b[k]));
 for(let mask=0;mask<size;mask++){
  let total=minimum,p1=0,p2=0,count=0,w=0,r=0;
  for(let i=0;i<items.length;i++)if(mask&(1<<i)){const x=items[i];total+=x.cost;p1+=x.p1;p2+=x.p2;count++;if(x.g==='wedding')w++;else r++;}
  if(total>budget)continue;
  const x={mask,total,p1,p2,count,balance:-Math.abs(w-r)};
  if(better(x,priorityBest,['p1','p2','count','balance','total']))priorityBest=x;
  if(better(x,coverageBest,['count','balance','p1','p2','total']))coverageBest=x;
 }
 const picks=[];
 function add(x,title,why){
  if(!x||picks.some(y=>y.mask===x.mask))return;
  const s=JSON.parse(JSON.stringify(base));
  items.forEach((item,i)=>{if(x.mask&(1<<i))s[item.g][item.k]=(s[item.g][item.k]||0)+1});
  picks.push({...x,s,title,why});
 }
 add(priorityBest,'Your priority-first package','Prioritises your chosen coverage while staying within your budget.');
 add(coverageBest,'More services within budget','Maximises the number of optional services and balances coverage across enabled events.');
 add({mask:0,total:minimum},'Practical starting point','Essential event photography and video, plus any selected pre-wedding sessions.');
 return {minimum,picks};
}
if(typeof module!=='undefined')module.exports=planBudget;
