// Live fake deals — clean modal + currency marks
const intervalMs = 60000;
let nextFeedAt = Date.now() + intervalMs;
let sampleID = 0;
const exampleDeals = [];

const currencies = [
  {sign:'₽', name:'RUB'},
  {sign:'$', name:'USD'},
  {sign:'★', name:'Stars'},
  {sign:'₴', name:'UAH'},
  {sign:'₸', name:'KZT'},
  {sign:'Br', name:'BYN'}
];

function artFor(slug){
  if (typeof jewel === 'function') return jewel(slug);
  if (typeof inventoryArt === 'undefined') return '';
  const i = inventoryArt.findIndex(g => g.slug === slug);
  return i === -1 ? '' : '<i class="jewel"><i class="art nft c'+i+'"></i></i>';
}
function moneyIcon(sign){
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;background:#f0f0f3;font-weight:700;font-size:18px">${sign}</span>`;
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
  const cur = currencies[c];
  return { name: value.toLocaleString('ru-RU') + ' ' + cur.sign, sub: cur.name, money: true, sign: cur.sign };
}
function nextSample(stamp) {
  const pool = (typeof inventoryArt !== 'undefined' ? inventoryArt : []);
  if (!pool.length) return;
  const left = pool[Math.floor(Math.random() * pool.length)];
  const useCash = Math.random() > 0.38;
  let right;
  if (useCash) {
    right = cashSide(Math.floor(Math.random() * currencies.length), Math.floor(Math.random() * 9200 + 160));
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
  const rightJ = d.right.money ? moneyIcon(d.right.sign || d.right.name.slice(-1)) : artFor(d.right.key);
  const body = `<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:4px 0 18px">
    <div style="flex:1;text-align:center">${leftJ}<div style="margin-top:8px;font-weight:650;font-size:15px">${d.left.name}</div><div style="opacity:.55;font-size:13px;margin-top:2px">${d.left.sub}</div></div>
    <div style="align-self:center;font-size:20px;opacity:.45;padding-top:10px">↔</div>
    <div style="flex:1;text-align:center">${rightJ}<div style="margin-top:8px;font-weight:650;font-size:15px">${d.right.name}</div><div style="opacity:.55;font-size:13px;margin-top:2px">${d.right.sub}</div></div>
  </div>
  <div style="background:#f6f6f8;border-radius:12px;padding:10px 12px;margin-bottom:14px;font-size:13.5px;color:#555">Сделка закрыта · ${relativeAge(d.stamp)}</div>
  <button class="text" data-do="close" style="width:100%;text-align:center">Закрыть</button>`;
  if (typeof modal === 'function') modal('Обмен', body, d.ref);
}
function exchangeLine(d) {
  const leftJewel = artFor(d.left.key);
  const rightJewel = d.right.money ? moneyIcon(d.right.sign || '₽') : artFor(d.right.key);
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
