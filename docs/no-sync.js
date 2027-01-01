// Add gift — cleaner card
setTimeout(() => {
  if (typeof vault === 'function') {
    const origVault = vault;
    window.vault = function(){
      const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
      let title = '<div class="line top"><h1>Хранилище</h1></div>';
      const addBtn = `<button class="support" data-do="add-gift"><i>${typeof ic==='function'?ic('box',23):''}</i><div class="grow"><strong>Добавить подарок</strong><small>На <span style="color:#2f7de1">@${u}</span></small></div>${typeof ic==='function'?ic('next',17):''}</button>`;
      if (!state.gifts.length) {
        return title + empty('Хранилище пусто','Передай подарок на аккаунт для приёма.','') + addBtn;
      }
      let html = origVault();
      html = html.replace(/textBtn\('sync','Обновить'\)/g, '');
      html = html.replace(/menu\('storage','info','Как добавляются подарки'[^)]*\)/g, addBtn);
      return html;
    };
  }

  document.addEventListener('click', e => {
    if (!e.target.closest('[data-do="add-gift"]')) return;
    const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
    const body = `<div style="text-align:center;padding:8px 0 4px">${typeof bot==='function'?bot('happy'):''}</div>
      <div style="text-align:center;font-size:15px;margin-bottom:4px">Передай подарок на</div>
      <div style="text-align:center;font-size:20px;font-weight:700;color:#2f7de1;margin-bottom:16px">@${u}</div>
      <div style="background:#f5f5f7;border-radius:12px;padding:12px 14px;margin-bottom:16px;font-size:14px;line-height:1.5;color:#333">
        1. Открой профиль Telegram<br>
        2. Найди подарок → «Передать»<br>
        3. Введи <b>@${u}</b> и подтверди<br>
        4. Вернись сюда
      </div>
      <a href="https://t.me/${u}" style="display:block;background:#2f7de1;color:#fff;text-align:center;padding:14px;border-radius:14px;font-weight:600;text-decoration:none;margin-bottom:6px">Передать</a>
      <button class="text" data-do="close" style="width:100%;text-align:center">Закрыть</button>`;
    if (typeof modal === 'function') modal('Добавить подарок', body);
  });
}, 400);
