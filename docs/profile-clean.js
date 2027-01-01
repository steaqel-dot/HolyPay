// Override profile after app.js
const origProfile = profile;
profile = function(){
  let html = origProfile();
  html = html.replace(/menu\('ton-wallet'[^)]*\)/g, '');
  html = html.replace(/menu\('notify'[^)]*\)/g, '');
  html = html.replace(/menu\('appearance'[^)]*\)/g, '');
  html = html.replace(/menu\('fullscreen'[^)]*\)/g, '');
  return html;
};

const origExplain = explain;
explain = function(which){
  if (which === 'help') {
    modal('О сервисе','<div class="feature guard"><i class="obj"></i></div><p>FunPay — официальный сервис для обмена коллекционными подарками Telegram.</p>'+note('Подарки хранятся на официальном аккаунте FunPay и полностью в безопасности.')+btn('close','Понятно'));
    return;
  }
  return origExplain(which);
};
