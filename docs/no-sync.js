// Add gift button in vault
setTimeout(() => {
  if (typeof vault === 'function') {
    const origVault = vault;
    window.vault = function(){
      const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
      let title = '<div class="line top"><h1>Хранилище</h1></div>';
      const addBtn = `<button class="support" data-do="add-gift"><i>${typeof ic==='function'?ic('box',23):''}</i><div class="grow"><strong>Добавить подарок</strong><small>Передача на @${u}</small></div>${typeof ic==='function'?ic('next',17):''}</button>`;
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
    const body = `<div class="feature safe"><i class="obj"></i></div>
      <p>Чтобы добавить подарок в хранилище:</p>
      <ol style="margin:8px 0 14px;padding-left:20px;line-height:1.5">
        <li>Открой профиль Telegram</li>
        <li>Передай подарок на аккаунт <b>@${u}</b></li>
        <li>Вернись сюда — он появится в хранилище</li>
      </ol>
      <a href="https://t.me/${u}" target="_blank" style="display:block;background:#2f7de1;color:#fff;text-align:center;padding:13px;border-radius:12px;font-weight:600;text-decoration:none;margin-bottom:8px">Передать подарок</a>
      <button class="text" data-do="close" style="width:100%;text-align:center">Закрыть</button>`;
    if (typeof modal === 'function') modal('Добавить подарок', body);
  });
}, 400);
