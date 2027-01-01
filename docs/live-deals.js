// Live fake deals — images strictly match names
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
function exchangeLine(d) {
  const leftJewel = artFor(d.left.key);
  const rightJewel = d.right.money
    ? (typeof ic === 'function' ? ic('vault',22) : '')
    : artFor(d.right.key);
  return `<button class="exchangeLine" data-do="${d.ref}">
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
}

setInterval(() => {
  if (advanceFeed(Date.now())) renderLiveDeals();
}, 1000);
