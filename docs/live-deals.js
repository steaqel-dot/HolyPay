// Live fake deals for FunPay mini app
// Drop this in and call renderLiveDeals() from your render() instead of the old feed block.

const intervalMs = 60000;
let nextFeedAt = Date.now() + intervalMs;
let sampleID = 0;
const exampleDeals = [];

function makeSample(left, right, stamp) {
  return {
    left: { name: left.name, sub: '#' + (left.num || left.slug.split('-').pop()), key: left.slug },
    right,
    stamp,
    ref: 'info-' + (++sampleID)
  };
}
function cashSide(c, value) {
  const signs = ['₽','$','Stars','₴','₸','Br'];
  return { name: value.toLocaleString('ru-RU') + ' ' + signs[c], sub: 'валюта', money: true };
}
function nextSample(stamp) {
  const pool = (typeof inventoryArt !== 'undefined' ? inventoryArt : []).slice(0, 16);
  if (!pool.length) return;
  const left = pool[Math.floor(Math.random() * pool.length)];
  const useCash = Math.random() > 0.38;
  const right = useCash
    ? cashSide(Math.floor(Math.random() * 6), Math.floor(Math.random() * 7500 + 250))
    : { name: pool[Math.floor(Math.random() * pool.length)].name, sub: '#' + (Math.floor(Math.random()*90000)+100) };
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
  const leftJewel = typeof jewel === 'function' ? jewel(d.left.key) : '<i class="art"></i>';
  const rightJewel = d.right.money ? (typeof ic === 'function' ? ic('vault',22) : '') : leftJewel;
  return `<button class="exchangeLine" data-do="${d.ref}">
    <span class="assetSide">${leftJewel}<span class="assetTitle"><strong>${d.left.name}</strong><small>${d.left.sub}</small></span></span>
    <span class="xMid">↔<small>${relativeAge(d.stamp)}</small></span>
    <span class="assetSide">${rightJewel}<span class="assetTitle"><strong>${d.right.name}</strong><small>${d.right.sub}</small></span></span>
  </button>`;
}

// seed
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

// Call this once on load and from your render()
// renderLiveDeals();
