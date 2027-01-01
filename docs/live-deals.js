// Live fake deals — fixed color + alignment
const intervalMs = 60000;
let nextFeedAt = Date.now() + intervalMs;
let sampleID = 0;
const exampleDeals = [];

const currencies = [
  {sign:'₽', name:'RUB', perTon: 420},
  {sign:'$', name:'USD', perTon: 4.6},
  {sign:'★', name:'Stars', perTon: 95},
  {sign:'₴', name:'UAH', perTon: 190},
  {sign:'₸', name:'KZT', perTon: 2300},
  {sign:'Br', name:'BYN', perTon: 15}
];

const tonPrices = {
  'Astral Shard': 85, 'Bunny Muffin': 42, 'Diamond Ring': 120,
  'Flying Broom': 28, 'Gem Signet': 55, 'Heart Locket': 38,
  'Ionic Dryer': 22, 'Jelly Bunny': 35, 'Loot Bag': 48,
  'Low Rider': 95, 'Magic Potion': 31, 'Swiss Watch': 140,
  'Toy Bear': 18, 'Lol Pop': 26, 'Perfume Bottle': 44, 'Precious Peach': 36
};

function artFor(slug){
  if (typeof jewel === 'function') return jewel(slug);
  if (typeof inventoryArt === 'undefined') return '';
  const i = inventoryArt.findIndex(g => g.slug === slug);
  return i === -1 ? '' : '<i class="jewel"><i class="art nft c'+i+'"></i></i>';
}
function moneyIcon(sign){
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:14px;background:#f0f0f3;font-weight:700;font-size:20px">${sign}</span>`;
}
function giftTon(item){
  const base = tonPrices[item.name] || 40;
  return item.bg === 'Black' ? Math.round(base * 3) : base;
}
function makeSample(left, right, stamp) {
  const leftTon = giftTon(left);
  return {
    left: { name: left.name, sub: '#' + left.slug.split('-').pop(), key: left.slug, ton: leftTon },
    right: right.money ? right : { name: right.name, sub: '#' + right.slug.split('-').pop(), key: right.slug, ton: giftTon(right) },
    stamp,
    ref: 'info-' + (++sampleID)
  };
}
function cashSide(tonValue) {
  const c = currencies[Math.floor(Math.random() * currencies.length)];
  const amount = Math.round(tonValue * c.perTon * (0.94 + Math.random() * 0.12));
  return { name: amount.toLocaleString('ru-RU') + ' ' + c.sign, sub: c.name, money: true, sign: c.sign, ton: tonValue };
}
function nextSample(stamp) {
  const pool = (typeof inventoryArt !== 'undefined' ? inventoryArt : []);
  if (!pool.length) return;
  const left = pool[Math.floor(Math.random() * pool.length)];
  const useCash = Math.random() > 0.36;
  let right;
  if (useCash) right = cashSide(giftTon(left));
  else {
    let r; do { r = pool[Math.floor(Math.random() * pool.length)]; } while (r.slug === left.slug && pool.length > 1);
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
  const rightJ = d.right.money ? moneyIcon(d.right.sign) : artFor(d.right.key);
  const approx = d.right.money ? `≈ ${d.left.ton} TON` : `≈ ${d.left.ton} ↔ ${d.right.ton} TON`;
  const body = `<div style="display:grid;grid-template-columns:1fr 36px 1fr;align-items:start;gap:4px;padding:12px 0 20px;text-align:center">
    <div style="display:flex;flex-direction:column;align-items:center">${leftJ}<div style="margin-top:8px;font-weight:650;font-size:15px;line-height:1.15">${d.left.name}</div><div style="opacity:.5;font-size:13px;margin-top:3px">${d.left.sub}</div></div>
    <div style="padding-top:16px;font-size:20px;opacity:.35">↔</div>
    <div style="display:flex;flex-direction:column;align-items:center">${rightJ}<div style="margin-top:8px;font-weight:650;font-size:15px;line-height:1.15">${d.right.name}</div><div style="opacity:.5;font-size:13px;margin-top:3px">${d.right.sub}</div></div>
  </div>
  <div style="background:#f5f5f7;border-radius:12px;padding:11px 14px;margin-bottom:16px;font-size:13.5px;color:#555;text-align:center;line-height:1.45">Сделка закрыта · ${relativeAge(d.stamp)}<br>${approx}</div>
  <button type="button" data-do="create" style="display:block;width:100%;background:#2f7de1;color:#fff;border:none;border-radius:14px;padding:14px;font-weight:600;font-size:16px;margin-bottom:8px">Начать сделку</button>
  <button class="text" data-do="close" style="width:100%;text-align:center">Закрыть</button>`;
  if (typeof modal === 'function') modal('Обмен', body, d.ref);
}
function exchangeLine(d) {
  const leftJewel = artFor(d.left.key);
  const rightJewel = d.right.money ? moneyIcon(d.right.sign) : artFor(d.right.key);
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
