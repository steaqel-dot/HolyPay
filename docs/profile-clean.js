// Hard override profile
(function patch(){
  if (typeof profile !== 'function' || typeof go !== 'function') {
    setTimeout(patch, 300);
    return;
  }
  const origProfile = profile;
  window.profile = function(){
    let html = origProfile();
    html = html.replace(/menu\('ton-wallet'[^)]*\)/g, '');
    html = html.replace(/menu\('notify'[^)]*\)/g, '');
    html = html.replace(/menu\('appearance'[^)]*\)/g, '');
    html = html.replace(/menu\('fullscreen'[^)]*\)/g, '');
    return html;
  };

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

  // Force re-render if on profile
  if (typeof go === 'function' && document.querySelector('[data-current="profile"]')) {
    setTimeout(() => go('profile'), 100);
  }
})();
