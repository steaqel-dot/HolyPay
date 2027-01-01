'use strict'

// The signed state refresh in app.js supplies the confirmed public exchanges.
function renderLiveDeals(){
 const feed=document.getElementById('feed')
 if(!feed)return
 let intro=menu('go-vault','vault','Мои подарки','Проверить коллекцию в Telegram')
 if(loadError)intro=menu('reload','play','Повторить подключение',errors[loadError]||errors.unavailable)
 else if(!native)intro=menu('connect','profile','Открыть в Telegram','Вход через меню бота FunPay')
 else if(!state.me)intro=menu('reload','clock','Подключаем профиль','Проверяем данные Telegram')
 else if(state.me.synced)intro=menu('go-vault','vault','Подарков в хранилище · '+state.gifts.length,'Доступно для обмена · '+available().length)
 feed.innerHTML=section(state.me?'Последние сделки':'С чего начать','')+'<div class="ledger">'+(state.feed.length?state.feed.map(x=>`<div class="row">${jewel(x.offered)}<div class="grow"><strong>${esc(slugName(x.offered))} ↔ ${esc(slugName(x.wanted))}</strong><small>${ago(x.updated_at)}</small></div>${jewel(x.wanted)}</div>`).join(''):intro)+'</div>'+(state.me&&!state.feed.length?'<small class="offline">Здесь появятся подтверждённые обмены.</small>':'')
}
