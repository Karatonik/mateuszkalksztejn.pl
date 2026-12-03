/* mateuszkalksztejn.pl: kursor, cząsteczki kodu przy kliknięciu, pływający przycisk, pasek promocji */
(function () {
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // pływający przycisk kontaktu pojawia się po przewinięciu
  var cta = document.querySelector('.sticky-cta');
  if (cta) {
    var onScroll = function () { cta.classList.toggle('show', window.scrollY > 520); };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // pasek promocji z możliwością zamknięcia
  var promo = document.getElementById('promo');
  if (promo) {
    try { if (localStorage.getItem('promo-x') === '1') promo.hidden = true; } catch (e) {}
    var x = promo.querySelector('.promo-x');
    if (x) x.addEventListener('click', function () {
      promo.hidden = true;
      try { localStorage.setItem('promo-x', '1'); } catch (e) {}
    });
  }

  if (!fine || reduce) return;

  // własny kursor: kropka + pierścień
  var dot = document.createElement('div'); dot.className = 'cur-dot';
  var ring = document.createElement('div'); ring.className = 'cur-ring';
  dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring); document.body.appendChild(dot);
  root.classList.add('has-cur');

  // pod kursorem jasne/limonkowe tło (pas kontaktu, przyciski): kursor robi się ciemny
  var lastEl = null, lastInk = false;
  function onLight(t) {
    if (t === lastEl) return lastInk;
    lastEl = t; lastInk = false;
    if (!t || !t.closest) return false;
    if (!t.closest('form') && t.closest('.cta-band,#promo,.btn.pri,.sticky-cta,.tile.lime,.tile.lime2,.badge-rot')) { lastInk = true; return true; }
    for (var el = t; el && el.nodeType === 1; el = el.parentElement) {
      var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(getComputedStyle(el).backgroundColor);
      if (m && (m[4] === undefined || parseFloat(m[4]) > 0.5)) {
        lastInk = (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) > 150;
        break;
      }
    }
    return lastInk;
  }
  var mx = -100, my = -100, rx = -100, ry = -100, shown = false;
  addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    if (!shown) { shown = true; rx = mx; ry = my; root.classList.add('cur-on'); }
    var t = e.target.closest ? e.target : null;
    root.classList.toggle('cur-text', !!(t && t.closest('input,textarea,select')));
    root.classList.toggle('cur-ink', onLight(t));
    root.classList.toggle('cur-hover', !!(t && t.closest('a,button,summary,.btn,.tile,.plan,.case,.pr,.tag,label')));
  }, { passive: true });
  document.addEventListener('pointerleave', function () { root.classList.remove('cur-on'); shown = false; });
  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
    requestAnimationFrame(loop);
  })();

  // kliknięcie: pierścień się zaciska, wylatują symbole kodu
  var sym = ['{ }', '</>', '( )', '=>', '&&', '01', '#', ';', '[]', '//'];
  var cols = ['var(--lime-t)', 'var(--vio)', 'var(--cor)'];
  addEventListener('pointerdown', function (e) {
    root.classList.add('cur-down');
    for (var i = 0; i < 7; i++) {
      var p = document.createElement('span');
      p.className = 'cur-p'; p.textContent = sym[Math.floor(Math.random() * sym.length)];
      p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px';
      p.style.color = root.classList.contains('cur-ink') ? '#1a2200' : cols[i % 3];
      document.body.appendChild(p);
      var a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      var an = p.animate([
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px),calc(-50% + ' + (Math.sin(a) * d - 30) + 'px)) rotate(' + (Math.random() * 60 - 30) + 'deg) scale(1.1)', opacity: 0 }
      ], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.2,1)' });
      an.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  });
  addEventListener('pointerup', function () { root.classList.remove('cur-down'); });
})();

/* podświetlanie aktywnej sekcji w menu */
(function () {
  var links = document.querySelectorAll('.nav a.link[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { var id = a.getAttribute('href').slice(1); var el = document.getElementById(id); if (el) map[id] = { a: a, el: el }; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (l) { l.classList.remove('active'); });
        for (var k in map) if (map[k].el === e.target) map[k].a.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (var k in map) io.observe(map[k].el);
})();

/* menu mobilne */
(function () {
  var nav = document.querySelector('.nav'), b = document.getElementById('bg');
  if (!nav || !b) return;
  function set(o) { nav.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  b.addEventListener('click', function () { set(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('ul a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) set(false); });
  addEventListener('resize', function () { if (innerWidth > 940) set(false); });
})();
