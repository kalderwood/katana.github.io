/* Opening sequence: black veil, "DBD" in the linocut letters, the three letters spread out to their
   places in the name, the rest of the letters fill in together, then the veil peels up and the logo
   travels to the header corner. White over the black, the logo's own blue over the white page.
   Plays once per browser session. Add ?intro to the address to replay it. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  var SRC = 'images/brand-linocut.png', IW = 1500, IH = 178;
  // contiguous cuts through the wordmark: D E A D B E A T (gap) D E S I G N
  var cuts = [0, 101, 205, 300, 408, 502, 600, 703, 801, 845, 958, 1047, 1137, 1193, 1306, 1500];
  var keep = [0, 4, 9];                         // the D, B and D of "DEADBEAT DESIGN"
  var done = false;

  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem('dbdIntro', '1'); } catch (e) {}
    root.classList.remove('intro', 'intro-live');
    var o = document.getElementById('intro'); if (o) o.remove();
  }
  setTimeout(finish, 14000);                    // failsafe

  var img = new Image();
  img.onload = run; img.onerror = finish;
  img.src = SRC;

  function run() {
    var fullW = Math.min(innerWidth * 0.78, 780), s = fullW / IW, h = IH * s;

    var veil = document.createElement('div'); veil.id = 'intro';
    veil.innerHTML = '<div class="intro-veil"></div>' +
      '<div class="intro-layer lb"><div class="intro-logo blue"></div></div>' +
      '<div class="intro-layer lw"><div class="intro-logo white"></div></div>';
    document.body.appendChild(veil);
    var panel = veil.querySelector('.intro-veil');
    var lb = veil.querySelector('.lb'), lw = veil.querySelector('.lw');
    var logos = [veil.querySelector('.intro-logo.blue'), veil.querySelector('.intro-logo.white')];
    var spans = [];                              // [index] -> [blueSpan, whiteSpan]

    // compact "DBD" group, centred, then spread to the real positions
    var sumW = 0; keep.forEach(function (i) { sumW += cuts[i + 1] - cuts[i]; });
    var x = (IW - sumW) / 2, shift = {};
    keep.forEach(function (i) { shift[i] = (x - cuts[i]) * s; x += cuts[i + 1] - cuts[i]; });

    logos.forEach(function (lg) {
      lg.style.height = h + 'px';
      for (var i = 0; i < cuts.length - 1; i++) {
        var sp = document.createElement('span');
        sp.style.cssText = 'width:' + ((cuts[i + 1] - cuts[i]) * s) + 'px;height:' + h + 'px;background-image:url(' + SRC + ');background-size:' + (IW * s) + 'px ' + h + 'px;background-position:' + (-cuts[i] * s) + 'px 0;';
        if (keep.indexOf(i) > -1) { sp.className = 'k'; sp.style.transform = 'translateX(' + shift[i] + 'px)'; }
        lg.appendChild(sp);
        (spans[i] = spans[i] || []).push(sp);
      }
    });
    lb.style.clipPath = 'inset(100% 0 0 0)';      // blue copy only shows where the page is revealed
    root.classList.add('intro-live');            // overlay now covers the page

    function at(ms, fn) { setTimeout(fn, ms); }
    function each(fn) { logos.forEach(fn); }

    at(100, function () { each(function (lg) { lg.classList.add('show'); }); });   // DBD fades in

    at(1500, function () {                        // D, B, D spread out together
      keep.forEach(function (i) { spans[i].forEach(function (sp) { sp.style.transition = 'transform .95s cubic-bezier(.65,0,.25,1)'; sp.style.transform = 'translateX(0)'; }); });
    });
    at(2750, function () {                        // all the other letters fill in together
      spans.forEach(function (pair, i) { if (keep.indexOf(i) < 0) pair.forEach(function (sp) { sp.classList.add('on'); }); });
    });

    at(4300, function () {                        // peel the veil up, logo to the corner
      var brand = document.querySelector('.site-header .brand img') || document.querySelector('.site-header .brand');
      var r = logos[1].getBoundingClientRect(), b = brand.getBoundingClientRect();
      var k = b.width / r.width;
      each(function (lg) {
        lg.style.transformOrigin = '0 0';
        lg.style.left = r.left + 'px'; lg.style.top = r.top + 'px'; lg.style.transform = 'none';
        lg.classList.add('fixed');
      });
      void veil.offsetWidth;
      each(function (lg) {
        lg.style.transition = 'transform 1.15s cubic-bezier(.76,0,.24,1)';
        lg.style.transform = 'translate(' + (b.left - r.left) + 'px,' + (b.top - r.top) + 'px) scale(' + k + ')';
      });
      panel.style.transform = 'translateY(-100%)';
      var t0 = performance.now();
      (function loop() {                          // white above the veil's edge, blue below it
        var Y = Math.max(0, Math.min(innerHeight, panel.getBoundingClientRect().bottom));
        lw.style.clipPath = 'inset(0 0 ' + (innerHeight - Y) + 'px 0)';
        lb.style.clipPath = 'inset(' + Y + 'px 0 0 0)';
        if (!done && performance.now() - t0 < 1500) requestAnimationFrame(loop);
      })();
      at(1250, function () {
        root.classList.remove('intro');           // real logo comes back; scrolling back
        at(60, finish);
      });
    });
  }
})();
