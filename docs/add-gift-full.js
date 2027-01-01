// Full add-gift modal
setTimeout(() => {
  // Change button text to "Как добавить подарок?"
  document.querySelectorAll('[data-do="add-gift"]').forEach(btn => {
    const strong = btn.querySelector('strong');
    if (strong) strong.textContent = 'Как добавить подарок?';
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('[data-do="add-gift"]')) return;
    e.preventDefault();
    e.stopPropagation();
    const u = (typeof getTransferUser === 'function') ? getTransferUser() : 'notscalt';

    const gifts = (typeof inventoryArt !== 'undefined' ? inventoryArt : []).slice(0,8).map(a => {
      const i = inventoryArt.findIndex(x => x.slug === a.slug);
      return `<i class="art nft c${i}" style="width:64px;height:64px;border-radius:18px;margin:0 6px"></i>`;
    }).join('');

    const html = `
      <style>
        #giftSheet{border:none;color:inherit;position:fixed;inset:auto 0 0;margin:auto auto 0;padding:0 20px max(18px,env(safe-area-inset-bottom));width:min(100%,460px);max-width:100%;max-height:98dvh;border-radius:30px 30px 0 0;box-shadow:0 0 65px #19396025;overflow-x:hidden;background:#fff;z-index:9999}
        #giftSheet[open]{animation:up .42s cubic-bezier(.17,.9,.29,1.03)}
        #giftSheet::backdrop{background:#20395f59;backdrop-filter:blur(8px)}
        @keyframes up{from{transform:translateY(100%)}}
        #giftSheet header{height:64px;display:flex;align-items:center;justify-content:space-between;padding-top:9px;position:relative}
        #giftSheet header:before{content:"";position:absolute;top:8px;left:calc(50% - 18px);width:36px;height:4px;background:#dce3ed;border-radius:9px}
        #giftSheet header button{width:34px;height:34px;color:#596a83;background:#f0f4f9;border:none;border-radius:50%;display:grid;place-items:center;cursor:pointer}
        #giftSheet h1{font-size:23px;letter-spacing:-1px;margin:0}
        .gHero{position:relative;height:clamp(140px,26dvh,240px);margin:0 -20px;overflow:hidden;background:radial-gradient(ellipse,#cbe6ff 0,#e8f5ff 46%,white 74%)}
        .gWall{position:absolute;inset:-35px -10px;display:grid;align-content:center;gap:9px;transform:rotate(-10deg);opacity:.83}
        .gLine{display:flex;width:max-content;animation:flow 47s linear infinite}
        .gLine:nth-child(2){animation:flow 55s linear reverse infinite;margin-left:-120px}
        .gLine i{width:clamp(48px,8dvh,74px);aspect-ratio:1;border-radius:24%;margin-right:10px}
        @keyframes flow{to{transform:translateX(-50%)}}
        .gHero:after{content:"";position:absolute;inset:0;background:linear-gradient(white,transparent 28% 70%,white),radial-gradient(ellipse 48% 95%,#fff 22%,#f0f8ffeb 44%,transparent 80%);z-index:1}
        .gBunny{position:relative;z-index:2;height:96%;aspect-ratio:440/600;overflow:hidden;margin:auto;animation:float 3.6s ease-in-out infinite}
        @keyframes float{50%{transform:translateY(4%)}}
        .gSteps{list-style:none;padding:0;margin:19px 0;display:grid;gap:17px}
        .gSteps li{display:flex;gap:13px;align-items:center;position:relative}
        .gSteps li i{display:grid;place-items:center;flex:none;width:41px;height:41px;background:#edf6ff;border-radius:14px;color:#127aff}
        .gSteps li b{font-size:16px}
        .gSteps li p{margin:4px 0 0;color:#60728a;font-size:14px;line-height:1.32}
        .gCta{width:100%;border-radius:17px;display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(112deg,#179aff,#1566ee);color:white;height:54px;box-shadow:0 7px 15px #1375fd26;font-size:17px;font-weight:600;text-decoration:none}
      </style>
      <dialog id="giftSheet">
        <header><h1>Добавить подарок</h1><button type="button" id="giftClose" aria-label="Закрыть">×</button></header>
        <div class="gHero"><div class="gWall"><div class="gLine">${gifts}${gifts}</div><div class="gLine">${gifts}${gifts}</div></div>
          <div class="gBunny">${typeof bot==='function'?bot('happy'):''}</div>
        </div>
        <div style="text-align:center;margin:12px 0">
          <div style="font-size:15px;color:#596e8a">Передай подарок на</div>
          <div style="font-size:22px;font-weight:700;color:#1680ff">@${u}</div>
        </div>
        <ol class="gSteps">
          <li><i>${typeof ic==='function'?ic('profile',20):'1'}</i><div><b>Открой профиль</b><p>В Telegram</p></div></li>
          <li><i>${typeof ic==='function'?ic('swap',20):'2'}</i><div><b>Найди подарок</b><p>И нажми «Передать»</p></div></li>
          <li><i>${typeof ic==='function'?ic('check',20):'3'}</i><div><b>Введи @${u}</b><p>И подтверди</p></div></li>
        </ol>
        <a class="gCta" href="https://t.me/${u}" target="_blank">Передать подарок</a>
      </dialog>
    `;
    const wrap = document.createElement('div');
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
    const sheet = wrap.querySelector('dialog');
    const closeBtn = wrap.querySelector('#giftClose');
    sheet.showModal();
    closeBtn.onclick = () => { sheet.close(); wrap.remove(); };
    sheet.addEventListener('close', () => wrap.remove());
    sheet.addEventListener('click', ev => {
      if (ev.target === sheet) { sheet.close(); wrap.remove(); }
    });
  });
}, 500);
