'use strict';
// index.html: on to the app in app2/. app2/index.html, <script data-app="next">: watches the app start and, when it does not, says so in words
// instead of an empty screen. Nothing here tells the updater plugin that a bundle works (js/updater.js does): a new version that does not start is
// replaced by the one before it after 20 s. A version that worked before is not, so after 45 s the updater loads even here: a later update can
// then repair the app. Test: next/tools/e2e/switch.mjs
window.PsStart = (() => {
  if (document.currentScript?.dataset.app !== 'next') { location.replace('app2/index.html' + location.hash); return {}; }
  const el = (() => { try { return JSON.parse(localStorage.getItem('psarema-prefs-v3'))?.lang === 'el'; } catch { return false; } })();
  let left = 8000, up = false, note = null;
  const alive = () => {
    up = true; clearInterval(timer); note?.remove();
    try { localStorage.removeItem('psarema-app'); } catch {} // which of two apps to open, until 22 December 2026. Only once this one runs: a version put back in its place still reads it
  };
  const fail = why => {
    if (up || note) return;
    clearInterval(timer); console.error('the app did not start:', why);
    note = document.createElement('div'); note.setAttribute('role', 'alert');
    note.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;padding:32px;background:#1a1a19;color:#fff;font:16px/1.4 sans-serif;text-align:center';
    const say = document.createElement('p'), again = document.createElement('button');
    say.textContent = el ? 'Το Psarema δεν ξεκίνησε. Οι ψαριές και τα σημεία σας είναι ασφαλή.' : 'Psarema did not start. Your catches and spots are safe.'; say.style.margin = '0';
    again.textContent = el ? 'Δοκιμάστε ξανά' : 'Try again'; again.style.cssText = 'min-height:48px;padding:0 24px;border:0;border-radius:10px;background:#fff;color:#1a1a19;font:inherit'; again.onclick = () => location.reload();
    note.append(say, again); (document.body || document.documentElement).append(note);
    setTimeout(() => { if (!up && !window.PsUpdate) document.head.append(Object.assign(document.createElement('script'), { src: '../js/updater.js' })); }, 37000);
  };
  // Counts time on screen only, and a busy page skips ticks: a slow phone gets longer, not shorter. An app that comes up after all takes the note away.
  const timer = setInterval(() => { if (!document.hidden && (left -= 250) <= 0) fail('no sign of life'); }, 250);
  addEventListener('error', e => { if (e.target?.tagName === 'SCRIPT') fail('a script is missing'); else if (e.target === window) left = Math.min(left, 1500); }, true); // an exception before life: it will most likely stay dead
  return { alive };
})();
