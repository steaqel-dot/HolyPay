const inventoryArt=[{"slug":"astralshard-4869","name":"Astral Shard","model":"Gramite","bg":"Black","symbol":"Cap","live":true},{"slug":"astralshard-780","name":"Astral Shard","model":"Galactite","bg":"Pure Gold","symbol":"Dice","live":false},{"slug":"bunnymuffin-222","name":"Bunny Muffin","model":"Dragon Fruit","bg":"Pine Green","symbol":"Lion Head","live":false},{"slug":"bunnymuffin-30303","name":"Bunny Muffin","model":"Photonegative","bg":"Onyx Black","symbol":"Narcissus","live":false},{"slug":"diamondring-31174","name":"Diamond Ring","model":"Royal Purple","bg":"Black","symbol":"Broken Heart","live":false},{"slug":"diamondring-900","name":"Diamond Ring","model":"Sovereign","bg":"English Violet","symbol":"Maple Leaf","live":true},{"slug":"flyingbroom-3657","name":"Flying Broom","model":"Colorless","bg":"Ivory White","symbol":"Oxen of Fire","live":false},{"slug":"gemsignet-2786","name":"Gem Signet","model":"Fleur de Mer","bg":"Onyx Black","symbol":"Duck Face","live":false},{"slug":"gemsignet-3274","name":"Gem Signet","model":"Nuclear Core","bg":"Grape","symbol":"Cursor","live":false},{"slug":"heartlocket-1569","name":"Heart Locket","model":"Soulkeeper","bg":"Khaki Green","symbol":"Cow Skull","live":false},{"slug":"heartlocket-1785","name":"Heart Locket","model":"Acorn Hunter","bg":"Cyberpunk","symbol":"UFO","live":false},{"slug":"ionicdryer-4443","name":"Ionic Dryer","model":"Satellite","bg":"Roman Silver","symbol":"Pierced Heart","live":false},{"slug":"jellybunny-93014","name":"Jelly Bunny","model":"Dad Joke","bg":"Black","symbol":"Rocket","live":false},{"slug":"lolpop-380686","name":"Lol Pop","model":"Hexed Helix","bg":"Black","symbol":"Flag","live":false},{"slug":"lootbag-11217","name":"Loot Bag","model":"Money Bag","bg":"Onyx Black","symbol":"Heater Shield","live":false},{"slug":"lowrider-16908","name":"Low Rider","model":"Soul Plane","bg":"Lavender","symbol":"Gem","live":false},{"slug":"magicpotion-3709","name":"Magic Potion","model":"Warm Embrace","bg":"Mint Green","symbol":"Coffin","live":false},{"slug":"perfumebottle-2094","name":"Perfume Bottle","model":"Venom Mist","bg":"Grape","symbol":"Amour Scoops","live":false},{"slug":"preciouspeach-13","name":"Precious Peach","model":"Stardust","bg":"Khaki Green","symbol":"Blossom","live":false},{"slug":"swisswatch-14063","name":"Swiss Watch","model":"Blue Daytona","bg":"Black","symbol":"Sumerian Bird","live":false},{"slug":"swisswatch-15913","name":"Swiss Watch","model":"Galactic Year","bg":"Black","symbol":"Scarab","live":false},{"slug":"toybear-16604","name":"Toy Bear","model":"Purple Heart","bg":"Black","symbol":"Balloon","live":false}];
const icons={
tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
atmark:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 8v6a2 2 0 0 0 4 0 8.5 8.5 0 1 0-4 6',
surface:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3ZM3 16L8 11Q9 10 10 11L15 16M12 13L15 10Q16 9 17 10L21 14M15 7H15.01',
pen:'M15.5 5.5 18.5 8.5M4 20l4.5-1 12-12Q22 5.5 20 3.7 18.3 2 16.9 3.5L5 15.5 4 20Z',
play:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8.7 15.1 12 10 15.3Z',
scan:'M3 9V6Q3 3 6 3H9M15 3H18Q21 3 21 6V9M21 15V18Q21 21 18 21H15M9 21H6Q3 21 3 18V15M8 9V15M12 9V15M16 9V15',
trade:'M3 8 7 4M3 8H17C20 8 21 9 21 12M21 16 17 20M21 16H7C4 16 3 15 3 12',
life:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 5 9 9M15 15 19 19M5 19 9 15M15 9 19 5',

vault:'M4 3H20Q22 3 22 5V19Q22 21 20 21H4Q2 21 2 19V5Q2 3 4 3ZM14 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M18 9V15M9.5 10.7v2.6',
profile:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21C4 12 20 12 20 21Z',
save:'M4 16V20H20V16M12 3V15M7 10 12 15 17 10',
copy:'M9 9H21V21H9ZM15 5V3H3V15H5',
lock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0V10M12 14V17',

home:'M3 10 10.7 3.6Q12 2.5 13.3 3.6L21 10V19Q21 21 19 21H15V15Q15 14 14 14H10Q9 14 9 15V21H5Q3 21 3 19Z',
box:'M3 8H21V12H3ZM5 12V21H19V12M12 8V21M12 8C2 9 5 1 8 3Q11 4 12 8C22 9 19 1 16 3Q13 4 12 8Z',
swap:'M3 7H20L16 3M21 17H4L8 21',
user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21C4 12 20 12 20 21Z',
bell:'M5.5 10a6.5 6.5 0 0 1 13 0c0 6 3 5 2 7Q20 18 18 18H6Q4 18 3.5 17C2.5 15 5.5 16 5.5 10ZM10 21Q12 23 14 21',
plus:'M12 5V19M5 12H19',close:'M6 6L18 18M6 18L18 6',
link:'M9 15 15 9M10 6 12 4A5.65 5.65 0 0 1 20 12L18 14M6 10 4 12A5.65 5.65 0 0 0 12 20L14 18',
arrow:'M4 12H20M14 6L20 12 14 18',next:'M9 5 16 12 9 19',prev:'M15 5 8 12 15 19',
shield:'M12 2 21 6C21 14 19 19 12 22 5 19 3 14 3 6ZM8.5 12 11 14.5 16 9.5',
check:'M5 12 10 17 19 7',support:'M3 15V12a9 9 0 1 1 18 0V16Q21 21 13 21M3 12H7V18H5Q3 18 3 16ZM21 12H17V18H20',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7V12L15 14',
oldScan:'M3 8V5Q3 3 5 3H8M16 3H19Q21 3 21 5V8M21 16V19Q21 21 19 21H16M8 21H5Q3 21 3 19V16M7 12H17M12 7V17',
eye:'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11V16M12 8V8.1',

};
const ic=(key,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
const tabIcon=k=>{
 const paths={
  home:'M3 10.4Q3 9 4.1 8.1L10 3.2Q12 1.6 14 3.2L19.9 8.1Q21 9 21 10.4L20.6 18.2Q20.5 21 17.7 21H15V16.6Q15 15 13.4 15H10.6Q9 15 9 16.6V21H6.3Q3.5 21 3.4 18.2Z',
  vault:'M4 6.5 10.3 3Q12 2 13.7 3L20 6.5Q21 7.1 21 8.4V15.6Q21 17 19.8 17.7L13.5 21.2Q12 22 10.5 21.2L4.2 17.7Q3 17 3 15.6V8.4Q3 7.1 4 6.5Z',
  swap:'M2.7 8.15Q3.5 5.1 6.5 3.6 11.5 1 16.1 4L20 7M15.1 7H20.1V2.1M21.3 15.85Q20.5 18.9 17.5 20.4 12.5 23 7.9 20L4 17M8.9 17H3.9V21.9',
  profile:'M16.1 7a4.1 4.1 0 1 1-8.2 0 4.1 4.1 0 1 1 8.2 0M4.2 19.2C4.5 12.4 19.5 12.4 19.8 19.2Q19.9 21 18 21H6Q4.1 21 4.2 19.2Z'
 };
 return '<svg width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/>'+(k==='vault'?'<path class="fold" d="M3.7 7.6 12 12.1 20.3 7.6M12 12V21M8 5.1 16.1 9.6"/>':'')+'</svg>'
};

// Artwork in the original poses' coordinate systems. Ears rotate at the crown.
const studio={
 carry:{w:425,h:640,ear:[306,214],eyes:[[166,285,20,16,28],[255,309,20,16.7,29]],
  front:'M0 0H217L228 141L256 187Q321 196 368 260L425 272V640H0Z',
  back:'M219 0H425V270L373 271Q321 214 255 199L229 139Z'},
 sad:{w:472,h:549,ear:[173,130],eyes:[[186,291,5,16,24],[273,303,6,17,25]],
  front:'M241 0H472V549H0V242L84 228Q112 152 191 119L228 98Z',
  back:'M0 0H239L214 132Q125 169 96 243L0 244Z'},
 ask:{w:450,h:624,ear:[115,189],eyes:[[205,278,-20,16,28],[290,253,-20,15,27]],
  front:'M197 0H450V624H0V296L82 262Q113 195 178 166L190 158Z',
  back:'M0 0H193L186 180Q125 206 100 267L0 286Z'},
 joy:{w:450,h:589,ear:[108,174],
  front:'M205 0H450V589H0V263L71 236Q99 186 160 157L175 143Z',
  back:'M0 0H197L176 165Q109 201 87 254L0 253Z'}
};
function eyesFor(key,r){
 return (r.eyes||[]).map(([x,y,a,rx,ry],i)=>{
   const face=key==='sad'?'#eef0f8':key==='ask'?'#f6f7fc':'#f7f7fd'
   return '<g class="blinkPatch" transform="translate('+x+' '+y+') rotate('+a+')"><ellipse rx="'+(rx+5.2)+'" ry="'+(ry+6)+'" fill="'+face+'"/><g class="pupil"><ellipse rx="'+rx+'" ry="'+ry+'" fill="#0879f9"/></g><path class="closedLid" d="M-14 -1Q0 '+(key==='sad'?7:6)+' 14 -1" fill="none" stroke="#0876ec" stroke-linecap="round" stroke-width="6.3"/></g>'
 }).join('')
}
function avatar(p){
 const r=studio[p],pair='href="#img-'+p+'" xlink:href="#img-'+p+'"'
 return '<svg aria-hidden="true" class="pose pose-'+p+'" viewBox="0 0 '+r.w+' '+r.h+'" preserveAspectRatio="xMidYMax meet"><g class="actor"><g class="ear" style="transform-origin:'+r.ear[0]+'px '+r.ear[1]+'px"><use '+pair+' clip-path="url(#ear-'+p+')"/></g><use '+pair+' clip-path="url(#body-'+p+')"/>'+eyesFor(p,r)+'</g></svg>'
}
function puppet(){
 return '<i aria-hidden="true">'+Object.keys(studio).map(avatar).join('')+'</i>'
}
function library(media){
 return '<svg class="parts" width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs><image id="sittingArt" x="0" y="0" width="1164" height="1351" href="'+media('seated')+'"/>'+Object.entries(studio).map(([p,r])=>'<image id="img-'+p+'" x="0" y="0" width="'+r.w+'" height="'+r.h+'" href="'+media(p)+'"/><clipPath id="ear-'+p+'"><path d="'+r.back+'"/></clipPath><clipPath id="body-'+p+'"><path d="'+r.front+'"/></clipPath>').join('')+'</defs></svg>'
}
// One fixed, non-interactive pose for the home screen. Independent eye and bow motion.
function seatedMascot(){
 const img='<use href="#sittingArt" xlink:href="#sittingArt"/>'
 const blink=(cx,cy,a,xr,yr)=>'<g transform="translate('+cx+' '+cy+') rotate('+a+')"><g class="blinkPatch"><ellipse rx="'+(xr+11)+'" ry="'+(yr+10)+'" fill="#f1f1f8"/><g class="pupil"><ellipse rx="'+xr+'" ry="'+yr+'" fill="#086bf7"/></g><path class="closedLid" d="M-33 -2Q0 15 33 -2" fill="none" stroke="#066aff" stroke-width="13" stroke-linecap="round"/></g></g>'
 return '<span class="bunny heroBot resting" role="img" aria-label="Зайчик сидит с подарком"><i aria-hidden="true"><svg class="pose sitting" viewBox="0 0 1164 1351" preserveAspectRatio="xMidYMax meet"><defs>'+
 '<clipPath id="restEar"><path d="M594 0H1100V597L914 591Q810 470 699 441L594 353Z"/></clipPath>'+
 '<clipPath id="restBody"><path d="M0 0H568L697 416Q843 435 919 574L1164 618V1351H0Z"/></clipPath>'+
 '<clipPath id="bowLeft"><path d="M388 998Q395 969 438 936L488 930L520 977L507 1022L481 1048L406 1045Z"/></clipPath>'+
 '<clipPath id="bowRight"><path d="M531 1018L558 955L604 930L654 981L656 1011L609 1048L558 1047Z"/></clipPath>'+
 '<clipPath id="mitten"><path d="M618 1065Q621 1027 667 1009Q717 995 739 1053L740 1070Q691 1107 680 1128Q617 1123 618 1065Z"/></clipPath>'+
 '<clipPath id="ribbonGlint"><path d="M460 1084Q474 1068 504 1054L545 1056Q521 1072 513 1094L512 1267L462 1261Z"/></clipPath>'+
 '</defs><g class="restEar" clip-path="url(#restEar)">'+img+'</g><g clip-path="url(#restBody)">'+img+'</g>'+
 blink(465,685,5,36,59)+blink(652,733,20,37,59)+
 '<g class="bowL" clip-path="url(#bowLeft)">'+img+'</g><g class="bowR" clip-path="url(#bowRight)">'+img+'</g>'+
 '<g class="paw" clip-path="url(#mitten)">'+img+'</g><g clip-path="url(#ribbonGlint)"><path class="glint" d="M430 1025L573 987V1003L430 1041Z" fill="#fffee9"/></g></svg></i></span>'
}
// The first/last tracks extend the composition into the corners.
// Only the two featured gifts include their own animated WebP.
const tracks=['topLine','backLine','mainLine','endLine','footLine'], span=7
function ribbon(ids){
 const group=tracks.map((key,r)=>{
  const run=ids.slice(span*r,span*r+span).map(i=>'<b class="collect c'+i+'" data-gift="'+inventoryArt[i].slug+'"></b>').join('')
  return '<div class="rowFX '+key+'"><div class="flow">'+('<div class="laps">'+run+'</div>').repeat(3)+'</div></div>'
 })
 return '<div class="frieze" aria-hidden="true"><div class="mist">'+group.join('')+'</div></div>'
}
function mixIds(ids){
 for(let i=ids.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 return ids
}
function shuffled(){
 const featured=mixIds(inventoryArt.flatMap((entry,i)=>entry.live?[i]:[]))
 const still=mixIds(inventoryArt.flatMap((entry,i)=>entry.live?[]:[i]))
 // Distribute models of the same collection between rows when possible.
 const rows=[[],[],[]], scores=[new Set(),new Set([inventoryArt[featured[0]].name]),new Set([inventoryArt[featured[1]].name])]
 const limits=[span,span-1,span-1]
 const take=r=>{
  const n=still.findIndex(i=>!scores[r].has(inventoryArt[i].name))
  const [id]=still.splice(Math.max(n,0),1)
  scores[r].add(inventoryArt[id].name)
  rows[r].push(id)
 }
 for(let n=0;n<span;n++) for(let r=0;r<3;r++) if(n<limits[r])take(r)
 const [back,main,front]=rows
 const upper=mixIds([still[0],...front])
 const lower=mixIds([...back])
 main.splice(5,0,featured[0])
 front.unshift(featured[1])
 return [...upper,...back,...main,...front,...lower]
}
const btn=(action,label,icon='',css='primary')=>`<button data-do="${action}" class="btn ${css}">${icon?ic(icon):''}${label}</button>`;
Object.assign(icons,{
 scan:'M3 8V5Q3 3 5 3H8M16 3H19Q21 3 21 5V8M3 16V19Q3 21 5 21H8M16 21H19Q21 21 21 19V16M6 12H18',
 verified:'M8.4 11.9 10.9 14.5 15.8 9.5 M12 2.4C14.1 2.4 14 4 15.9 4Q19.8 4 19.8 8Q19.8 9 21 10Q22.8 12 21 14Q19.8 15 19.8 16Q19.8 20 16 20Q15 20 14 21Q12 22.8 10 21Q9 20 8 20Q4 20 4 16Q4 15 3 14Q1 12 3 10Q4 9 4 8Q4 4 8 4Q9 4 10 3Q11 2.4 12 2.4Z',
 more:'M5 12h.1M12 12h.1M19 12h.1',
 question:'M21.5 12A9.5 9.5 0 1 1 2.5 12A9.5 9.5 0 1 1 21.5 12ZM9.1 9a3 3 0 1 1 4.8 2.3Q12 12.5 12 13.8M12 17h.01',
})
const poses={neutral:'carry',happy:'joy',thinking:'ask',sad:'sad',curious:'ask'};
const bot=(mood='neutral',greet='',style='buddy')=>{
 const p=style==='win'?'joy':poses[mood]||mood;
 const quiet=style==='toast'||style==='tip'||style==='miniBot';
 const label={joy:'Зайчик радуется',ask:'Зайчик удивлён',sad:'Грустный зайчик сидит',carry:'Зайчик с подарком'}[p];
 return '<span '+(quiet?'aria-hidden="true"':'role="img" aria-label="'+label+'"')+' class="bunny '+style+'" data-pose="'+p+'">'+puppet()+'</span>'
}
const botEmpty=(msg)=>'<div class="botEmpty">'+bot('sad','','notice')+'<p>'+msg+'</p></div>';
const links=[['home','Главная'],['vault','Хранилище'],['swap','Сделки'],['profile','Профиль']];
const switches=links.map(([k,t])=>'<input class="switchTab" type="radio" name="section" id="tab-'+k+'" value="'+k+'" aria-label="'+t+'" '+(k==='home'?'checked':'')+'>').join('');
const nav='<div class="dock"><nav aria-label="Нижняя панель">'+links.map(([k,t],idx)=>(idx===2?'<button class="quick" data-do="quick" aria-label="Быстрые действия" aria-haspopup="dialog">'+ic('plus',26)+'</button>':'')+'<label for="tab-'+k+'" data-tab="'+k+'">'+tabIcon(k)+'<span>'+t+'</span></label>').join('')+'</nav></div>';

const section=(name,extra)=>'<div class="line sectionTitle"><h2>'+name+'</h2>'+extra+'</div>';
function header(){
 return `<header><svg class="premiumWave" aria-hidden="true" focusable="false" viewBox="0 0 400 128" preserveAspectRatio="none">
<defs><linearGradient id="surf" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="#0655ed"/><stop offset=".54" stop-color="#1a89ff"/><stop offset="1" stop-color="#a6e9ff"/></linearGradient><linearGradient id="foil" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset=".53" stop-color="#91dbff"/><stop offset="1" stop-color="#1a63fb"/></linearGradient><linearGradient id="deep" x2="0" y2="1"><stop stop-color="#0631bb"/><stop offset="1" stop-color="#2baeff"/></linearGradient></defs>
<path fill="#cfe5ff" d="M0 0H400V75C300 2 176 137 0 86Z"/>
<path fill="url(#surf)" d="M0 0H400V66C300 6 190 130 0 79Z"/>
<path d="M0 82C178 135 260 10 400 72" fill="none" stroke="#fff" opacity=".9"/>
<g class="waveFold"><g transform="translate(208 46) rotate(22) scale(.77)"><path d="M-43 22V-20Q-43 -44 -24 -44H-6L-9 22H5L-26 57L-58 22Z" fill="url(#deep)"/><path d="M43 -22V20Q43 44 24 44H6L9 -22H-5L26 -57L58 -22Z" fill="url(#deep)"/><path d="M-43 -23Q-41 -44 -24 -44H-10Q-3 -44 3 -33L37 21Q43 31 43 16Q43 44 24 44H10Q3 44 -3 33L-37 -21Q-43 -31 -43 -23" fill="url(#foil)"/></g></g></svg>${brand}<div class="grow"></div>
 <button class="round" data-do="help" aria-label="Помощь">${ic('question',23)}</button>
 <button class="round" data-do="bell" aria-label="Уведомления">${ic('bell',22)}<i id="alertDot" hidden></i></button></header>`
}

