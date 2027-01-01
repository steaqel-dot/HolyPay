// Premium add-gift sheet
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
    const gifts = (typeof inventoryArt !== 'undefined' ? inventoryArt : []).slice(0,8).map(a => {
      const i = inventoryArt.findIndex(x => x.slug === a.slug);
      return `<i class="art nft c${i}" style="width:56px;height:56px;border-radius:14px;margin:0 8px;opacity:.6"></i>`;
    }).join('');

    const body = `
      <style>
        @keyframes flow{to{transform:translateX(-50%)}}
        @keyframes float{50%{transform:translateY(4%)}}
      </style>
      <div style="position:relative;height:180px;margin:-12px -16px 16px;overflow:hidden;background:radial-gradient(ellipse,#cbe6ff 0,#e8f5ff 46%,#fff 74%)">
        <div style="position:absolute;inset:-20px;display:flex;flex-direction:column;gap:8px;transform:rotate(-8deg);opacity:.8">
          <div style="display:flex;animation:flow 40s linear infinite;white-space:nowrap">${gifts}${gifts}</div>
          <div style="display:flex;animation:flow 50s linear reverse infinite;white-space:nowrap;margin-left:-80px">${gifts}${gifts}</div>
        </div>
        <div style="position:absolute;inset:0;background:linear-gradient(#fff,transparent 25% 70%,#fff),radial-gradient(ellipse 50% 90%,#fff 20%,transparent 80%)"></div>
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);animation:float 3.5s ease-in-out infinite">${typeof bot==='function'?bot('happy'):''}</div>
      </div>

      <div style="text-align:center;margin-bottom:16px">
        <div style="font-size:15px;color:#596e8a;margin-bottom:4px">Передай подарок на</div>
        <div style="font-size:22px;font-weight:700;color:#1680ff">@${u}</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:16px;margin-bottom:20px">
        <div style="display:flex;gap:12px;align-items:center">
          <div style="width:40px;height:40px;border-radius:14px;background:#edf6ff;display:grid;place-items:center;color:#127aff;flex-shrink:0">${typeof ic==='function'?ic('profile',20):'1'}</div>
          <div><b style="font-size:16px">Открой профиль</b><p style="margin:2px 0 0;color:#60728a;font-size:14px">В Telegram</p></div>
        </div>
        <div style="display:flex;gap:12px;align-items:center">
          <div style="width:40px;height:40px;border-radius:14px;background:#edf6ff;display:grid;place-items:center;color:#127aff;flex-shrink:0">${typeof ic==='function'?ic('swap',20):'2'}</div>
          <div><b style="font-size:16px">Найди подарок</b><p style="margin:2px 0 0;color:#60728a;font-size:14px">И нажми «Передать»</p></div>
        </div>
        <div style="display:flex;gap:12px;align-items:center">
          <div style="width:40px;height:40px;border-radius:14px;background:#edf6ff;display:grid;place-items:center;color:#127aff;flex-shrink:0">${typeof ic==='function'?ic('check',20):'3'}</div>
          <div><b style="font-size:16px">Введи @${u}</b><p style="margin:2px 0 0;color:#60728a;font-size:14px">И подтверди</p></div>
        </div>
      </div>

      <a href="https://t.me/${u}" style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:54px;background:linear-gradient(112deg,#179aff,#1566ee);color:#fff;border-radius:17px;font-weight:600;font-size:17px;text-decoration:none;box-shadow:0 7px 15px #1375fd26">Передать подарок</a>
    `;
    if (typeof modal === 'function') modal('Добавить подарок', body);
  });
}, 400);
