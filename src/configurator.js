// Konfigurator wyceny: auto → usługi → dodatki → pakiet. Ostatni krok przekazuje pakiet do rezerwacji w DetailDesk.
// Funkcje quote/toggle/bookingHref/zl wstawia build (src/pricing.mjs), dane – window.ARC.
(function () {
  var D = window.ARC, root = document.querySelector('[data-cfg]');
  if (!D || !root) return;
  var S = { step: 1, sizeId: 'sedan', serviceIds: [], addonIds: [], make: '', model: '' };
  var steps = Array.prototype.slice.call(root.querySelectorAll('.cfg-step'));
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };

  function render() {
    var q = quote(S, D);
    steps.forEach(function (el, i) { el.classList.toggle('on', i + 1 === S.step); });
    $('[data-stepno]').textContent = 'Krok ' + S.step + ' z ' + steps.length;
    $('[data-steptitle]').textContent = steps[S.step - 1].getAttribute('data-title');
    $('.bar i').style.width = (S.step / steps.length) * 100 + '%';
    $$('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-size') === S.sizeId); });
    $$('[data-svc]').forEach(function (b) {
      var id = b.getAttribute('data-svc'), s = D.SERVICES.filter(function (x) { return x.id === id; })[0];
      b.setAttribute('aria-pressed', S.serviceIds.indexOf(id) >= 0);
      b.querySelector('.p').textContent = 'od ' + zl(roundTo(s.price * q.size.mult));
    });
    $$('[data-addon]').forEach(function (b) { b.setAttribute('aria-pressed', S.addonIds.indexOf(b.getAttribute('data-addon')) >= 0); });
    // podsumowanie
    var ul = document.querySelector('[data-sum]');
    ul.innerHTML = q.lines.length
      ? q.lines.map(function (l) { return '<li><span>' + l.name + '</span><span>' + zl(l.price) + '</span></li>'; }).join('')
      : '<li class="empty">Wybierz usługi – cena pojawi się tutaj.</li>';
    document.querySelector('[data-sum-size]').textContent = q.size.name + (S.make || S.model ? ' · ' + (S.make + ' ' + S.model).trim() : '');
    document.querySelector('[data-total]').textContent = q.lines.length ? 'od ' + zl(q.total) : '–';
    // nawigacja
    var next = $('[data-next]'), back = $('[data-back]');
    back.style.visibility = S.step > 1 ? 'visible' : 'hidden';
    next.style.display = S.step < steps.length ? '' : 'none';
    next.disabled = S.step === 2 && !S.serviceIds.length;
    next.textContent = S.step === 3 ? (S.addonIds.length ? 'Dalej →' : 'Pomiń dodatki →') : 'Dalej →';
    // ostatni krok: rezerwacja z pakietem + WhatsApp
    var book = document.querySelector('[data-book]');
    book.href = bookingHref(D.BOOKING_URL, S, D);
    var wa = 'Cześć ARC Detailing, interesuje mnie pakiet: ' + q.lines.map(function (l) { return l.name; }).join(' + ') +
      ' (' + q.size.name + ((S.make || S.model) ? ', ' + (S.make + ' ' + S.model).trim() : '') + '). Wycena orientacyjna od ' + q.total + ' zł.';
    document.querySelector('[data-wa]').href = D.WA_BASE + '?text=' + encodeURIComponent(wa);
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-size')) S.sizeId = b.getAttribute('data-size');
    else if (b.hasAttribute('data-svc')) S.serviceIds = toggle(S.serviceIds, b.getAttribute('data-svc'), D.SERVICES);
    else if (b.hasAttribute('data-addon')) S.addonIds = toggle(S.addonIds, b.getAttribute('data-addon'), D.ADDONS);
    else if (b.hasAttribute('data-next')) { S.step = Math.min(steps.length, S.step + 1); scrollTop(); }
    else if (b.hasAttribute('data-back')) { S.step = Math.max(1, S.step - 1); scrollTop(); }
    else return;
    render();
  });
  root.addEventListener('input', function (e) {
    if (e.target.name === 'make') S.make = e.target.value;
    if (e.target.name === 'model') S.model = e.target.value;
    render();
  });
  function scrollTop() {
    var top = root.getBoundingClientRect().top;
    if (top < 0) root.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  // „Dopasuj w konfiguratorze” przy pakietach: zaznacz usługi pakietu i przejdź do kroku usług
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pack]');
    if (!b) return;
    S.serviceIds = b.getAttribute('data-pack').split(',').filter(function (id) { return D.SERVICES.some(function (s) { return s.id === id; }); });
    S.step = 2;
    render();
    root.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  // usługa wybrana z podstrony (np. /#wycena?usluga=one-step) – od razu zaznaczona
  var pre = (location.hash.split('?')[1] || '').match(/usluga=([a-z-]+)/);
  if (pre && D.SERVICES.some(function (s) { return s.id === pre[1]; })) S.serviceIds = [pre[1]];
  render();
})();
