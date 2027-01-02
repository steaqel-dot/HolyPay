'use strict';
// 30 stable gift/currency pairings from Exchange-30 (2 January 2027).
// The source is a randomized matching catalogue, NOT completed transactions.
// We preserve the existing card layout and reveal one distinct pairing each minute.
const intervalMs=60000;
const sourceRates=Object.freeze({RUB:56.0667054003596,KZT:303.3914686701828,UAH:30.392835288222955,BYN:2.0260699362001793,USD:0.6697632604135451});
const currencySigns=Object.freeze({RUB:'₽',KZT:'₸',UAH:'₴',BYN:'Br',USD:'$'});
const sourcePairs=[["vicecream-34485","Vice Cream",9,"easteregg-117880","Easter Egg",9],["libertyfigure-78594","Liberty Figure",18,"KZT"],["bigyear-73220","Big Year",9,"instantramen-317967","Instant Ramen",9],["bigyear-7820","Big Year",9,"RUB"],["vicecream-2278","Vice Cream",9,"instantramen-281440","Instant Ramen",9],["lunarsnake-5067","Lunar Snake",9,"UAH"],["lunarsnake-44190","Lunar Snake",9,"instantramen-139220","Instant Ramen",9],["spyagaric-112","Spy Agaric",188,"UAH"],["chillflame-216209","Chill Flame",9,"icecream-290370","Ice Cream",9],["hexpot-900","Hex Pot",300,"USD"],["bigyear-20695","Big Year",9,"chillflame-50543","Chill Flame",9],["kissedfrog-2272","Kissed Frog",275,"USD"],["chillflame-356677","Chill Flame",9,"easteregg-127130","Easter Egg",9],["cookieheart-87365","Cookie Heart",17,"UAH"],["chillflame-95938","Chill Flame",9,"whipcupcake-67020","Whip Cupcake",9],["berrybox-800","Berry Box",180,"KZT"],["vicecream-138156","Vice Cream",9,"chillflame-69480","Chill Flame",9],["spicedwine-500","Spiced Wine",500,"RUB"],["easteregg-48790","Easter Egg",9,"bigyear-11078","Big Year",9],["easteregg-58636","Easter Egg",9,"BYN"],["tamagadget-93413","Tama Gadget",9,"icecream-268546","Ice Cream",9],["libertyfigure-268607","Liberty Figure",15,"KZT"],["lolpop-394765","Lol Pop",9,"icecream-63548","Ice Cream",9],["chillflame-307555","Chill Flame",9,"USD"],["lunarsnake-185637","Lunar Snake",9,"chillflame-310493","Chill Flame",9],["hexpot-19295","Hex Pot",12,"BYN"],["homemadecake-202","Homemade Cake",202,"berrybox-202","Berry Box",202],["snakebox-140755","Snake Box",9,"BYN"],["bigyear-74423","Big Year",15,"libertyfigure-132282","Liberty Figure",15],["poolfloat-87731","Pool Float",9,"lolpop-165602","Lol Pop",9]];
const fmtAmount=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});
const sourceGift=(slug,name,ton)=>({key:slug,name,sub:'#'+slug.split('-').at(-1),ton});
const exampleDeals=sourcePairs.map((p,i)=>{
 const left=sourceGift(p[0],p[1],p[2]);
 const code=p[3];
 const right=p.length===4?(()=>{
  const amount=Math.round(left.ton*sourceRates[code]*100)/100;
  return {name:fmtAmount(amount)+' '+currencySigns[code],sub:code,money:true,sign:currencySigns[code],ton:amount/sourceRates[code],amount};
 })():sourceGift(p[3],p[4],p[5]);
 return {left,right,ref:'curated-pair-'+i,index:i};
});
const feedKey='fp:exchange30:started';
const feedNow=Date.now();
let feedStarted=feedNow;
try{
 const saved=Number(sessionStorage.getItem(feedKey));
 if(Number.isFinite(saved)&&saved>0&&saved<=feedNow&&feedNow-saved<24*3600*1000)feedStarted=saved;
 else sessionStorage.setItem(feedKey,String(feedNow));
}catch(_){/* In-app browser may block storage; the feed still works. */}
let lastMinute=-1;
const elapsedMinutes=()=>Math.max(0,Math.floor((Date.now()-feedStarted)/intervalMs));
const relativeAge=minutes=>minutes<=0?'сейчас':(minutes===1?'минуту назад':new Intl.RelativeTimeFormat('ru',{numeric:'always'}).format(-minutes,'minute'));
function artFor(item){
 const pool=typeof inventoryArt!=='undefined'?inventoryArt:[];
 const i=pool.findIndex(g=>g.slug===item.key||g.name===item.name);
 if(i>=0)return '<i class="jewel"><i class="art nft c'+i+'"></i></i>';
 let code=0;for(const c of item.key)code=(code*31+c.charCodeAt(0))|0;
 const color=195+Math.abs(code%35);
 return '<i class="jewel" aria-hidden="true" style="background:linear-gradient(145deg,hsl('+color+' 95% 93%),hsl('+color+' 90% 82%));color:hsl('+color+' 78% 48%)">'+
 '<svg width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M3 7h18v4H3zM12 7v14M12 7C3 7 6 1 10 4c1 1 2 3 2 3ZM12 7c9 0 6-6 2-3-1 1-2 3-2 3Z"/></svg></i>';
}
function moneyIcon(item){
 return '<span style="display:inline-flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:14px;background:#edf4ff;color:#176be8;font-weight:750;font-size:20px">'+esc(item.sign)+'</span>';
}
function sideHTML(item,isMoney){
 const icon=isMoney?moneyIcon(item):artFor(item);
 const price=fmtAmount(item.ton);
 return '<div style="min-width:0;overflow-wrap:anywhere">'+icon+
 '<strong>'+esc(item.name)+'</strong><small style="display:block;color:var(--muted)">'+esc(item.sub)+'</small>'+
 '<span style="display:inline-block;margin-top:10px;padding:5px 10px;border-radius:16px;background:#fff;color:var(--accent);font-size:.83rem;font-weight:650">'+(isMoney?'≈ ':'')+esc(price)+' TON</span></div>';
}
function showDealCard(d,age){
 const links=[d.left,d.right].filter(x=>x.key).map(g=>'<a href="https://fragment.com/gift/'+encodeURIComponent(g.key)+'" target="_blank" rel="noopener noreferrer" style="display:inline-flex;margin:8px 12px 0 0;color:var(--accent);font-size:.88rem">'+esc(g.name)+' '+esc(g.sub)+' ↗</a>').join('');
 const difference=(100*Math.abs(d.left.ton-d.right.ton)/Math.min(d.left.ton,d.right.ton)).toLocaleString('ru-RU',{maximumFractionDigits:2});
 const body='<div class="pairBox" style="grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);background:linear-gradient(145deg,var(--light),var(--soft));padding:18px 8px">'+
 sideHTML(d.left,false)+ic('swap',24)+sideHTML(d.right,!!d.right.money)+'</div>'+
 '<div style="margin:15px 2px 5px;font-size:.88rem;color:var(--muted)">В подборке · '+relativeAge(age)+' · Разница цен '+difference+'%</div>'+
 '<div style="margin-bottom:14px">'+links+'</div>'+
 '<p style="font-size:.83rem;margin:10px 2px 15px">Это подобранная пара лотов по ценам на 2 января 2027 года, а не подтверждённый завершённый обмен.</p>'+
 btn('create','Начать сделку','swap')+btn('close','Закрыть','','plain');
 if(typeof modal==='function')modal('Обмен',body,d.ref);
}
function exchangeLine(d,age){
 const l=artFor(d.left),r=d.right.money?moneyIcon(d.right):artFor(d.right);
 return '<button type="button" class="exchangeLine" data-deal="'+d.ref+'">'+
 '<span class="assetSide">'+l+'<span class="assetTitle"><strong>'+esc(d.left.name)+'</strong><small>'+esc(d.left.sub)+'</small></span></span>'+
 '<span class="xMid">↔<small>'+relativeAge(age)+'</small></span>'+
 '<span class="assetSide">'+r+'<span class="assetTitle"><strong>'+esc(d.right.name)+'</strong><small>'+esc(d.right.sub)+'</small></span></span></button>';
}
function renderLiveDeals(){
 const el=document.getElementById('feed');if(!el)return;
 const minute=elapsedMinutes();
 const newest=(2+minute)%exampleDeals.length;
 const selected=Array.from({length:3},(_,age)=>({d:exampleDeals[(newest-age+exampleDeals.length)%exampleDeals.length],age}));
 const title=(typeof state!=='undefined'&&state.me)?'Последние сделки':'С чего начать';
 el.innerHTML=(typeof section==='function'?section(title,''):'<h2>'+title+'</h2>')+
 '<p style="font-size:.79rem;color:var(--muted);margin:3px 0 10px">Подборка вариантов обмена · 30 пар по ценам 02.01.2027</p>'+
 '<div class="recentFeed">'+selected.map(({d,age})=>exchangeLine(d,age)).join('')+'</div>';
 el.querySelectorAll('[data-deal]').forEach(button=>button.addEventListener('click',()=>{
  const item=selected.find(x=>x.d.ref===button.dataset.deal);
  if(item)showDealCard(item.d,item.age);
 }));
 lastMinute=minute;
}
setInterval(()=>{
 // Every minute, advance to the next of the 30 preselected pairs; update age labels.
 const minute=elapsedMinutes();
 if(minute!==lastMinute)renderLiveDeals();
},1000);
