// Premium add-gift modal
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

  function giftRow(dir){
    const arts = (typeof inventoryArt !== 'undefined' ? inventoryArt : []).slice(0,8);
    const items = arts.map(a => {
      const i = inventoryArt.findIndex(x=>x.slug===a.slug);
      return `<i class="art nft c${i}" style="width:42px;height:42px;border-radius:10px;margin:0 6px;opacity:.55"></i>`;
    }).join('');
    return `<div style="display:flex;animation:slide${dir} 28s linear infinite;white-space:nowrap">${items}${items}</div>`;
  }

  document.addEventListener('click', e => {
    if (!e.target.closest('[data-do="add-gift"]')) return;
    const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';
    const body = `
      <style>
        @keyframes slideL{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes slideR{from{transform:translateX(-50%)}to{transform:translateX(0)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
      </style>
      <div style="position:relative;height:160px;margin:-8px -16px 16px;overflow:hidden;border-radius:16px 16px 0 0;background:linear-gradient(180deg,#eef6ff 0%,#fff 100%)">
        <div style="position:absolute;inset:0;opacity:.7;filter:blur(1px)">${giftRow('L')}<div style="height:8px"></div>${giftRow('R')}</div>
        <div style="position:absolute;inset:0;background:linear-gradient(90deg,#fff 0%,transparent 12%,transparent 88%,#fff 100%)"></div>
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);animation:float 3.2s ease-in-out infinite">${typeof bot==='function'?bot('happy'):''}</div>
      </div>

      <div style="text-align:center;margin-bottom:18px">
        <div style="font-size:15px;color:#555;margin-bottom:4px">Передай подарок на</div>
        <div style="font-size:22px;font-weight:700;color:#2f7de1">@${u}</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:20px">
        <div style="display:flex;gap:12px;align-items:flex-start">
          <div style="width:32px;height:32px;border-radius:10px;background:#e8f1fc;display:flex;align-items:center;justify-content:center;flex-shrink:0">${typeof ic==='function'?ic('profile',18):'1'}</div>
          <div><div style="font-weight:600;font-size:14.5px">Открой профиль</div><div style="font-size:13px;color:#888;margin-top:1px">В Telegram</div></div>
        </div>
        <div style="display:flex;gap:12px;align-items:flex-start">
          <div style="width:32px;height:32px;border-radius:10px;background:#e8f1fc;display:flex;align-items:center;justify-content:center;flex-shrink:0">${typeof ic==='function'?ic('swap',18):'2'}</div>
          <div><div style="font-weight:600;font-size:14.5px">Найди подарок</div><div style="font-size:13px;color:#888;margin-top:1px">И нажми «Передать»</div></div>
        </div>
        <div style="display:flex;gap:12px;align-items:flex-start">
          <div style="width:32px;height:32px;border-radius:10px;background:#e8f1fc;display:flex;align-items:center;justify-content:center;flex-shrink:0">${typeof ic==='function'?ic('check',18):'3'}</div>
          <div><div style="font-weight:600;font-size:14.5px">Введи @${u}</div><div style="font-size:13px;color:#888;margin-top:1px">И подтверди передачу</div></div>
        </div>
      </div>

      <a href="https://t.me/${u}" style="display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(180deg,#3d8ae8,#2f7de1);color:#fff;text-align:center;padding:16px;border-radius:14px;font-weight:600;font-size:16px;text-decoration:none;box-shadow:0 4px 12px rgba(47,125,225,.25)">Передать подарок</a>
    `;
    if (typeof modal === 'function') modal('Добавить подарок', body);
  });
}, 400);
