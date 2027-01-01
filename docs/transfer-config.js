// Transfer username for gift deposits
let transferUser = localStorage.getItem('hp:transferUser') || 'notscalt';

function getTransferUser(){ return transferUser; }
function setTransferUser(u){
  transferUser = (u||'').replace(/^@/,'');
  localStorage.setItem('hp:transferUser', transferUser);
}

function openTransferSettings(){
  const body = `<p style="margin:0 0 12px">Пользователи должны передавать подарки на этот аккаунт, чтобы они появились в хранилище.</p>
  <input id="transferInput" value="${esc(transferUser)}" placeholder="username" style="width:100%;padding:10px;border-radius:10px;border:1px solid #ddd;margin-bottom:12px">
  <button type="button" data-do="save-transfer" style="width:100%;background:#2f7de1;color:#fff;border:none;border-radius:12px;padding:12px;font-weight:600">Сохранить</button>`;
  if (typeof modal === 'function') modal('Аккаунт для передачи', body);
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-do="save-transfer"]');
  if (!btn) return;
  const val = document.getElementById('transferInput')?.value.trim();
  if (val) {
    setTransferUser(val);
    if (typeof toast === 'function') toast('Сохранено: @' + transferUser);
    if (typeof closeModal === 'function') closeModal();
  }
});

// Patch storage guide text if explain exists
if (typeof explain === 'function') {
  const orig = explain;
  explain = function(which){
    if (which === 'storage') {
      const u = getTransferUser();
      modal('Подарки из профиля','<div class="feature safe"><i class="obj"></i></div><p>Чтобы добавить подарок в хранилище, передай его на аккаунт <b>@'+esc(u)+'</b> и нажми «Обновить».</p>'+note('Подарок должен прийти на указанный аккаунт.')+btn('sync','Обновить','vault'));
      return;
    }
    return orig(which);
  };
}

// Add admin menu item if admin
if (typeof menu === 'function' && typeof state !== 'undefined') {
  const origProfile = window.profile;
  if (origProfile) {
    window.profile = function(){
      let html = origProfile();
      if (state.me?.admin) {
        html = html.replace('menu(\'admin\',\'tune\',\'Админ-панель\',\'Сделки, пользователи и бот\')',
          'menu(\'admin\',\'tune\',\'Админ-панель\',\'Сделки, пользователи и бот\')+menu(\'transfer-settings\',\'tune\',\'Аккаунт для передачи\',\'@'+getTransferUser()+'\')');
      }
      return html;
    };
  }
}

document.addEventListener('click', e => {
  if (e.target.closest('[data-do="transfer-settings"]')) openTransferSettings();
});
