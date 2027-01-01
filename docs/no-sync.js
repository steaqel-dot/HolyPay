// Update storage info — transfer required
(function(){
  const origVault = window.vault;
  if (origVault) {
    window.vault = function(){
      let html = origVault();
      html = html.replace(/textBtn\('sync','Обновить'\)/g, '');
      html = html.replace(/btn\('sync','Мои подарки','box'\)/g, '');
      html = html.replace(/Обнови список коллекционных подарков из своего профиля Telegram\./g, 'Передай подарок на аккаунт для приёма.');
      html = html.replace(/Как добавляются подарки/g, 'Как добавить подарок');
      html = html.replace(/Без передачи на сторонний аккаунт/g, 'Передача на аккаунт');
      return html;
    };
  }

  if (typeof explain === 'function') {
    const orig = explain;
    explain = function(which){
      if (which === 'storage') {
        const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
        modal('Как добавить подарок','<div class="feature safe"><i class="obj"></i></div><p>Чтобы добавить подарок в хранилище, передай его на аккаунт <b>@'+u+'</b>.</p>'+note('После передачи он появится в хранилище.')+btn('close','Понятно'));
        return;
      }
      return orig(which);
    };
  }
})();
