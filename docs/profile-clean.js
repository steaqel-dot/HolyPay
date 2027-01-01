// Clean profile menu
setTimeout(() => {
  if (typeof profile === 'function') {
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

  if (typeof explain === 'function') {
    const origExplain = explain;
    window.explain = function(which){
      if (which === 'help') {
        modal('О сервисе','<div class="feature guard"><i class="obj"></i></div><p>FunPay — официальный сервис для обмена коллекционными подарками Telegram.</p>'+note('Подарки хранятся на официальном аккаунте FunPay и полностью в безопасности.')+btn('close','Понятно'));
        return;
      }
      return origExplain(which);
    };
  }
}, 600);
