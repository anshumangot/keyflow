(() => {
  const $ = id => document.getElementById(id);
  let prompt;
  const install = $('install');
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); prompt = event; install.hidden = false; });
  install.addEventListener('click', async () => { if (!prompt) return; const pending = prompt; prompt = null; install.hidden = true; try { await pending.prompt(); } catch { $('app-state').textContent = 'Use your browser menu to install.'; } });
  window.addEventListener('appinstalled', () => { install.hidden = true; $('app-state').textContent = 'Installed'; });
  $('focus').addEventListener('click', () => { const active = document.body.classList.toggle('focus-mode'); $('focus').setAttribute('aria-pressed', String(active)); $('focus').textContent = active ? 'Exit focus' : 'Focus mode'; if (!$('typing').disabled) $('typing').focus(); });
  $('passage').addEventListener('click', () => $('typing').focus());
  $('passage').addEventListener('keydown', e => { if (e.key === 'Enter') $('typing').focus(); });
  const connection = () => $('connection').textContent = navigator.onLine ? 'Local workspace' : 'Offline workspace';
  window.addEventListener('online', connection); window.addEventListener('offline', connection); connection();
  if (matchMedia('(display-mode: standalone)').matches) $('app-state').textContent = 'Desktop app';
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => { if (!matchMedia('(display-mode: standalone)').matches) $('app-state').textContent = 'Offline ready'; }).catch(() => { $('app-state').textContent = 'Offline setup unavailable'; });
})();
