// Remove «Обновить подарки» wording
(function(){
  const origVault = window.vault;
  if (origVault) {
    window.vault = function(){
      let html = origVault();
      html = html.replace(/textBtn\('sync','Обновить'\)/g, '');
      html = html.replace(/btn\('sync','Мои подарки','box'\)/g, '');
      html = html.replace(/Обнови список коллекционных подарков из своего профиля Telegram\./g, 'Передай подарок на аккаунт для приёма.');
      return html;
    };
  }

  if (typeof explain === 'function') {
    const orig = explain;
    explain = function(which){
      if (which === 'storage') {
        const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
        modal('Подарки в хранилище','<div class="feature safe"><i class="obj"></i></div><p>Чтобы добавить подарок, передай его на аккаунт <b>@'+u+'</b>.</p>'+note('После передачи он появится в хранилище.')+btn('close','Понятно'));
        return;
      }
      return orig(which);
    };
  }
})();
