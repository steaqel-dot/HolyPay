// Aggressive profile clean
function cleanProfile(){
  if (typeof profile !== 'function') return;
  const orig = profile;
  window.profile = function(){
    let html = orig();
    html = html.replace(/menu\('ton-wallet'[^)]*\)/g, '');
    html = html.replace(/menu\('notify'[^)]*\)/g, '');
    html = html.replace(/menu\('appearance'[^)]*\)/g, '');
    html = html.replace(/menu\('fullscreen'[^)]*\)/g, '');
    return html;
  };
}

function cleanExplain(){
  if (typeof explain !== 'function') return;
  const orig = explain;
  window.explain = function(which){
    if (which === 'help') {
      modal('О сервисе','<div class="feature guard"><i class="obj"></i></div><p>FunPay — официальный сервис для обмена коллекционными подарками Telegram.</p>'+note('Подарки хранятся на официальном аккаунте FunPay и полностью в безопасности.')+btn('close','Понятно'));
      return;
    }
    return orig(which);
  };
}

setTimeout(() => { cleanProfile(); cleanExplain(); }, 1200);
setTimeout(() => { cleanProfile(); cleanExplain(); }, 2500);
