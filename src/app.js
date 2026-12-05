// Wspólne interakcje strony: wjazd sekcji, suwaki przed/po, mapa ładowana po przewinięciu. Bez bibliotek.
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
    if (reduce || i > 0) return;
    onView(ba, function () {
      var t0 = performance.now();
      (function anim(t) {
        if (ba.dataset.touched) return;
        var k = Math.min(1, (t - t0) / 1600), v = 50 + Math.sin(k * Math.PI * 2) * 18;
        rng.value = v; set(v);
        if (k < 1) requestAnimationFrame(anim);
      })(t0);
    }, { threshold: 0.6 });
  });

  // przyklejony „Zarezerwuj termin” (telefon) – chowa się przy stopce
  var sticky = document.querySelector('[data-sticky]'), foot = document.querySelector('footer');
  if (sticky && foot && hasIO) new IntersectionObserver(function (es) { sticky.classList.toggle('hide', es[0].isIntersecting); }).observe(foot);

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
