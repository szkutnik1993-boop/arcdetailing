// Wspólne interakcje strony: wjazd sekcji, suwaki przed/po, mapa ładowana po przewinięciu. Bez bibliotek.
// menu na telefonie (hamburger)
(function () {
  var top = document.querySelector('.top'), btn = document.querySelector('[data-burger]');
  if (!top || !btn) return;
  function set(open) { top.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Zamknij menu' : 'Menu'); }
  btn.addEventListener('click', function () { set(!top.classList.contains('open')); });
  top.addEventListener('click', function (e) { if (e.target.closest('.nav a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) set(false); });
})();
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function onView(el, cb, opts) {
    if (!hasIO) return cb();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); cb(); } }); }, opts || { threshold: 0.3 });
    io.observe(el);
  }

  // sekcje wjeżdżają raz
  var rv = $$('.rv');
  if (reduce || !hasIO) rv.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  }

  // suwaki przed/po (przeciąganie palcem/myszą, klawiatura) + jednorazowa podpowiedź ruchem
  $$('.ba').forEach(function (ba, i) {
    var rng = ba.querySelector('input');
    var set = function (v) { ba.style.setProperty('--pos', v + '%'); };
    rng.addEventListener('input', function () { ba.dataset.touched = '1'; set(rng.value); });
    if (reduce) return;
    // przy wejściu w widok: raz w lewo i w prawo, potem tylko ręcznie
    onView(ba, function () {
      var t0 = performance.now() + (i % 3) * 180;
      (function anim(t) {
        if (ba.dataset.touched) return;
        var k = Math.max(0, Math.min(1, (t - t0) / 2200)), v = 50 - Math.sin(k * Math.PI * 2) * 30;
        rng.value = v; set(v);
        if (k < 1) requestAnimationFrame(anim);
      })(performance.now());
    }, { threshold: 0.55 });
  });

  // animacje „na żywo” (refleks w hero, telefon) ruszają po pierwszym ruchu użytkownika – szybsze pierwsze wyświetlenie
  var live = false, onLive = [];
  function goLive() { if (live || reduce) return; live = true; document.documentElement.classList.add('live'); onLive.forEach(function (f) { f(); }); ['scroll', 'pointermove', 'touchstart', 'keydown', 'wheel'].forEach(function (ev) { removeEventListener(ev, goLive); }); }
  ['scroll', 'pointermove', 'touchstart', 'keydown', 'wheel'].forEach(function (ev) { addEventListener(ev, goLive, { passive: true }); });

  // „Jak wygląda wizyta”: ekran telefonu co ~3 s, aktywny krok na złoto, na końcu powiadomienie push
  var jr = document.querySelector('[data-journey]');
  if (jr) {
    var scr = $$('.pd-scr'), steps = $$('li', jr), push = document.querySelector('[data-push]'), cur = 0, timer = null, vis = false, pushT = null;
    var show = function (n) {
      cur = (n + scr.length) % scr.length;
      scr.forEach(function (s, k) { s.classList.toggle('on', k === cur); });
      steps.forEach(function (s, k) { s.classList.toggle('on', k === cur); });
      clearTimeout(pushT); push.classList.remove('show');
      if (cur === scr.length - 1) pushT = setTimeout(function () { push.classList.add('show'); }, reduce ? 0 : 500);
    };
    var play = function () { clearInterval(timer); timer = null; if (live && vis && !document.hidden) timer = setInterval(function () { show(cur + 1); }, 3000); };
    steps.forEach(function (s, k) { s.addEventListener('click', function () { show(k); play(); }); });
    document.addEventListener('visibilitychange', play);
    onLive.push(play);
    if (hasIO) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; play(); }, { threshold: 0.35 }).observe(jr.parentNode);
  }

  // lampa inspekcyjna: palec/kursor jak latarka; przełącznik przed/po; raz krótki „przelot” lampy po wejściu w widok
  var lamp = document.querySelector('[data-lamp]');
  if (lamp) {
    var setL = function (x, y) { lamp.style.setProperty('--x', x + '%'); lamp.style.setProperty('--y', y + '%'); };
    var fromEv = function (e) { var r = lamp.getBoundingClientRect(), pt = e.touches ? e.touches[0] : e; setL(Math.max(0, Math.min(100, ((pt.clientX - r.left) / r.width) * 100)), Math.max(0, Math.min(100, ((pt.clientY - r.top) / r.height) * 100))); lamp.dataset.touched = '1'; };
    lamp.addEventListener('pointermove', fromEv);
    lamp.addEventListener('touchmove', function (e) { fromEv(e); e.preventDefault(); }, { passive: false });
    $$('[data-lamp-state]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var po = bt.getAttribute('data-lamp-state') === 'po';
        $$('[data-lamp-state]').forEach(function (x) { x.setAttribute('aria-pressed', x === bt); });
        $$('[data-lamp-img]').forEach(function (im) { im.src = '/img/realizacje/korekta-czarnego-lakieru-' + (po ? 'po' : 'przed') + '-900.webp'; });
        document.querySelector('[data-lamp-tag]').textContent = po ? 'PO KOREKCIE' : 'PRZED KOREKTĄ';
      });
    });
    if (!reduce) onView(lamp, function () {
      var t0 = performance.now();
      (function fly(t) {
        if (lamp.dataset.touched) return;
        var k = Math.min(1, (t - t0) / 2600);
        setL(50 + Math.sin(k * Math.PI * 2) * 32, 45 + Math.sin(k * Math.PI * 4) * 18);
        if (k < 1) requestAnimationFrame(fly);
      })(t0);
    }, { threshold: 0.5 });
  }

  // krople wody i paski trwałości – startują po wejściu w widok
  $$('[data-beads], [data-bars]').forEach(function (el) { if (reduce) el.classList.add('go'); else onView(el, function () { el.classList.add('go'); }, { threshold: 0.35 }); });

  // liczniki („do 5 lat ochrony”)
  $$('[data-count]').forEach(function (el) {
    var to = +el.getAttribute('data-count');
    if (reduce) return;
    el.textContent = '0';
    onView(el, function () {
      var t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    }, { threshold: 0.8 });
  });

  // mapa (OpenStreetMap) – ładowana dopiero, gdy sekcja jest blisko
  $$('[data-map]').forEach(function (m) {
    onView(m, function () {
      var f = document.createElement('iframe');
      f.src = m.getAttribute('data-map');
      f.title = 'Mapa: Arcelin koło Płońska i okolice';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer';
      m.appendChild(f);
    }, { rootMargin: '300px 0px' });
  });
})();
