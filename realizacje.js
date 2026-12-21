(function () {
  var strips = document.querySelector('.real-strips');
  var gallery = document.getElementById('galeria');
  if (!strips || !gallery) return;
  var buttons = Array.prototype.slice.call(strips.querySelectorAll('.real-strip'));
  var tiles = gallery.querySelectorAll('[data-kat]');
  var title = gallery.querySelector('.real-title span');
  var count = gallery.querySelector('.real-title small');

  function pick(kind, scroll) {
    var btn = strips.querySelector('[data-rodzaj="' + kind + '"]');
    if (!btn) return;
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
    strips.classList.add('picked');
    tiles.forEach(function (t) { t.hidden = t.dataset.kat !== kind; });
    title.textContent = btn.querySelector('.real-name').textContent;
    count.textContent = btn.querySelector('.real-count').textContent.replace(/^0/, '') + ' ' + btn.querySelector('.real-unit').textContent;
    gallery.hidden = false;
    gallery.classList.remove('show');
    void gallery.offsetWidth;
    gallery.classList.add('show');
    history.replaceState(null, '', '#' + kind);
    if (scroll) gallery.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { pick(b.dataset.rodzaj, true); });
  });

  if (location.hash) pick(location.hash.slice(1), false);
  addEventListener('hashchange', function () { pick(location.hash.slice(1), true); });
})();
