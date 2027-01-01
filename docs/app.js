'use strict'
const endpoint='https://xyhekxvokqpkaorjnylp.supabase.co/functions/v1/holypay'
// Wordmark from the original logo-funpay.svg, with theme-aware lettering.
const brand=`<button type="button" class="brand" data-do="home" aria-label="FunPay, главная"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30000 11317" aria-hidden="true" focusable="false">
<path fill="currentColor" d="M27726 8340V7139l2274-4161h-1276l-1512 2917h-65l-1544-2917h-1298l2274 4161v1201h1147zm-5367-4075h75l837 2102h-1748l836-2102zm-525-1287l-2381 5362h1212l418-954h2638l419 954h1244l-2381-5362h-1169zm-3959 2938h-1502V3997h1427c300 0 557 107 729 310 129 172 225 397 225 655 0 268-86 493-246 675-151 183-366 279-633 279zm2027-954c0-547-215-1019-558-1362-375-397-901-622-1501-622h-2617v5362h1147V6935h1470c600 0 1147-247 1523-633 332-354 536-826 536-1340zM9589 6066V2978H8442v3142c0 396-129 708-333 922-214 225-514 365-890 365-364 0-665-129-901-375-225-226-343-537-343-912V2978H4828v3088c0 654 257 1244 675 1684 418 418 987 676 1716 676 676 0 1234-236 1652-622 461-440 718-1051 718-1738zM0 2978v5362h1148V6238h2670V5219H1148V4007h3002V2978H0z"/>
<path fill="#4384d0" d="M9724 2978L12407 0l2684 2978h-1263v3507l-2917-3507H9724zm5367 5362l-2684 2977-2683-2977h1273V4822l2906 3518h1188z"/>
</svg></button>`
const $=s=>document.querySelector(s)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'}[c]))
const when=t=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const ago=t=>{
 const minutes=Math.floor((Date.now()-new Date(t).getTime())/60000)
 if(minutes<1)return 'только что'
 if(minutes>=1440)return when(t)
 return new Intl.RelativeTimeFormat('ru',{numeric:'always'}).format(minutes<60?-minutes:-Math.floor(minutes/60),minutes<60?'minute':'hour')
}
const states={open:'Ждёт участника',proposed:'Есть предложение',agreed:'Условия согласованы',verified:'Обмен подтверждён',disputed:'На проверке',cancelled:'Отменена',expired:'Срок истёк',moderated:'Спор закрыт',resolved:'Обращение закрыто',sync:'Подарки обновлены',help:'Новое обращение',paused:'Создание приостановлено',resumed:'Приём возобновлён'}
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
const slugName=s=>s?(inventoryArt.find(a=>a.slug===s)?.name||state.gifts.find(g=>g.slug===s)?.title||s.split('-')[0].replace(/^./,c=>c.toUpperCase()))+' #'+s.split('-').at(-1):'Встречный подарок'
function jewel(slug){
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
 if (typeof renderLiveDeals === 'function') renderLiveDeals(); else $('#feed').innerHTML=section(state.me?'Последние сделки':'С чего начать','')+'<div class="ledger">'+(state.feed.length?state.feed.map(x=>`<div class="row">${jewel(x.offered)}<div class="grow"><strong>${esc(slugName(x.offered))} ↔ ${esc(slugName(x.wanted))}</strong><small>${ago(x.updated_at)}</small></div>${jewel(x.wanted)}</div>`).join(''):intro)+'</div>'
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
const empty=(title,description,cta)=>`<section class="intro"><div class="orbitBot">${bot('sad')}</div><h2>${esc(title)}</h2><p>${esc(description)}</p>${cta}</section>`
function vault(){
 let title='<div class="line top"><h1>Хранилище</h1>'+textBtn('sync','Обновить')+'</div>'
 if(!state.gifts.length)return title+empty('Хранилище пусто','Обнови список коллекционных подарков из своего профиля Telegram.',btn('sync','Мои подарки','box'))+menu('storage','info','Как добавляются подарки','Без передачи на сторонний аккаунт')
 return title+`<section class="balance"><div><small>Подарков</small><b>${state.gifts.length}</b></div><div><small>Доступно</small><b>${available().length}</b></div><div><small>В резерве</small><b>${state.gifts.length-available().length}</b></div></section>
  <small>Обновлено ${when(state.me.synced)}</small><div class="grid">${state.gifts.map(g=>`<button class="collect" data-do="gift:${esc(g.slug)}">${jewel(g.slug)}<strong>${esc(slugName(g.slug))}</strong><small>${esc(g.model)}</small><span class="badge ${g.locked?'reserved':''}">${g.locked?'В резерве':'Доступен'}</span></button>`).join('')}</div>`+btn('create','Создать сделку','swap')+menu('storage','info','Как добавляются подарки','Что видит FunPay')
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
 menu('ticket','support','Поддержка'