(function () {
  var box = document.querySelector('.lightbox');
  if (!box) return;
  var img = box.querySelector('img');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.lightbox-tile'));
  var current = 0;

  function visible() { return tiles.filter(function (t) { return !t.hidden; }); }

  function show(tile) {
    current = visible().indexOf(tile);
    img.src = tile.getAttribute('href');
    img.alt = tile.querySelector('img').alt;
  }

  function step(d) {
    var list = visible();
    show(list[(current + d + list.length) % list.length]);
  }

  tiles.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      show(t);
      box.showModal();
    });
  });

  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lb-prev').addEventListener('click', function () { step(-1); });
  box.querySelector('.lb-next').addEventListener('click', function () { step(1); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
})();
