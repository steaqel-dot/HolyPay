// Add gift button — livelier modal
setTimeout(() => {
  if (typeof vault === 'function') {
    const origVault = vault;
    window.vault = function(){
      const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
      let title = '<div class="line top"><h1>Хранилище</h1></div>';
      const addBtn = `<button class="support" data-do="add-gift"><i>${typeof ic==='function'?ic('box',23):''}</i><div class="grow"><strong>Добавить подарок</strong><small>Передача на <span style="color:#2f7de1">@${u}</span></small></div>${typeof ic==='function'?ic('next',17):''}</button>`;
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
    const mascot = typeof seatedMascot === 'function' ? seatedMascot() : (typeof bot === 'function' ? bot('happy') : '');
    const body = `<div style="text-align:center;margin-bottom:12px">${mascot}</div>
      <p style="margin:0 0 10px;font-size:15px">Передай подарок на аккаунт</p>
      <div style="font-size:20px;font-weight:700;color:#2f7de1;margin-bottom:14px">@${u}</div>
      <ol style="margin:0 0 16px;padding-left:22px;line-height:1.55;text-align:left">
        <li>Открой профиль Telegram</li>
        <li>Найди подарок и нажми «Передать»</li>
        <li>Введи <b>@${u}</b> и подтверди</li>
        <li>Вернись сюда</li>
      </ol>
      <a href="tg://resolve?domain=${u}" style="display:block;background:#2f7de1;color:#fff;text-align:center;padding:14px;border-radius:14px;font-weight:600;text-decoration:none;margin-bottom:8px">Открыть профиль</a>
      <button class="text" data-do="close" style="width:100%;text-align:center">Закрыть</button>`;
    if (typeof modal === 'function') modal('Добавить подарок', body);
  });
}, 400);
