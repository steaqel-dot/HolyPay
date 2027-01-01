// Live fake deals with clickable cards
const intervalMs = 60000;
let nextFeedAt = Date.now() + intervalMs;
let sampleID = 0;
const exampleDeals = [];

function artFor(slug){
  if (typeof jewel === 'function') return jewel(slug);
  if (typeof inventoryArt === 'undefined') return '';
  const i = inventoryArt.findIndex(g => g.slug === slug);
  return i === -1 ? '' : '<i class="jewel"><i class="art nft c'+i+'"></i></i>';
}
function makeSample(left, right, stamp) {
  return {
    left: { name: left.name, sub: '#' + left.slug.split('-').pop(), key: left.slug },
    right: right.money ? right : { name: right.name, sub: '#' + right.slug.split('-').pop(), key: right.slug },
    stamp,
    ref: 'info-' + (++sampleID)
  };
}
function cashSide(c, value) {
  const signs = ['₽','$','Stars','₴','₸','Br'];
  return { name: value.toLocaleString('ru-RU') + ' ' + signs[c], sub: 'валюта', money: true };
}
function nextSample(stamp) {
  const pool = (typeof inventoryArt !== 'undefined' ? inventoryArt : []);
  if (!pool.length) return;
  const left = pool[Math.floor(Math.random() * pool.length)];
  const useCash = Math.random() > 0.4;
  let right;
  if (useCash) {
    right = cashSide(Math.floor(Math.random() * 6), Math.floor(Math.random() * 9000 + 200));
  } else {
    let r;
    do { r = pool[Math.floor(Math.random() * pool.length)]; } while (r.slug === left.slug && pool.length > 1);
    right = r;
  }
  exampleDeals.unshift(makeSample(left, right, stamp));
  if (exampleDeals.length > 3) exampleDeals.pop();
}
function advanceFeed(now) {
  if (now < nextFeedAt) return false;
  nextFeedAt += intervalMs;
  nextSample(nextFeedAt - intervalMs);
  return true;
}
function relativeAge(stamp) {
  const m = Math.floor((Date.now() - stamp) / 60000);
  if (m <= 0) return 'только что';
  return m + ' мин назад';
}
function showDealCard(d) {
  const leftJ = artFor(d.left.key);
  const rightJ = d.right.money ? (typeof ic==='function'?ic('vault',28):'') : artFor(d.right.key);
  const body = `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0 16px">
    <div style="text-align:center;flex:1">${leftJ}<div style="margin-top:6px;font-weight:600">${d.left.name}</div><small>${d.left.sub}</small></div>
    <div style="font-size:22px;opacity:.6">↔</div>
    <div style="text-align:center;flex:1">${rightJ}<div style="margin-top:6px;font-weight:600">${d.right.name}</div><small>${d.right.sub}</small></div>
  </div>
  <p style="margin:0 0 12px;color:#666">Сделка закрыта · ${relativeAge(d.stamp)}</p>
  <button class="text" data-do="close">Закрыть</button>`;
  if (typeof modal === 'function') modal('Обмен', body, d.ref);
  else alert(d.left.name + ' ↔ ' + d.right.name);
}
function exchangeLine(d) {
  const leftJewel = artFor(d.left.key);
  const rightJewel = d.right.money
    ? (typeof ic === 'function' ? ic('vault',22) : '')
    : artFor(d.right.key);
  return `<button class="exchangeLine" data-do="${d.ref}" data-deal="${d.ref}">
    <span class="assetSide">${leftJewel}<span class="assetTitle"><strong>${d.left.name}</strong><small>${d.left.sub}</small></span></span>
    <span class="xMid">↔<small>${relativeAge(d.stamp)}</small></span>
    <span class="assetSide">${rightJewel}<span class="assetTitle"><strong>${d.right.name}</strong><small>${d.right.sub}</small></span></span>
  </button>`;
}

for (let i = 3; i >= 1; i--) nextSample(Date.now() - i * intervalMs);

function renderLiveDeals() {
  const el = document.getElementById('feed');
  if (!el) return;
  const title = (typeof state !== 'undefined' && state.me) ? 'Последние сделки' : 'С чего начать';
  el.innerHTML = (typeof section === 'function' ? section(title,'') : `<h2>${title}</h2>`) +
    `<div class="recentFeed">${exampleDeals.map(exchangeLine).join('')}</div>`;
  el.querySelectorAll('[data-deal]').forEach(btn => {
    btn.onclick = () => {
      const d = exampleDeals.find(x => x.ref === btn.dataset.deal);
      if (d) showDealCard(d);
    };
  });
}

setInterval(() => {
  if (advanceFeed(Date.now())) renderLiveDeals();
}, 1000);
