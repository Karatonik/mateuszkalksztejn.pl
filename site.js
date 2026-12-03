/* mateuszkalksztejn.pl: kursor, cząsteczki kodu przy kliknięciu, pływający przycisk, pasek promocji */
(function () {
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // pływający przycisk kontaktu pojawia się po przewinięciu
  var cta = document.querySelector('.sticky-cta');
  if (cta) {
    var inContact = false;
    var onScroll = function () { cta.classList.toggle('show', window.scrollY > 520 && !inContact); };
    addEventListener('scroll', onScroll, { passive: true });
    // w sekcji kontaktu przycisk jest zbędny i zasłaniałby formularz
    var ks = document.getElementById('kontakt');
    if (ks && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inContact = es[0].isIntersecting; onScroll(); }, { threshold: 0.12 }).observe(ks);
    }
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

/* ===== ułatwienia dostępu ===== */
(function () {
  var en = (document.documentElement.lang || 'pl').slice(0, 2) === 'en';
  var L = en ? {
    open: 'Accessibility options', title: 'Accessibility', size: 'Text size', plus: 'Larger text', minus: 'Smaller text',
    hc: 'High contrast', ul: 'Underline links', rf: 'Readable font', ls: 'Text spacing', nm: 'Stop animations', sc: 'Large cursor',
    read: 'Read page aloud', stop: 'Stop reading', reset: 'Reset settings', close: 'Close', nosp: 'Your browser does not support speech.'
  } : {
    open: 'Ułatwienia dostępu', title: 'Ułatwienia dostępu', size: 'Rozmiar tekstu', plus: 'Powiększ tekst', minus: 'Zmniejsz tekst',
    hc: 'Wysoki kontrast', ul: 'Podkreśl linki', rf: 'Czytelna czcionka', ls: 'Odstępy tekstu', nm: 'Zatrzymaj animacje', sc: 'Duży kursor',
    read: 'Czytaj stronę na głos', stop: 'Zatrzymaj czytanie', reset: 'Przywróć ustawienia', close: 'Zamknij', nosp: 'Przeglądarka nie obsługuje mowy.'
  };
  var root = document.documentElement, KEY = 'a11y';
  var st = { fs: 100, hc: 0, ul: 0, rf: 0, ls: 0, nm: 0, sc: 0 };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (var k in st) if (k in sv) st[k] = sv[k]; } catch (e) {}
  if (!localStorage.getItem(KEY) && matchMedia('(prefers-contrast: more)').matches) st.hc = 1;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function apply() {
    ['hc', 'ul', 'rf', 'ls', 'nm', 'sc'].forEach(function (k) { root.classList.toggle('a11y-' + k, !!st[k]); });
    root.style.zoom = st.fs === 100 ? '' : (st.fs / 100);
    root.classList.toggle('a11y-big', st.fs >= 115 || !!st.rf || !!st.ls);
    var pct = document.getElementById('a11y-pct'); if (pct) pct.textContent = st.fs + '%';
    document.querySelectorAll('.a11y-panel [data-k]').forEach(function (b) { b.setAttribute('aria-pressed', st[b.dataset.k] ? 'true' : 'false'); });
  }
  apply();

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'a11y-btn'; btn.setAttribute('aria-label', L.open); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11y-panel');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="2"/><path d="M5 8.5l7 1.5 7-1.5M12 10v5M9 21l3-6 3 6"/></svg>';
  var p = document.createElement('div');
  p.id = 'a11y-panel'; p.className = 'a11y-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', L.title);
  p.innerHTML = '<h2>' + L.title + '</h2>' +
    '<div class="fs"><button type="button" id="a11y-minus" aria-label="' + L.minus + '">A−</button><b id="a11y-pct" aria-live="polite">100%</b><button type="button" id="a11y-plus" aria-label="' + L.plus + '">A+</button></div>' +
    '<div class="a11y-row"><button type="button" data-k="hc" aria-pressed="false">◐ ' + L.hc + '</button><button type="button" data-k="ul" aria-pressed="false">U̲ ' + L.ul + '</button>' +
    '<button type="button" data-k="rf" aria-pressed="false">Aa ' + L.rf + '</button><button type="button" data-k="ls" aria-pressed="false">↕ ' + L.ls + '</button>' +
    '<button type="button" data-k="nm" aria-pressed="false">⏸ ' + L.nm + '</button><button type="button" data-k="sc" aria-pressed="false">➤ ' + L.sc + '</button></div>' +
    '<button type="button" class="wide" id="a11y-read" aria-pressed="false" style="width:100%">🔊 ' + L.read + '</button>' +
    '<button type="button" class="reset" id="a11y-reset">↺ ' + L.reset + '</button>';
  document.body.appendChild(btn); document.body.appendChild(p);
  apply();

  function setOpen(o) {
    p.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (o) { var f = p.querySelector('button'); if (f) f.focus(); } else btn.focus();
  }
  btn.addEventListener('click', function () { setOpen(!p.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && p.classList.contains('open')) setOpen(false); });
  document.addEventListener('click', function (e) { if (p.classList.contains('open') && !p.contains(e.target) && !btn.contains(e.target)) { p.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  p.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]'); if (b) { st[b.dataset.k] = st[b.dataset.k] ? 0 : 1; save(); apply(); }
  });
  var steps = [100, 115, 130, 150];
  document.getElementById('a11y-plus').addEventListener('click', function () { var i = steps.indexOf(st.fs); st.fs = steps[Math.min(steps.length - 1, i < 0 ? 1 : i + 1)]; save(); apply(); });
  document.getElementById('a11y-minus').addEventListener('click', function () { var i = steps.indexOf(st.fs); st.fs = steps[Math.max(0, i < 0 ? 0 : i - 1)]; save(); apply(); });
  document.getElementById('a11y-reset').addEventListener('click', function () { st = { fs: 100, hc: 0, ul: 0, rf: 0, ls: 0, nm: 0, sc: 0 }; try { localStorage.removeItem(KEY); } catch (e) {} stopRead(); apply(); });

  // czytanie strony na głos (Web Speech API)
  var reading = false, rb = document.getElementById('a11y-read');
  function stopRead() { reading = false; if ('speechSynthesis' in window) speechSynthesis.cancel(); rb.setAttribute('aria-pressed', 'false'); rb.innerHTML = '🔊 ' + L.read; }
  rb.addEventListener('click', function () {
    if (!('speechSynthesis' in window)) { alert(L.nosp); return; }
    if (reading) { stopRead(); return; }
    var main = document.querySelector('main'); if (!main) return;
    var txt = main.innerText.replace(/\s+/g, ' ').trim();
    var parts = txt.match(/[^.!?]+[.!?]*/g) || [txt];
    reading = true; rb.setAttribute('aria-pressed', 'true'); rb.innerHTML = '⏹ ' + L.stop;
    speechSynthesis.cancel();
    parts.forEach(function (s, i) {
      var u = new SpeechSynthesisUtterance(s.trim()); u.lang = en ? 'en-GB' : 'pl-PL'; u.rate = 0.95;
      if (i === parts.length - 1) u.onend = stopRead;
      speechSynthesis.speak(u);
    });
  });
  addEventListener('pagehide', function () { if ('speechSynthesis' in window) speechSynthesis.cancel(); });
  if (location.hash === '#dostepnosc' || location.hash === '#accessibility') setOpen(true);
})();

/* kontakt: kopiowanie e-maila i zapis wizytówki (vCard) */
(function () {
  var en = (document.documentElement.lang || 'pl').slice(0, 2) === 'en';
  var T = en ? { copy: 'Copy', done: 'Copied ✓', vcf: 'Save contact (vCard)' } : { copy: 'Kopiuj', done: 'Skopiowano ✓', vcf: 'Zapisz kontakt (vCard)' };
  var mail = document.querySelector('a.mail[href^="mailto:"]');
  if (!mail) return;
  var addr = mail.getAttribute('href').replace('mailto:', '');
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'mbtn'; b.textContent = T.copy;
  b.setAttribute('aria-label', (en ? 'Copy e-mail address ' : 'Skopiuj adres e-mail ') + addr);
  b.addEventListener('click', function () {
    function ok() { b.textContent = T.done; b.classList.add('ok'); setTimeout(function () { b.textContent = T.copy; b.classList.remove('ok'); }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(ok, function () {});
    else { var t = document.createElement('textarea'); t.value = addr; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) {} t.remove(); }
  });
  mail.insertAdjacentElement('afterend', b);
  var tel = document.querySelector('a.mail.tel');
  var v = document.createElement('button');
  v.type = 'button'; v.className = 'mbtn vcf'; v.textContent = '📇 ' + T.vcf;
  v.addEventListener('click', function () {
    var card = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Kalksztejn;Mateusz;;;', 'FN:Mateusz Kalksztejn', 'TITLE:' + (en ? 'PHP, Java and Angular developer' : 'Programista PHP, Java i Angular'),
      'TEL;TYPE=CELL:+48519852122', 'EMAIL;TYPE=INTERNET:' + addr, 'URL:https://mateuszkalksztejn.pl/', 'END:VCARD'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([card], { type: 'text/vcard' }));
    a.download = 'Mateusz-Kalksztejn.vcf'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  (tel || mail).insertAdjacentElement('afterend', v);
})();

/* ===== animacje: wstrzymywanie poza ekranem i awaryjne odsłanianie sekcji ===== */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // animacje w pętli działają tylko tam, gdzie je widać (oszczędza baterię i płynność na telefonie)
  if (!reduce) {
    var heavy = document.querySelectorAll('.marq,.hero,.page-hero,section.alt,.tile,.case,.pr,.st,.plan,.steps,.bio-card,.cta-band,.cta-strip,.badge-rot,footer');
    var offIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('off', !e.isIntersecting); });
    }, { rootMargin: '160px 0px' });
    heavy.forEach(function (el) { offIo.observe(el); });
  }

  // przeglądarki bez animation-timeline: klasyczne odsłanianie przy przewijaniu
  var native = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!native && !reduce) {
    var items = document.querySelectorAll('.rv');
    if (!items.length) return;
    document.documentElement.classList.add('js-rv');
    var rvIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rvIo.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { rvIo.observe(el); });
  }
})();

/* ekrany dotykowe: efekty z najechania uruchamiane po wejściu elementu w ekran */
(function () {
  if (!('IntersectionObserver' in window) || !matchMedia('(hover: none)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { var t = e.target; setTimeout(function () { t.classList.add('seen'); }, 250); io.unobserve(t); }
    });
  }, { rootMargin: '0px 0px -18% 0px', threshold: 0.35 });
  document.querySelectorAll('.pr,.plan,.case').forEach(function (el) { io.observe(el); });
})();
