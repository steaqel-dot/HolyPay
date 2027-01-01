// Clean profile menu
setTimeout(() => {
  if (typeof profile === 'function') {
    const orig = profile;
    window.profile = function(){
      let html = orig();
      // Remove items
      html = html.replace(/menu\('ton-wallet'[^)]*\)/g, '');
      html = html.replace(/menu\('notify'[^)]*\)/g, '');
      html = html.replace(/menu\('appearance'[^)]*\)/g, '');
      html = html.replace(/menu\('fullscreen'[^)]*\)/g, '');
      // Keep admin only if admin (already conditional in original)
      return html;
    };
  }

  if (typeof explain === 'function') {
    const origExplain = explain;
    window.explain = function(which){
      if (which === 'help') {
        modal('О сервисе','<div class="feature guard"><i class="obj"></i></div><p>FunPay — официальный сервис для обмена коллекционными подарками Telegram.</p>'+note('Безопасные сделки между участниками. Подарки не хранятся на сторонних аккаунтах.')+btn('close','Понятно'));
        return;
      }
      return origExplain(which);
    };
  }
}, 600);
