/* About photo protection (a deterrent: no website can fully stop screenshots or saving).
   The About photo (only) turns pure black:
   - the moment a screenshot / snipping / print key combo is pressed (before the capture happens),
   - whenever the window loses focus or the tab is hidden (screenshot tools, other apps),
   - when printing.
   It then STAYS black until the visitor is really back on the page: window focused and visible, no capture keys
   held, and a fresh mouse move, click, touch, scroll or ordinary key press after a short pause. */
(function () {
  var root = document.documentElement, on = false, since = 0, MIN = 700;
  function black() { since = Date.now(); if (!on) { on = true; root.classList.add('shot-guard'); } }
  function combo(e) {
    var k = (e.key || '').toLowerCase(), c = e.code || '';
    return k === 'printscreen' || k === 'snapshot' || c === 'PrintScreen' ||
      ((e.metaKey || e.ctrlKey) && e.shiftKey) ||            /* Mac Cmd+Shift+3/4/5, Windows Win+Shift+S, Ctrl+Shift+... */
      ((e.metaKey || e.ctrlKey) && (k === 'p' || k === 's')) ||
      (e.altKey && k === 'printscreen');
  }
  function back(e) {
    if (!on) return;
    if (e && e.isTrusted === false) return;
    if (!document.hasFocus() || document.hidden) return;
    if (Date.now() - since < MIN) return;
    if (e && (e.metaKey || e.ctrlKey) && e.shiftKey) return;   /* capture keys still held */
    on = false; root.classList.remove('shot-guard');
  }
  function key(e) { if (combo(e)) black(); else back(e); }
  document.addEventListener('keydown', key, true);
  document.addEventListener('keyup', function (e) { if (combo(e)) black(); }, true);
  ['mousemove', 'mousedown', 'pointerdown', 'touchstart', 'wheel', 'scroll'].forEach(function (ev) {
    window.addEventListener(ev, back, { capture: true, passive: true });
  });
  window.addEventListener('blur', black);
  window.addEventListener('pagehide', black);
  document.addEventListener('visibilitychange', function () { if (document.hidden) black(); });
  window.addEventListener('beforeprint', black);
  ['contextmenu', 'dragstart', 'copy', 'cut'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('.about-image')) e.preventDefault(); }, true);
  });
  if (!document.hasFocus()) black();
})();
