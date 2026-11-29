/* Opening sequence: black veil, "DBD" in the linocut letters, the rest of the name spells in,
   then the veil peels up and the logo travels to the header corner.
   Plays once per browser session. Add ?intro to the address to replay it. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('intro')) return;
  var SRC = 'images/brand-linocut.png', IW = 1500, IH = 178;
  // contiguous cuts through the wordmark: D E A D B E A T (gap) D E S I G N
  var cuts = [0, 101, 205, 300, 408, 502, 600, 703, 801, 845, 958, 1047, 1137, 1193, 1306, 1500];
  var keep = { 0: 1, 4: 1, 9: 1 };            // D . . . B . . . . D  -> "DBD"
  var done = false;

  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem('dbdIntro', '1'); } catch (e) {}
    root.classList.remove('intro', 'intro-live');
    var o = document.getElementById('intro'); if (o) o.remove();
  }
  setTimeout(finish, 12000);                   // failsafe

  var img = new Image();
  img.onload = run; img.onerror = finish;
  img.src = SRC;

  function run() {
    var fullW = Math.min(innerWidth * 0.78, 780), s = fullW / IW, h = IH * s;

    var veil = document.createElement('div'); veil.id = 'intro';
    veil.innerHTML = '<div class="intro-veil"></div><div class="intro-logo" role="img" aria-label="Deadbeat Design"></div>';
    document.body.appendChild(veil);
    var logo = veil.querySelector('.intro-logo'), panel = veil.querySelector('.intro-veil');
    logo.style.height = h + 'px';

    var parts = [];
    for (var i = 0; i < cuts.length - 1; i++) {
      var sp = document.createElement('span'), w = (cuts[i + 1] - cuts[i]) * s;
      sp.style.cssText = 'height:' + h + 'px;background-image:url(' + SRC + ');background-size:' + (IW * s) + 'px ' + h + 'px;background-position:' + (-cuts[i] * s) + 'px 0;';
      sp.dataset.w = w;
      if (keep[i]) { sp.style.width = w + 'px'; sp.className = 'on'; } else { sp.style.width = '0px'; }
      logo.appendChild(sp); parts.push(sp);
    }
    root.classList.add('intro-live');          // overlay now covers the page

    // centre the logo (flex handles the shifting as letters open up)
    var T = 0;
    function at(ms, fn) { setTimeout(fn, ms); }

    at(100, function () { logo.classList.add('show'); });             // fade DBD in

    // spell it out, left to right
    var t = 1500, order = [];
    parts.forEach(function (p, i) { if (!keep[i]) order.push(p); });
    order.forEach(function (p, k) {
      at(t + k * 95, function () { p.style.width = p.dataset.w + 'px'; p.classList.add('on'); });
    });
    var spelled = t + order.length * 95 + 450;

    // peel the veil up, logo to the corner
    at(spelled + 650, function () {
      var brand = document.querySelector('.site-header .brand img') || document.querySelector('.site-header .brand');
      var r = logo.getBoundingClientRect(), b = brand.getBoundingClientRect();
      var k = b.width / r.width;
      logo.style.transformOrigin = '0 0';
      logo.style.left = r.left + 'px'; logo.style.top = r.top + 'px';
      logo.style.transform = 'none';
      logo.classList.add('fixed');
      void logo.offsetWidth;
      logo.style.transition = 'transform 1.15s cubic-bezier(.76,0,.24,1)';
      logo.style.transform = 'translate(' + (b.left - r.left) + 'px,' + (b.top - r.top) + 'px) scale(' + k + ')';
      panel.style.transform = 'translateY(-100%)';
      at(1250, function () {
        root.classList.remove('intro');                               // real logo + scrolling back
        logo.style.transition = 'opacity .3s'; logo.style.opacity = '0';
        at(350, finish);
      });
    });
  }
})();
