/* About photo protection (deterrent only; no website can fully stop screenshots or saving).
   - no right-click / drag / long-press save on the photo
   - the photo turns pure black while the window is out of focus, while a screenshot or print key combo is held,
     and when printing */
(function () {
  var root = document.documentElement, t = null;
  function black(ms) { root.classList.add('shot-guard'); clearTimeout(t); if (ms) t = setTimeout(clear, ms); }
  function clear() { if (document.hasFocus() && !document.hidden) root.classList.remove('shot-guard'); }
  function holdIfCombo(e) {
    var k = (e.key || '').toLowerCase();
    if (k === 'printscreen' || k === 'snapshot' || ((e.metaKey || e.ctrlKey) && e.shiftKey) || ((e.metaKey || e.ctrlKey) && (k === 'p' || k === 's'))) black(1800);
  }
  document.addEventListener('keydown', holdIfCombo, true);
  document.addEventListener('keyup', function (e) { holdIfCombo(e); if (!e.shiftKey) black(1400); }, true);
  window.addEventListener('blur', function () { black(0); });
  window.addEventListener('focus', function () { setTimeout(clear, 400); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) black(0); else setTimeout(clear, 400); });
  window.addEventListener('beforeprint', function () { black(0); });
  window.addEventListener('afterprint', function () { setTimeout(clear, 400); });
  ['contextmenu', 'dragstart', 'copy', 'cut'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('.about-image')) e.preventDefault(); }, true);
  });
  if (!document.hasFocus()) black(0);
})();
