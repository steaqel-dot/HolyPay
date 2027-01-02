'use strict'
const endpoint='https://xyhekxvokqpkaorjnylp.supabase.co/functions/v1/holypay'
// Wordmark from the original logo-funpay.svg, with theme-aware lettering.
const brand=`<button type="button" class="brand" data-do="home" aria-label="FunPay, главная"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30000 11317" aria-hidden="true" focusable="false">
<path fill="currentColor" d="M27726 8340V7139l2274-4161h-1276l-1512 2917h-65l-1544-2917h-1298l2274 4161v1201h1147zm-5367-4075h75l837 2102h-1748l836-2102zm-525-1287l-2381 5362h1212l418-954h2638l419 954h1244l-2381-5362h-1169zm-3959 2938h-1502V3997h1427c300 0 557 107 729 310 129 172 225 397 225 655 0 268-86 493-246 675-151 183-366 279-633 279zm2027-954c0-547-215-1019-558-1362-375-397-901-622-1501-622h-2617v5362h1147V6935h1470c600 0 1147-247 1523-633 332-354 536-826 536-1340zM9589 6066V2978H8442v3142c0 396-129 708-333 922-214 225-514 365-890 365-364 0-665-129-901-375-225-226-343-537-343-912V2978H4828v3088c0 654 257 1244 675 1684 418 418 987 676 1716 676 676 0 1234-236 1652-622 461-440 718-1051 718-1738zM0 2978v5362h1148V6238h2670V5219H1148V4007h3002V2978H0z"/>
<path fill="#4384d0" d="M9724 2978L12407 0l2684 2978h-1263v3507l-2917-3507H9724zm5367 5362l-2684 2977-2683-2977h1273V4822l2906 3518h1188z"/>
</svg></button>`
const $=s=>document.querySelector(s)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const when=t=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const ago=t=>{
 const minutes=Math.floor((Date.now()-new Date(t).getTime())/60000)
 if(minutes<1)return 'только что'
 if(minutes>=1440)return when(t)
 return new Intl.RelativeTimeFormat('ru',{numeric:'always'}).format(minutes<60?-minutes:-Math.floor(minutes/60),minutes<60?'minute':'hour')
}
const states={demo_done:'Демо-обмен завершён',open:'Ждёт участника',proposed:'Есть предложение',agreed:'Условия согласованы',verified:'Обмен подтверждён',disputed:'На проверке',cancelled:'Отменена',expired:'Срок истёк',moderated:'Спор закрыт',resolved:'Обращение закрыто',sync:'Подарки обновлены',help:'Новое обращение',paused:'Создание приостановлено',resumed:'Приём возобновлён'}
const errors={not_configured:'Бот ещё не подключён к серверу.',login:'Закрой мини-приложение и открой заново из меню бота.',blocked:'Доступ ограничен. Можно обратиться в поддержку.',rate:'Слишком много запросов. Подожди минуту.',wait:'Обновление уже выполнено. Подожди несколько секунд.',retry:'Данные изменились. Обнови хранилище.',large:'Telegram вернул слишком большую коллекцию. Предыдущие данные сохранены.',telegram:'Telegram не ответил. Проверь статус перед повторной попыткой.',cooldown:'Telegram временно ограничил передачу этого подарка.',ownership:'Telegram не подтвердил владельца. Обнови хранилище.',reserved:'Подарок уже занят в другой сделке.',invalid:'Проверь введённые данные.',forbidden:'Недостаточно прав.',limit:'Сначала закрой одно из предыдущих обращений или предложений.',state:'Состояние сделки изменилось. Обнови список.',not_found:'Код не найден или сделка уже недоступна.',closed:'Срок приглашения истёк.',paused:'Создание новых сделок приостановлено.',pending:'Смена обоих владельцев пока не подтверждена. Резерв сохранён.',database:'Не удалось получить данные. Открой сделку ещё раз для проверки.',offline:'Открой приложение из меню бота в Telegram.',unavailable:'Нет ответа сервера. Обнови данные перед повторной попыткой.'}
const guides=[['guard','safety','Как устроен<br>резерв','Безопасность'],['chain','invites','Вход<br>по коду','Приглашения'],['safe','storage','Подарки<br>из профиля','Хранилище']]
const menu=(act,icon,title,sub)=>`<button class="support" data-do="${esc(act)}"><i>${ic(icon,23)}</i><div class="grow"><strong>${esc(title)}</strong><small>${esc(sub)}</small></div>${ic('next',17)}</button>`
const note=t=>'<div class="noticeBox">'+ic('info',18)+'<span>'+esc(t)+'</span></div>'
const textBtn=(action,text)=>`<button class="text" data-do="${esc(action)}">${esc(text)}</button>`
const startButtons='<div class="actions heroButtons">'+btn('create','Создать сделку','swap')+btn('join','По коду','scan','secondary')+'</div>'
const hero=`<div class="hero"><div class="wall" aria-hidden="true"></div>${ribbon(shuffled())}
<div class="welcome"><div class="words"><h1>Добро<span class="split"> </span>пожаловать<span id="comma"></span></h1>
<button class="handleButton" data-do="go-profile"><span id="displayNick">в FunPay</span></button>
<button type="button" class="fact" data-do="safety"><span>Обмен подарками<br>между участниками</span></button></div>
${seatedMascot()}</div>${startButtons}</div>`
const paymentOptions=[
 {id:'stars',symbol:'★',title:'Telegram Stars',detail:'XTR · оплата в Telegram',status:'Не подключено',notice:'Оплата цифровых товаров и услуг в Telegram проводится через Stars. Приём платежей FunPay ещё не подключён.'},
 {id:'crypto',symbol:'₿',title:'Криптовалюта',detail:'Цифровая валюта',status:'Недоступно',notice:'Криптовалютные пополнения не подключены. Для цифровых покупок внутри Telegram нужны Stars.'},
 {id:'rub',symbol:'₽',title:'Российский рубль',detail:'RUB',status:'Недоступно',notice:'Пополнение в рублях не подключено. Внутри Telegram цифровые покупки оплачиваются Stars.'},
 {id:'byn',symbol:'Br',title:'Белорусский рубль',detail:'BYN',status:'Недоступно',notice:'Пополнение в белорусских рублях не подключено. Внутри Telegram цифровые покупки оплачиваются Stars.'}
]
const walletCard=()=>`<section class="walletCard" aria-label="Баланс FunPay"><div class="walletTop"><div><small>Мой баланс</small><strong class="walletAmount">— <span>XTR</span></strong><span class="walletStatus">Платежи не подключены</span></div><span class="walletIcon">${ic('vault',25)}</span></div><div class="walletActions"><button type="button" class="walletPrimary" data-do="wallet" aria-label="Способы пополнения"><span aria-hidden="true">＋</span> Пополнить</button><button type="button" class="walletSecondary" data-do="wallet-history">История</button></div></section>`
function wallet(){
 modal('Пополнение баланса',`<div class="walletSummary"><small>Баланс FunPay</small><strong>— <span>XTR</span></strong></div><h3 class="walletTitle">Способы пополнения</h3><div class="walletMethods">${paymentOptions.map(p=>`<button type="button" class="walletMethod" data-do="wallet-method:${p.id}"><span class="walletMethodIcon ${p.id}">${esc(p.symbol)}</span><span class="walletMethodText"><strong>${esc(p.title)}</strong><small>${esc(p.detail)}</small><small class="walletMethodStatus">${esc(p.status)}</small></span>${ic('next',16)}</button>`).join('')}</div>`+note('Платежи не принимаются. Не отправляй деньги или подарки на сторонние счета.'))
}
function walletMethod(id){
 const p=paymentOptions.find(m=>m.id===id);if(!p)return
 modal(p.title,`<div class="walletProvider"><span class="walletMethodIcon ${p.id}">${esc(p.symbol)}</span><h3>${esc(p.detail)}</h3><span class="walletMethodStatus">${esc(p.status)}</span></div>`+note(p.notice)+(id==='crypto'?btn('ton-wallet','Подключить кошелёк','vault','secondary'):'')+btn('wallet','Все способы','arrow','secondary'))
}
function walletHistory(){
 modal('История операций','<div class="walletEmpty">'+ic('clock',32)+'<h3>Операций нет</h3><p>История платежей появится после подключения. Средства не принимаются.</p></div>'+btn('wallet','Способы пополнения','arrow','secondary'))
}
const home=`<div class="homescreen">${hero}<div id="pending"></div>
<section class="discovery sales"><div id="feed"></div></section>
<section class="discovery guide">${section('Гид по обмену','')}
<div class="shelf guides">${guides.map(([k,a,t,m])=>'<button class="story '+k+'" data-do="'+a+'"><span class="obj"></span><small>'+m+'</small><strong>'+t+'</strong></button>').join('')}</div></section>
<p class="disclaimer">FunPay · независимый сервис без хранения подарков</p></div>`
document.body.innerHTML=library(k=>'assets/'+k+'.webp')+`<article data-bg="pearl" data-current="home">
${switches}<div class="scroll"><div class="wrap">${header()}<main>${home}<div class="page" hidden></div></main></div></div>
${nav}<div class="overlay" hidden><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="title"></section></div>
<div class="loader" hidden></div><aside role="status" hidden></aside></article>`
const root=$('article'),overlay=$('.overlay'),sheet=$('.sheet'),page=$('.page')
let tab='home',busy=false,overlayKey='',toastTimer,fromFocus,botName='',activeInvite=null,loadError=''
let state={me:null,gifts:[],inbox:[],feed:[],deals:[]}
let motion=attempt(()=>localStorage.getItem('hp:motion'))??(matchMedia('(prefers-reduced-motion:reduce)').matches?'off':'on')
let skin=attempt(()=>localStorage.getItem('hp:skin'))||'pearl'
let filter='all',latestUpdate=0
const openPhases=['open','proposed','agreed','disputed']
const active=d=>openPhases.includes(d.phase)
const available=()=>state.gifts.filter(g=>!g.locked)
const alias=()=>state.me?(state.me.handle?'@'+state.me.handle:state.me.name):'в FunPay'
const isDemo=s=>typeof s==='string'&&/^demo-pepe-[a-f0-9]{10}$/.test(s)
const demoNumber=s=>parseInt(s.slice(-4),16)
const slugName=s=>isDemo(s)?'Демо · Plush Pepe #'+demoNumber(s):s?(inventoryArt.find(a=>a.slug===s)?.name||state.gifts.find(g=>g.slug===s)?.title||s.split('-')[0].replace(/^./,c=>c.toUpperCase()))+' #'+s.split('-').at(-1):'Встречный подарок'
function jewel(slug){
 if(isDemo(slug))return '<i class="jewel vPepe vP'+[1,2,3][parseInt(slug.slice(-9,-8),16)%3]+'" aria-hidden="true"></i>'
 const i=inventoryArt.findIndex(g=>g.slug===slug)
 return '<i class="jewel" aria-hidden="true">'+(i===-1?ic(slug?'box':'question',24):'<i class="art nft c'+i+'"></i>')+'</i>'
}
function giftRow(g,action){
 return `<button class="row" data-do="${esc(action)}">${jewel(g.slug)}<div class="grow"><strong>${esc(slugName(g.slug))}</strong><small>${esc(g.model)}</small></div>${ic('next',16)}</button>`
}
function dealRow(d){
 const mine=d.creator===state.me?.id
 return `<button class="row" data-do="deal:${d.id}">${jewel(mine?d.offered:d.wanted)}<div class="grow"><strong>${esc(slugName(mine?d.offered:d.wanted))}</strong><small>${when(d.updated_at)}</small></div><div class="right"><b>${esc(states[d.phase])}</b></div></button>`
}
function toast(t){clearTimeout(toastTimer);$('aside').textContent=t;$('aside').hidden=false;toastTimer=setTimeout(()=>$('aside').hidden=true,3200)}
function pause(){root.classList.toggle('sleep',document.hidden||!overlay.hidden||tab!=='home')}
function syncBack(){
 if(!native||!version('6.1'))return
 attempt(()=>{if(tab==='home'&&overlay.hidden)tg.BackButton.hide();else tg.BackButton.show()})
}
function modal(title,body,key=''){
 if(overlay.hidden)fromFocus=document.activeElement
 overlayKey=key
 $('aside').hidden=true
 sheet.innerHTML=`<div class="line"><h2 id="title">${esc(title)}</h2><button class="close" data-do="close" aria-label="Закрыть">${ic('close',18)}</button></div>${body}<div id="screenError" role="alert" class="errorLine"></div>`
 $('.scroll').inert=$('.dock').inert=true
 root.querySelectorAll('.switchTab').forEach(el=>el.disabled=true)
 overlay.hidden=false;sheet.scrollTop=0;sheet.querySelector('.close').focus({preventScroll:true});syncBack();pause()
}
function closeModal(){
 overlay.hidden=true;sheet.innerHTML='';overlayKey=''
 $('.scroll').inert=$('.dock').inert=false
 root.querySelectorAll('.switchTab').forEach(el=>el.disabled=false)
 if(fromFocus?.isConnected)fromFocus.focus({preventScroll:true})
 syncBack();pause()
}
function back(){if(!overlay.hidden)closeModal();else if(tab!=='home')go('home')}
function sizeNick(){
 const el=$('#displayNick')
 if(!el.offsetWidth)return
 el.style.fontSize=''
 if(el.scrollWidth>el.clientWidth)el.style.fontSize=Math.max(17,Math.floor(parseFloat(getComputedStyle(el).fontSize)*el.clientWidth/el.scrollWidth))+'px'
}
function render(){
 root.dataset.bg=skin
 root.classList.toggle('fxOn',motion==='on');root.classList.toggle('fxOff',motion!=='on')
 $('#comma').textContent=state.me?',':''
 $('#displayNick').textContent=alias();sizeNick()
 $('#alertDot').hidden=!state.inbox.some(n=>!n.read_at)
 const pending=state.deals.filter(active)
 $('#pending').innerHTML=pending.length?'<div class="line"><strong>Активные · '+pending.length+'</strong>'+textBtn('go-swap','Мои сделки')+'</div>'+dealRow(pending[0]):''
 let intro=menu('go-vault','vault','Мои подарки','Проверить коллекцию в Telegram')
 if(loadError)intro=menu('reload','play','Повторить подключение',errors[loadError]||errors.unavailable)
 else if(!native)intro=menu('connect','profile','Открыть в Telegram','Вход через меню бота FunPay')
 else if(!state.me)intro=menu('reload','clock','Подключаем профиль','Проверяем данные Telegram')
 else if(state.me.synced)intro=menu('go-vault','vault','Подарков в хранилище · '+state.gifts.length,'Доступно для обмена · '+available().length)
 if (typeof renderLiveDeals === 'function') renderLiveDeals();
 if(tab==='vault')page.innerHTML=vault()
 if(tab==='swap')page.innerHTML=dealsPage()
 if(tab==='profile')page.innerHTML=profile()
 pause()
}
function go(k){
 if(!links.some(([id])=>id===k))return
 closeModal();tab=k;root.dataset.current=k;$('#tab-'+k).checked=true
 page.hidden=k==='home';$('.homescreen').hidden=k!=='home';$('.scroll').scrollTop=0
 render();syncBack()
}
const fpFunPayCap="<svg class=\"fpFunPayCap\" viewBox=\"0 0 160 100\" fill=\"none\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"fpCapCrown\" x1=\"26\" y1=\"20\" x2=\"134\" y2=\"73\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#268aff\"/><stop offset=\".5\" stop-color=\"#145fd3\"/><stop offset=\"1\" stop-color=\"#073a99\"/></linearGradient><linearGradient id=\"fpCapPeak\" x1=\"20\" y1=\"72\" x2=\"148\" y2=\"88\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#1d69d5\"/><stop offset=\"1\" stop-color=\"#092a80\"/></linearGradient></defs><path d=\"M25 65C19 43 33 22 61 16c33-8 67 4 76 32l2 18c-36 11-74 12-114-1Z\" fill=\"url(#fpCapCrown)\"/><path d=\"M32 56c29-8 76-9 104 1\" stroke=\"#8fc9ff\" stroke-opacity=\".65\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"m73 34 11-13 11 13-11 13-11-13Z\" fill=\"#eaf7ff\"/><path d=\"m83 47 11-13 11 13-11 13-11-13Z\" fill=\"#72b8ff\"/><path d=\"M25 65c33-11 82-11 114 0 15 3 24 10 13 17-21 12-90 17-134 4C4 82 10 71 25 65Z\" fill=\"url(#fpCapPeak)\"/><path d=\"M25 65c33-11 82-11 114 0\" stroke=\"#94cbff\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>";
const empty=(title,description,cta,withFunPayCap=false)=>`<section class="intro"><div class="orbitBot${withFunPayCap?' fpCapMascot':''}">${bot('sad')}${withFunPayCap?fpFunPayCap:''}</div><h2>${esc(title)}</h2><p>${esc(description)}</p>${cta}</section>`
let vaultView='all'
function vaultTile(g){
 const demo=isDemo(g.slug)
 const title=demo?'Plush Pepe':inventoryArt.find(a=>a.slug===g.slug)?.name||g.title||g.slug.split('-')[0]
 const number=demo?demoNumber(g.slug):g.slug.split('-').at(-1)
 return `<button class="vTile" data-do="gift:${esc(g.slug)}">
  <span class="vCover">${jewel(g.slug)}${demo?'<span class="vDemo">Демо</span>':''}${g.locked?'<span class="vLock" aria-label="В резерве">'+ic('lock',14)+'</span>':''}</span>
  <span class="vMeta"><span><strong>${esc(title)}</strong><small>#${esc(number)}</small></span><i>${ic('next',16)}</i></span>
 </button>`
}
function vault(){
 const total=state.gifts.length, free=available().length
 const tabs=[['all','Все',total],['free','Доступно',free],['held','В резерве',total-free]]
 const shown=state.gifts.filter(g=>vaultView==='all'||Boolean(g.locked)===(vaultView==='held'))
 const title=`<div class="vTitle"><h1>Хранилище</h1><button aria-label="Обновить" data-do="sync"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10a8.1 8.1 0 1 0-.8 6M20 4v6h-6"/></svg></button><button aria-label="Как добавить подарок?" data-do="add-gift">${ic('plus',22)}</button></div>`
 if(!total)return title+empty('Хранилище пусто','Здесь появятся твои подарки для обмена.','',true)+menu('add-gift','box','Как добавить подарок?','Инструкция')+btn('sync','Обновить подарки','vault','secondary')
 return title+'<div class="vFilters">'+tabs.map(([key,label,count])=>`<button data-do="vault-filter:${key}" aria-pressed="${vaultView===key}">${label} <b>${count}</b></button>`).join('')+'</div>'+
 (shown.length?'<div class="vTiles">'+shown.map(vaultTile).join('')+'</div>':'<p class="vNone">'+(vaultView==='held'?'В резерве пока нет подарков':'Нет свободных подарков')+'</p>')+
 '<div class="vActions">'+btn('create','Создать сделку','swap')+textBtn('add-gift','Как добавить подарок?')+'</div>'
}
function dealsPage(){
 let title='<div class="line top"><h1>Мои сделки</h1>'+textBtn('reload','Обновить')+'</div>'
 if(!state.deals.length)return title+empty('Сделок пока нет','Предложи обмен или открой приглашение от другого участника.','')+startButtons
 const list=state.deals.filter(d=>filter==='all'||active(d)===(filter==='active'))
 return title+startButtons+'<div class="segments">'+Object.entries({all:'Все',active:'Активные',archive:'История'}).map(([k,t])=>`<button aria-pressed="${filter===k}" data-do="filter:${k}">${t}</button>`).join('')+'</div><div class="ledger">'+(list.map(dealRow).join('')||'<p>Здесь пока ничего нет.</p>')+'</div>'
}
function profile(){
 return '<h1>Профиль</h1><div class="userHeader">'+bot('happy')+'<h2>'+esc(state.me?alias():'FunPay')+'</h2>'+(state.me?textBtn('copyid','Telegram ID · '+state.me.id):textBtn('connect','Войти через Telegram'))+'</div>'+
 (state.me?`<div class="userStats"><button data-do="go-vault"><b>${state.gifts.length}</b><span>В хранилище</span></button><button data-do="go-swap"><b>${state.deals.filter(active).length}</b><span>Активных сделок</span></button></div>`:'')+
 walletCard()+
 menu('ton-wallet','vault','TON-кошелёк','Связать кошелёк · без переводов')+
 (state.me?.admin?menu('admin','tune','Админ-панель','Сделки, пользователи и бот'):'')+
 (state.me?menu('notify','bell','Уведомления бота',state.me.notify?'Включены':'Отключены'):'')+
 menu('appearance','surface','Оформление','Фон и анимация')+
 (native?menu('fullscreen','scan','На весь экран','Повторить запрос в Telegram'):'')+
 menu('ticket','support','Поддержка','Обратиться к администратору')+menu('help','info','О сервисе','Что умеет FunPay')
}

function connect(){
 const extra=botName?btn('launch','Открыть бота','arrow'):btn('close','Понятно')
 modal('Вход через Telegram',`<div class="solo">${bot('neutral','','notice')}</div><p>В чате с ботом FunPay нажми «Открыть» слева от поля ввода. Так сервис получит подписанные данные твоего профиля.</p>${note('Не отправляй подарки боту или администратору. Для входа не нужны пароли и коды из SMS.')}${extra}`)
}
function explain(which){
 const data={
  storage:['Подарки из профиля','safe','В хранилище нажми «Обновить». FunPay запросит у Telegram доступные коллекционные подарки. Для синхронизации ничего передавать не нужно.','Подарки из блокчейна и обычные подарки не входят в список.',btn('sync','Обновить','vault')],
  safety:['Как устроен резерв','guard','Один подарок можно предложить в одной активной сделке FunPay. Пока идёт обмен, сервис не позволит использовать его повторно.','Резерв действует только в FunPay. Сервис не хранит подарки, не блокирует их в Telegram и не гарантирует встречную передачу.',btn('close','Понятно')],
  invites:['Приглашение','chain','Создай предложение и поделись кодом с одним участником. Он предложит свой подарок. Условия нужно согласовать обеим сторонам.','Не публикуй код в открытом чате. Если предложение больше не актуально, отмени его.',btn('join','Ввести код','scan')],
  help:['О FunPay','guard','Независимый сервис для согласования обмена коллекционными подарками. Для проверки используются сведения о владельцах из Telegram.','Автоматической передачи, платежей и гарантий нет. Никому не присылай коды входа и подарки для проверки.',btn('ticket','Поддержка','support')]
 }[which]
 modal(data[0],'<div class="feature '+data[1]+'"><i class="obj"></i></div><p>'+data[2]+'</p>'+note(data[3])+data[4])
}
function pairs(a,b){
 const asset=slug=>'<div>'+jewel(slug)+'<strong>'+esc(slugName(slug))+'</strong></div>'
 return '<div class="pairBox">'+asset(a)+ic('swap',21)+asset(b)+'</div>'
}
const byId=id=>state.deals.find(d=>d.id===id)
const byGift=s=>state.gifts.find(g=>g.slug===s)
const quoteCurrencies=Object.freeze({XTR:{title:'Telegram Stars',decimals:0},TON:{title:'TON',decimals:9},RUB:{title:'Рубли',decimals:2},KZT:{title:'Тенге',decimals:2},BYN:{title:'Белорусские рубли',decimals:2},USD:{title:'Доллары',decimals:2},UAH:{title:'Гривны',decimals:2}})
const quoteNotice='Это предложение для согласования условий, не счёт на оплату. FunPay не принимает, не резервирует и не выплачивает деньги.'
let quoteDraft=null
function normalizedQuoteAmount(value,currency){
 const c=Object.hasOwn(quoteCurrencies,currency)?quoteCurrencies[currency]:null
 if(!c||typeof value!=='string'||value.length>24)return null
 const format=value.trim().replace(',','.')
 if(!/^\d{1,12}(\.\d{1,9})?$/.test(format))return null
 const [whole,fraction='']=format.split('.')
 if(fraction.length>c.decimals||!/[1-9]/.test(whole+fraction))return null
 const integer=whole.replace(/^0+(?=\d)/,'')
 const tail=fraction.replace(/0+$/,'')
 return integer+(tail?'.'+tail:'')
}
function quoteChoose(){
 if(!native||!state.me)return connect()
 const gifts=available().filter(g=>!isDemo(g.slug))
 if(!gifts.length)return modal('Предложить за валюту',note('Сначала обнови подарки из профиля Telegram.')+btn('sync','Обновить подарки','vault'))
 modal('Предложить за валюту','<p>Выбери свой подарок и укажи желаемую сумму.</p><div class="selectList">'+gifts.map(g=>giftRow(g,'quote-gift:'+g.slug)).join('')+'</div>'+note(quoteNotice))
}
function quoteGift(slug){
 const g=byGift(slug)
 if(!state.me||!g||g.locked||isDemo(slug))return toast('Обнови список свободных подарков')
 quoteDraft={slug}
 const opts=Object.entries(quoteCurrencies).map(([id,c])=>`<option value="${id}">${esc(c.title)} · ${id}</option>`).join('')
 modal('Условия предложения',`<div class="summary">${jewel(slug)}<h2>${esc(slugName(slug))}</h2></div><form id="quoteForm" class="quoteForm"><label class="field">Валюта<select id="quoteCurrency" required>${opts}</select></label><label class="field">Сумма<input id="quoteAmount" required inputmode="decimal" maxlength="24" placeholder="0"></label><button type="submit" class="btn primary">Проверить условия</button></form>`+note(quoteNotice))
}
function quoteReview(){
 const g=byGift(quoteDraft?.slug),currency=$('#quoteCurrency')?.value,amount=normalizedQuoteAmount($('#quoteAmount')?.value,currency)
 if(!state.me||!g||g.locked)return toast('Обнови список свободных подарков')
 if(!amount){$('#screenError').textContent='Укажи положительную сумму с допустимой точностью валюты.';return}
 const label=slugName(g.slug)
 quoteDraft={slug:g.slug,currency,amount,text:'FunPay · предложение для согласования\nПодарок: '+label+'\nЖелаемая сумма: '+amount+' '+currency+'\n'+quoteNotice+' Не отправляйте средства или подарки для проверки.'}
 modal('Условия готовы',`<div class="summary">${jewel(g.slug)}<h2>${esc(label)}</h2></div><div class="walletSummary"><small>Желаемая сумма</small><strong>${esc(amount)} <span>${esc(currency)}</span></strong></div>`+note(quoteNotice)+btn('quote-copy','Скопировать условия','copy')+btn('quote-choose','Изменить предложение','arrow','secondary'))
}
async function copyQuote(){
 const gift=byGift(quoteDraft?.slug)
 if(!state.me||!gift||gift.locked||!quoteDraft?.text)return toast('Предложение недоступно')
 try{await navigator.clipboard.writeText(quoteDraft.text);toast('Условия скопированы')}
 catch{modal('Скопируй условия','<label class="field">Текст предложения<textarea readonly rows="7">'+esc(quoteDraft.text)+'</textarea></label>');sheet.querySelector('textarea').select()}
}
function giftCard(slug){
 const g=byGift(slug)
 if(!g)return toast('Обнови хранилище')
 if(isDemo(slug))return modal('Демо-подарок','<div class="summary">'+jewel(slug)+'<h2>Plush Pepe #'+demoNumber(slug)+'</h2><small>ID '+slug.slice(-10)+'</small></div>'+note('Только для тестового обмена. В Telegram ничего передавать не нужно.')+(g.locked?btn('deal:'+g.locked,'Открыть сделку','lock'):btn('offer:'+slug,'Предложить демо-обмен','swap')))
 modal('Твой подарок','<div class="summary">'+jewel(slug)+'<h2>'+esc(slugName(slug))+'</h2><small>'+esc(g.model)+'</small></div>'+
  (g.locked?btn('deal:'+g.locked,'Открыть сделку','lock'):btn('offer:'+slug,'Предложить обмен','swap')+btn('quote-gift:'+slug,'Предложить за валюту','vault','secondary'))+
  btn('nft:'+slug,'Посмотреть в Telegram','arrow','secondary'))
}
function choose(offer=null){
 activeInvite=offer
 const source=offer?'<div class="detailBox"><small>Предлагают в обмен</small><strong>'+esc(slugName(offer.offered))+'</strong></div>':''
 const list=available().filter(g=>!offer||(g.slug!==offer.offered&&isDemo(g.slug)===isDemo(offer.offered)))
 if(!list.length&&isDemo(offer?.offered))return modal('Демо-обмен',source+note('Нужен свободный демо-подарок. Его может выдать администратор по твоему Telegram ID.')+btn('close','Закрыть'))
 if(!list.length)return modal('Создать сделку',source+botEmpty(state.gifts.length?'Нет свободных подарков. Обнови список или проверь активные сделки.':'Сначала обнови подарки из своего профиля Telegram.')+btn(offer?'syncinvite':'sync','Обновить подарки','vault'))
 modal(offer?'Ответить на предложение':'Создать сделку',source+'<p>Выбери свой подарок для обмена.</p><div class="selectList">'+list.map(g=>giftRow(g,(offer?'propose:':'offer:')+g.slug)).join('')+'</div>'+note('Резерв действует внутри FunPay. Владение подарком не изменится.'))
}
function confirmOffer(slug,joining){
 const g=byGift(slug)
 if(!g||g.locked)return toast('Обнови список подарков')
 if(joining&&!activeInvite)return
 if(isDemo(slug))return modal('Демо-обмен',pairs(slug,joining?activeInvite.offered:null)+note('После согласования демо-подарки поменяются местами только в приложении. Настоящие подарки не участвуют.')+btn((joining?'submitjoin:':'submitopen:')+slug,joining?'Предложить демо-обмен':'Создать приглашение','swap'))
 modal('Проверь условия',(joining?pairs(slug,activeInvite.offered):'<div class="summary">'+jewel(slug)+'<h2>'+esc(slugName(slug))+'</h2></div>')+
  '<p>'+(joining?'Ты предлагаешь свой подарок слева. Второй участник сможет принять предложение или отказаться.':'Создадим приватное приглашение на 24 часа. Второй участник предложит свой подарок, а ты решишь, согласиться ли на обмен.')+'</p>'+
  note('Подарки остаются у владельцев. FunPay не выступает гарантом. Участники увидят Telegram ID друг друга. После подтверждения в ленте появятся названия и номера подарков.')+btn((joining?'submitjoin:':'submitopen:')+slug,joining?'Предложить обмен':'Создать приглашение','swap')+btn('close','Отмена','','plain'))
}
const inviteLink=id=>state.bot?'https://t.me/'+state.bot+'?start=swap_'+id:id
function showDeal(id){
 const d=byId(id)
 if(!d)return toast(errors.not_found)
 const mine=d.creator===state.me.id
 const participant=mine?d.peer:d.creator
 const icon=mine?d.offered:d.wanted,second=mine?d.wanted:d.offered
 let html=pairs(icon,second)+'<small>Твой подарок слева · '+when(d.updated_at)+'</small>'
 if(participant)html+='<p class="compact">Telegram ID второго участника · '+esc(participant)+'</p>'
 if(isDemo(icon))html+=note(d.phase==='demo_done'?'Демо-подарки обменяны. Проверь хранилище.':'Тестовая сделка. Ничего не отправляй в Telegram.')
 if(d.phase==='open')html+='<p>Приглашение действует до '+when(d.valid_to)+'. Код увидит только тот, кому ты его передашь.</p><button class="inviteCode" data-do="copy:'+id+'">'+esc(id)+'</button>'+btn('copy:'+id,'Скопировать код','copy')+(state.bot?btn('share:'+id,'Поделиться','link','secondary'):'')
 if(d.phase==='proposed')html+=note(mine?'Проверь оба подарка перед согласованием. Предложение действительно до '+when(d.valid_to)+'.':'Ждём ответа создателя обмена.')+(mine?btn('agree:'+id,isDemo(icon)?'Завершить демо-обмен':'Согласовать условия','check'):'')
 if(['open','proposed'].includes(d.phase))html+=btn('cancel:'+id,'Отменить предложение','','plain')
 if(['agreed','disputed'].includes(d.phase)){
  html+=note(d.phase==='agreed'?'FunPay не переводит и не удерживает подарки. Проверка подтвердит обмен только после смены обоих владельцев в Telegram.':'Открыт спор. Подарки в резерве FunPay до проверки владельцев или решения администратора.')+
    '<p class="compact">Сервис не гарантирует встречную передачу. Не отправляй подарок в качестве залога или для проверки.</p>'+
    btn('verify:'+id,'Проверить владельцев','scan')+
    (d.phase==='agreed'?btn('report:'+id,'Открыть спор','support','secondary')+btn('withdraw:'+id,'Отменить без обмена','','plain'):btn('ticket','Связаться с поддержкой','support','secondary'))
 }
 if(d.phase==='verified')html+=note('Проверили обе коллекции через Telegram. У каждого участника теперь встречный подарок.')
 html+=btn('refreshdeal:'+id,'Обновить статус','','plain')
 modal(states[d.phase],html,id)
}
function enterCode(){
 modal('Войти по коду','<form id="inviteForm"><label class="field">Код или ссылка на приглашение<input id="code" maxlength="190" placeholder="Вставь код сделки" autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false" enterkeyhint="go"></label><button class="primary btn">Открыть предложение</button></form>')
}
function openTicket(){
 modal('Поддержка','<form id="helpForm"><label class="field">Опиши вопрос<textarea id="question" minlength="2" maxlength="600" required rows="5"></textarea></label><small>Не указывай пароли, платёжные данные и коды Telegram.</small><button class="primary btn">Отправить обращение</button></form>')
}
function appearance(){
 modal('Оформление','<div class="segments">'+[['pearl','Жемчуг'],['classic','Светлый'],['graphite','Графит']].map(([k,label])=>`<button aria-pressed="${skin===k}" data-do="skin:${k}">${label}</button>`).join('')+'</div>'+menu('motion','play','Анимация',motion==='on'?'Включена':'Отключена')+btn('home','На главную','home','secondary'))
}
function inbox(){
 modal('Уведомления',state.inbox.map(n=>n.deal_id?menu('deal:'+n.deal_id,'bell',states[n.action]||'Обновление',when(n.created_at)):'<p>'+esc(states[n.action])+' · '+when(n.created_at)+'</p>').join('')||botEmpty('Новых уведомлений пока нет.'))
}
function admin(a){
 const stats='<div class="detailBox">Пользователи · '+a.counts.members+'<br>Активные сделки · '+a.counts.active+'<br>Подтверждено · '+a.counts.verified+'</div>'
 const members=a.members.map(m=>`<div class="adminMember"><div class="grow"><strong>${esc(m.handle?'@'+m.handle:m.display_name)}</strong><small>${m.id}</small></div>${m.id===state.me.id?'Ты':textBtn('block:'+m.id+':'+Number(!m.blocked),m.blocked?'Вернуть доступ':'Ограничить')}</div>`).join('')
 const tickets=a.tickets.map(t=>`<div class="detailBox"><small>ID ${t.author} · ${when(t.created_at)}</small>${esc(t.body)}<br>${textBtn('resolve:'+t.id,'Закрыть обращение')}</div>`).join('')
 const deals=a.deals.map(d=>`<div class="log"><strong>${esc(states[d.phase])}</strong> · ${esc(slugName(d.offered))} ${d.wanted?'↔ '+esc(slugName(d.wanted)):''}<small>ID ${d.creator} ${d.peer?' / '+d.peer:''} · ${when(d.updated_at)}</small>${d.phase==='disputed'?textBtn('moderate:'+d.id,'Снять резерв без подтверждения'):''}</div>`).join('')
 const logs=a.events.map(e=>`<div class="log">${esc(states[e.action]||e.action)}<small>${e.actor||'Система'} · ${when(e.created_at)}</small></div>`).join('')
 const box=(title,data)=>'<details><summary>'+title+'</summary><div class="timeline">'+(data||'<small>Пока пусто</small>')+'</div></details>'
 modal('Админ-панель',stats+menu('demo-panel','box','Демо-подарок','Plush Pepe · Себе или по Telegram ID')+menu('setup','tune','Меню бота','Кнопка «Открыть» и команда /start')+
  btn('pause:'+Number(!a.paused),a.paused?'Возобновить новые сделки':'Приостановить новые сделки','','secondary')+
  box('Обращения · '+a.tickets.length,tickets)+box('Последние сделки',deals)+box('Новые пользователи',members)+box('Журнал действий',logs))
}
async function request(op,data={}){
 const r=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,op,initData:tg.initData}),signal:AbortSignal.timeout(30000)})
 const reply=await r.json()
 if(!r.ok||reply.error)throw new Error(reply.error||'unavailable')
 if(reply.me){
  state=reply;loadError='';latestUpdate=Date.now();botName=reply.bot||botName;render()
 }
 return reply
}
function fail(e){
 const t=errors[e.message]||errors.unavailable
 if(!state.me){loadError=errors[e.message]?e.message:'unavailable';render()}
 const el=$('#screenError')
 if(el){el.textContent=t;el.scrollIntoView({block:'nearest'})}
 else toast(t)
}
async function task(fn){
 if(busy)return
 if(!native)return connect()
 busy=true;$('.loader').hidden=false;root.setAttribute('aria-busy','true')
 try{await fn()}catch(e){fail(e)}
 finally{busy=false;$('.loader').hidden=true;root.removeAttribute('aria-busy')}
}
async function preview(code){
 const id=code.trim().toLowerCase().match(/(?:^|[?&]start=swap_|[?&]invite=)([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})$/)?.[1]
 if(!id)throw new Error('invalid')
 if(!state.me)await request('state')
 const x=await request('preview',{id})
 if(x.focus){await request('state');return showDeal(x.focus)}
 choose(x.preview)
}
async function copy(value){
 try{await navigator.clipboard.writeText(String(value));toast('Скопировано')}
 catch{modal('Скопируй вручную','<label class="field">Нажми и удерживай<input readonly value="'+esc(value)+'"></label>');sheet.querySelector('input').select()}
}
function confirmChange(title,desc,action){
 modal(title,'<p>'+esc(desc)+'</p>'+btn(action,'Подтвердить')+btn('close','Назад','','plain'))
}

function handleAction(key){
 const [op,id,flag]=key.split(':')
 if(op==='close')return closeModal()
 if(busy)return
 if(op==='home'||op.startsWith('go-'))return go(op==='home'?'home':op.slice(3))
 if(['storage','safety','invites','help'].includes(op))return explain(op)
 if(op==='vault-filter'&&['all','free','held'].includes(id)){vaultView=id;page.innerHTML=vault();return}
 if(op==='quick')return modal('Быстрые действия','<div class="quickList">'+menu('sync','vault','Обновить подарки','Из профиля Telegram')+menu('create','swap','Создать сделку','Предложить обмен')+menu('join','scan','По коду','Посмотреть приглашение')+menu('quote-choose','swap','Предложить за валюту','Подготовить условия обмена')+'</div>')
 if(op==='quote-choose')return quoteChoose()
 if(op==='quote-gift')return quoteGift(id)
 if(op==='quote-copy')return copyQuote()
 if(op==='wallet')return wallet()
 if(op==='wallet-method')return walletMethod(id)
 if(op==='wallet-history')return walletHistory()
 if(op==='ton-wallet')return showTonWallet()
 if(op==='ton-connect')return connectTonWallet(id)
 if(op==='ton-disconnect')return disconnectTonWallet()
 if(op==='ton-cancel')return cancelTonWallet()
 if(op==='appearance')return appearance()
 if(op==='skin'||op==='motion'){
  if(op==='skin')skin=id
  else motion=motion==='on'?'off':'on'
  attempt(()=>localStorage.setItem('hp:'+op,op==='skin'?skin:motion));render();return appearance()
 }
 if(op==='fullscreen')return fullScreen()
 if(op==='connect')return connect()
 if(op==='launch'&&botName)return window.location.assign('https://t.me/'+botName+'?start=app')
 if(!native)return connect()
 if(op==='filter'){filter=id;return render()}
 if(op==='ticket')return openTicket()
 if(op==='join')return enterCode()
 if(op==='copyid')return copy(state.me.id)
 if(op==='copy')return copy(id)
 if(op==='share'){
  if(!state.bot)return copy(id)
  return tg.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(inviteLink(id))+'&text='+encodeURIComponent('Предложение обмена · FunPay\nКод для входа вручную\n'+id))
 }
 if(op==='deal')return showDeal(id)
 if(op==='gift')return giftCard(id)
 if(op==='nft'&&byGift(id))return tg.openTelegramLink('https://t.me/nft/'+id)
 if(op==='offer'||op==='propose')return confirmOffer(id,op==='propose')
 if(op==='demo-panel'&&state.me?.admin)return modal('Демо-подарок',note('Plush Pepe для тестового обмена. Выдай по одному каждому участнику.')+
  btn('demo-self','Выдать себе','box')+'<label class="field">Telegram ID получателя<input id="demoMember" inputmode="numeric" maxlength="16" placeholder="123456789"></label>'+btn('demo-other','Выдать по ID','box','secondary'))
 if(op==='setup')return confirmChange('Настроить бота?','Установить кнопку «Открыть» слева от ввода и подключить /start. Если у бота уже есть другой обработчик сообщений, он сохранится.','install')
 if(op==='cancel')return confirmChange('Отменить предложение?','Резерв внутри FunPay будет снят.','canceldo:'+id)
 if(op==='report')return confirmChange('Открыть спор?','Операция будет отмечена для администратора. Сервис не может вернуть предметы из Telegram.','reportdo:'+id)
 if(op==='moderate')return confirmChange('Снять резерв?','Сделка будет отменена без зачисления подарков и без подтверждения передачи.','moderatedo:'+id)
 if(op==='block')return confirmChange('Изменить доступ?','Пользователь '+id+'. Действие сохранится в журнале.','blockdo:'+id+':'+flag)
 if(op==='pause')return confirmChange('Изменить приём сделок?','Изменится доступ к новым предложениям.','pausedo:'+id)
 return task(async()=>{
  if(op==='reload'){await request('state');return toast('Данные обновлены')}
  if((op==='demo-self'||op==='demo-other')&&state.me?.admin){
   const value=op==='demo-self'?String(state.me.id):$('#demoMember').value.trim()
   if(!/^[1-9]\d{0,15}$/.test(value)||Number(value)>=2**52)return toast('Проверь Telegram ID')
   await request('demo_issue',{member:Number(value)})
   return modal('Демо-подарок выдан',note('Plush Pepe · Telegram ID '+value)+btn('demo-panel','Выдать ещё','box')+btn('close','Готово','','secondary'))
  }
  if(op==='admin')return admin(await request('admin'))
  if(op==='install'){
   const x=await request('install');return modal('Меню подключено',note(x.hook==='other'?'Кнопка создана. У бота уже есть другой обработчик, его не меняли. Для входа в сделку передавай сам код.':'Кнопка «Открыть» и команда /start настроены.')+btn('admin','В админ-панель'))
  }
  if(['moderatedo','blockdo','pausedo','resolve'].includes(op)){
   if(op==='moderatedo')await request('moderate',{id})
   if(op==='resolve')await request('close_ticket',{id})
   if(op==='blockdo')await request('block',{member:Number(id),on:flag==='1'})
   if(op==='pausedo')await request('pause',{on:id==='1'})
   return admin(await request('admin'))
  }
  if(op==='sync'||op==='syncinvite'){
   await request('sync')
   if(op==='syncinvite'&&activeInvite)return choose(activeInvite)
   go('vault');return toast('Получено подарков · '+state.gifts.length)
  }
  if(op==='create'){if(!state.me)await request('state');return choose()}
  if(op==='bell'){await request('read');return inbox()}
  if(op==='notify'){await request('notify');return toast('Настройки сохранены')}
  if(op==='submitopen'||op==='submitjoin'){
   const r=await request((isDemo(id)?'demo_':'')+(op==='submitopen'?'create':'join'),{gift:id,id:op==='submitjoin'?activeInvite?.id:undefined})
   filter='all';go('swap');return showDeal(r.focus)
  }
  if(op==='refreshdeal'){await request('state');return showDeal(id)}
  if(['agree','canceldo','reportdo','withdraw','verify'].includes(op)){
   await request((isDemo(byId(id)?.offered)?'demo_':'')+op.replace(/do$/,''),{id})
   return showDeal(id)
  }
 })
}
root.addEventListener('click',e=>{
 if(e.target===overlay)return closeModal()
 const node=e.target.closest('[data-do]')
 if(node){e.preventDefault();handleAction(node.dataset.do)}
})
root.addEventListener('submit',e=>{
 e.preventDefault()
 const current=e.target
 if(current.id==='quoteForm')return quoteReview()
 if(current.id==='inviteForm')return task(()=>preview($('#code').value))
 if(current.id==='helpForm')return task(async()=>{
  await request('help',{body:$('#question').value.trim()})
  if(current.isConnected)modal('Обращение отправлено','<p>О закрытии обращения придёт уведомление в приложении.</p>'+btn('close','Понятно'))
 })
})
root.querySelectorAll('.switchTab').forEach(t=>t.addEventListener('change',()=>{if(t.checked)go(t.value)}))
root.querySelectorAll('nav label').forEach(el=>{
 el.setAttribute('role','button');el.tabIndex=0
 el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(el.dataset.tab)}})
})
root.addEventListener('keydown',e=>{
 if(e.key==='Escape')back()
 if(overlay.hidden||e.key!=='Tab')return
 const items=Array.from(sheet.querySelectorAll('button,input,select,textarea,summary')).filter(n=>!n.disabled&&n.offsetWidth)
 if(!items.length)return
 if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
 if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
})
window.addEventListener('resize',sizeNick)
document.addEventListener('visibilitychange',pause)
function updateIdle(){
 if(!native||busy||!state.me||document.hidden||!overlay.hidden||Date.now()-latestUpdate<18000)return
 task(()=>request('state'))
}
document.addEventListener('visibilitychange',updateIdle)
setInterval(updateIdle,30000)
// In a regular browser, only fetch the public bot username. Never send user data.
if(!native&&location.protocol==='https:'){
 fetch(endpoint+'?public=bot',{credentials:'omit',cache:'no-store',redirect:'error'})
  .then(r=>r.json()).then(x=>{
   if(/^[a-zA-Z0-9_]{3,32}$/.test(x.bot||'')){
    botName=x.bot
    if(!overlay.hidden&&$('#title')?.textContent==='Вход через Telegram')connect()
   }
  }).catch(()=>{})
}
render()
if(native){
 attempt(()=>tg.ready())
 attempt(()=>tg.BackButton.onClick(back))
 const params=new URLSearchParams(location.search)
 const code=params.get('invite')
 task(async()=>{
  await request('state')
  if(code)await preview(code)
 })
}
setTimeout(()=>{ if(typeof renderLiveDeals==='function') renderLiveDeals(); }, 400);
