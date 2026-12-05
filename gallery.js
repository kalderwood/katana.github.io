/* Algo(g)rave gallery: one photo at a time, a small preview of the previous and next photo on each side,
   arrows (computers), swipe or drag (phones), keyboard arrows. Loops around. */
(function () {
  var box = document.querySelector('.gal');
  if (!box) return;
  var slides = [].slice.call(box.querySelectorAll('.gal-slide'));
  var n = slides.length, cur = 0, count = box.querySelector('.gal-count');
  var mqPhone = window.matchMedia('(max-width: 44rem)');

  function size() {
    var r = box.getBoundingClientRect(), h;
    if (mqPhone.matches) {            /* phone: stage + whatever sits under it (Back link, footer) fit the screen exactly */
      var below = document.documentElement.scrollHeight - r.bottom - window.pageYOffset;
      h = Math.max(300, window.innerHeight - Math.max(0, r.top) - below - 2);
    } else {
      h = Math.max(300, window.innerHeight - Math.max(0, r.top) - 72);
    }
    box.style.setProperty('--gh', h + 'px');
  }
  function offset(i) { var d = (i - cur) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; }
  function render() {
    var phone = mqPhone.matches, s = phone ? 0.46 : 0.38, vw = window.innerWidth, gap = phone ? 6 : vw * 0.03;
    var cs = slides[cur], size = phone ? cs.offsetHeight : cs.offsetWidth;
    slides.forEach(function (el, i) {
      var d = offset(i), w = phone ? el.offsetHeight : el.offsetWidth, x = 0, sc = 1, cls = 'on-main';
      if (d !== 0) {
        var dir = d < 0 ? -1 : 1, near = Math.abs(d) === 1;
        sc = near ? s : s * 0.8;
        x = dir * (size / 2 + gap + sc * w / 2);
        cls = near ? 'on-side' : 'off';
      }
      /* computers: previews left and right; phones: previews above and below, swipe up / down */
      el.style.transform = phone
        ? 'translate(-50%, calc(-50% + ' + Math.round(x) + 'px)) scale(' + sc + ')'
        : 'translateX(calc(-50% + ' + Math.round(x) + 'px)) scale(' + sc + ')';
      el.style.zIndex = d === 0 ? 3 : (Math.abs(d) === 1 ? 2 : 1);
      el.className = 'gal-slide ' + cls;
      el.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      if (Math.abs(d) <= 2) { var im = el.querySelector('img'); if (im && im.loading === 'lazy') im.loading = 'eager'; }
    });
    if (count) count.textContent = (cur + 1) + ' / ' + n;
  }
  function go(to) { cur = ((to % n) + n) % n; render(); }
  function relayout() { size(); render(); }

  box.querySelector('.gal-prev').addEventListener('click', function () { go(cur - 1); });
  box.querySelector('.gal-next').addEventListener('click', function () { go(cur + 1); });
  /* a click on a preview (or the end of a swipe) only moves the gallery: it must not open the photo's link or player */
  box.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.gal-slide');
    if (!el) return;
    var i = slides.indexOf(el);
    if (moved || i !== cur) { e.preventDefault(); e.stopPropagation(); if (!moved && i !== cur) go(i); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (document.querySelector('.sc-modal:not([hidden])')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(cur - 1); else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(cur + 1);
  });

  /* swipe / drag */
  var x0 = 0, y0 = 0, t0 = 0, down = false, moved = false;
  box.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.gal-arrow')) return;
    down = true; moved = false; x0 = e.clientX; y0 = e.clientY; t0 = Date.now();
  });
  box.addEventListener('pointermove', function (e) { if (down && (Math.abs(e.clientX - x0) > 8 || Math.abs(e.clientY - y0) > 8)) moved = true; });
  function end(e) {
    if (!down) return; down = false;
    var dx = e.clientX - x0, dy = e.clientY - y0;
    var v = mqPhone.matches;          /* phones swipe up / down, computers left / right (or drag) */
    var main = v ? dy : dx, cross = v ? dx : dy;
    if (Date.now() - t0 < 900 && Math.abs(main) > 40 && Math.abs(main) > Math.abs(cross) * 1.3) { moved = true; go(main < 0 ? cur + 1 : cur - 1); }
    setTimeout(function () { moved = false; }, 0);
  }
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', function () { down = false; });

  slides.forEach(function (el) { var im = el.querySelector('img'); if (im && !im.complete) im.addEventListener('load', render); });
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  relayout();
})();
