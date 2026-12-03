/* mateuszkalksztejn.pl: ruch i drobne interakcje na podstronach (usługi, blog, polityka prywatności, 404, wersja EN).
   Ładowany po site.js. Bez zależności. Style: /podstrony.css. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function nm() { return root.classList.contains('a11y-nm'); }       // tryb "Zatrzymaj animacje" z panelu dostępności
  var PL = (root.lang || 'pl').slice(0, 2) !== 'en';
  var T = PL ? { toc: 'Spis treści', top: 'Wróć na górę strony' } : { toc: 'Contents', top: 'Back to top' };
  function el(tag, cls) { var e = doc.createElement(tag); if (cls) e.className = cls; return e; }

  /* ---------- 404: ścieżka wpisywana jak w terminalu ---------- */
  var pth = doc.getElementById('pj-path');
  if (pth) {
    var path = location.pathname + location.search;
    if (path.length > 48) path = path.slice(0, 47) + '…';
    pth.textContent = 'curl -I ' + path + '  # 404';
  }

  /* ---------- tytuł podstrony wjeżdża słowo po słowie ---------- */
  var h1 = doc.querySelector('.page-hero h1');
  if (h1 && !reduce && !nm() && h1.children.length === 0) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.textContent = '';
    words.forEach(function (w, i) {
      var s = el('span'); s.textContent = w; s.style.setProperty('--w', i);
      h1.appendChild(s);
      if (i < words.length - 1) h1.appendChild(doc.createTextNode(' '));
    });
    h1.classList.add('pj-hw');
  }

  /* ---------- strzałki → w przyciskach i linkach dostają własny element (przesuwają się po najechaniu / dotknięciu) ---------- */
  doc.querySelectorAll('.btn,.post-more').forEach(function (a) {
    var n = a.lastChild;
    if (!n || n.nodeType !== 3 || !/\s→\s*$/.test(n.nodeValue)) return;
    n.nodeValue = n.nodeValue.replace(/\s*→\s*$/, ' ');
    var s = el('span', 'pj-arr'); s.setAttribute('aria-hidden', 'true'); s.textContent = '→';
    a.appendChild(s);
  });

  /* ---------- pasek postępu czytania + przycisk "do góry" ---------- */
  var is404 = doc.body.classList.contains('pj-404');
  var bar = el('div', 'pj-prog'); bar.setAttribute('aria-hidden', 'true');
  if (!is404) doc.body.appendChild(bar);
  var post = doc.querySelector('.post');
  var topBtn = null, topRing = null, RING = 132;
  if (!is404) {
    topBtn = el('button', 'pj-top'); topBtn.type = 'button'; topBtn.setAttribute('aria-label', T.top);
    topBtn.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="tr" cx="24" cy="24" r="21"/><circle class="bar" cx="24" cy="24" r="21"/></svg>' +
      '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    doc.body.appendChild(topBtn);
    topRing = topBtn.querySelector('.bar');
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: (reduce || nm()) ? 'auto' : 'smooth' });
    });
  }

  /* ---------- spis treści wpisu z podświetlaniem aktywnego nagłówka ---------- */
  var toc = null, tocOl = null, tocW = null, tocCur = null, tocLis = [], heads = [], tocIdx = -2;
  function slug(s) {
    return s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  if (post) {
    heads = [].slice.call(post.children).filter(function (e) { return e.tagName === 'H2'; });
    var wrap = post.parentNode;
    if (heads.length >= 3 && wrap) {
      heads.forEach(function (h) { if (!h.id) h.id = slug(h.textContent) || ('sekcja-' + Math.random().toString(36).slice(2, 7)); });
      toc = el('nav', 'pj-toc'); toc.setAttribute('aria-label', T.toc);
      var btn = el('button', 'pj-toc-t'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'pj-toc-w');
      btn.innerHTML = '<span class="pj-toc-k">' + T.toc + '</span><span class="pj-cur"></span><i class="pj-chev" aria-hidden="true"></i>';
      tocCur = btn.querySelector('.pj-cur');
      var d = el('div', 'pj-toc-k pj-toc-d'); d.textContent = T.toc;
      tocW = el('div', 'pj-toc-w'); tocW.id = 'pj-toc-w';
      tocOl = el('ol', 'pj-toc-l');
      heads.forEach(function (h, i) {
        var li = el('li'); li.style.setProperty('--i', i);
        var a = el('a'); a.href = '#' + h.id; a.textContent = h.textContent;
        li.appendChild(a); tocOl.appendChild(li); tocLis.push(li);
      });
      tocW.appendChild(tocOl);
      toc.appendChild(btn); toc.appendChild(d); toc.appendChild(tocW);
      wrap.insertBefore(toc, post);
      wrap.classList.add('pj-has-toc');
      btn.addEventListener('click', function () {
        var o = !toc.classList.contains('open');
        toc.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      });
      tocOl.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) { toc.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
      });
    } else {
      post.classList.add('pj-nt');
    }
  }
  function setActive(i) {
    if (!toc || i === tocIdx) return;
    tocIdx = i;
    tocLis.forEach(function (li, j) {
      li.classList.toggle('on', j === i);
      var a = li.firstChild; if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (i < 0) { tocOl.classList.remove('has'); tocCur.textContent = ''; return; }
    var li = tocLis[i];
    tocOl.style.setProperty('--y', li.offsetTop + 'px');
    tocOl.style.setProperty('--h', li.offsetHeight + 'px');
    tocOl.classList.add('has');
    tocCur.textContent = heads[i].textContent;
    // spis dłuższy niż okno (komputer): utrzymaj aktywną pozycję w widoku
    if (tocW.scrollHeight > tocW.clientHeight + 4) {
      var t = li.offsetTop, h = li.offsetHeight;
      if (t < tocW.scrollTop + 8 || t + h > tocW.scrollTop + tocW.clientHeight - 8) {
        tocW.scrollTo({ top: Math.max(0, t - tocW.clientHeight / 2), behavior: (reduce || nm()) ? 'auto' : 'smooth' });
      }
    }
  }

  /* ---------- jedna pętla przewijania (rAF) dla paska, przycisku i spisu ---------- */
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.pageYOffset, vh = window.innerHeight, dh = root.scrollHeight;
    var page = dh > vh ? Math.max(0, Math.min(1, y / (dh - vh))) : 0;
    var p = page;
    if (post) { var r = post.getBoundingClientRect(); p = Math.max(0, Math.min(1, (vh * 0.5 - r.top) / r.height)); }
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    bar.classList.toggle('done', p >= 0.995);
    if (topBtn) {
      topBtn.classList.toggle('show', y > 650 && y + vh < dh - 180);   // przy samym dole jest link "Do góry" w stopce
      topRing.style.strokeDashoffset = (RING * (1 - page)).toFixed(1);
    }
    if (toc) {
      var line = 150, cur = -1;
      for (var i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top <= line) cur = i; else break; }
      setActive(cur);
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  frame();

  /* ---------- ripple pod palcem / kursorem na przyciskach ---------- */
  doc.addEventListener('pointerdown', function (e) {
    if (reduce || nm() || e.button > 0 || !doc.body.animate) return;
    var b = e.target.closest && e.target.closest('.btn');
    if (!b) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    var s = el('span', 'pj-rip'); s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s);
    var an = s.animate([{ transform: 'scale(0)', opacity: 0.28 }, { transform: 'scale(1)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    an.onfinish = function () { s.remove(); };
  }, { passive: true });

  /* ---------- poświata za kursorem na kartach wpisów (komputer) ---------- */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    doc.querySelectorAll('.post-card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  /* ---------- zamiennik odsłaniania przy przewijaniu (przeglądarki bez animation-timeline) ---------- */
  var native = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!native && !reduce && !nm() && 'IntersectionObserver' in window) {
    // ta sama lista co w podstrony.css (sekcja "odsłanianie przy przewijaniu")
    var sel = '.two h2,.wrap>h2,.prose>h2,.prose>p,.prose>ul,.faq details,.post>p,.post>ul,.post>ol,.post>h2,.post>h3,.post>pre,.post-cta,.post-see,.post-list>li,.inne li';
    var vh0 = window.innerHeight, list = [];
    doc.querySelectorAll(sel).forEach(function (e) {
      if (e.getBoundingClientRect().top < vh0 * 0.92) return;       // to, co już widać na starcie, nie znika
      e.classList.add('pj-r'); list.push(e);
    });
    if (list.length) {
      root.classList.add('pj-js');
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (x) {
          if (!x.isIntersecting) return;
          var t = x.target;
          t.classList.add('in'); io.unobserve(t);
          setTimeout(function () { t.classList.remove('pj-r', 'in'); }, 900);   // po wejściu oddajemy elementowi jego własne przejścia
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      list.forEach(function (e) { io.observe(e); });
    }
  }
})();
