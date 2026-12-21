(function () {
  var buttons = document.querySelectorAll('[data-filtr]');
  var items = document.querySelectorAll('[data-kat]');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.filtr;
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      items.forEach(function (i) { i.hidden = k !== '*' && i.dataset.kat !== k; });
    });
  });
})();
