// Premium add-gift sheet
setTimeout(() => {
  if (typeof vault === 'function') {
    const origVault = vault;
    window.vault = function(){
      const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
      let title = '<div class="line top"><h1>Хранилище</h1></div>';
      const addBtn = `<button class="support" data-do="add-gift"><i>${typeof ic==='function'?ic('box',23):''}</i><div class="grow"><strong>Как добавить подарок?</strong><small>На <span style="color:#2f7de1">@${u}</span></small></div>${typeof ic==='function'?ic('next',17):''}</button>`;
      if (!state.gifts.length) {
        return title + empty('Хранилище пусто','Передай подарок на аккаунт для приёма.','') + addBtn;
      }
      let html = origVault();
      html = html.replace(/textBtn\('sync','Обновить'\)/g, '');
      html = html.replace(/menu\('storage','info','Как добавляются подарки'[^)]*\)/g, addBtn);
      return html;
    };
  }
}, 400);
