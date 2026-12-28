/* thill.design · studio home: shop filters, and the hero mark drawn with stars */
(function () {
  /* language switch: slide the light across, then go */
  document.querySelectorAll('.langsw').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      if (ev.metaKey || ev.ctrlKey || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      ev.preventDefault(); a.classList.add('go'); setTimeout(function () { location.href = a.href; }, 380);
    });
  });
  /* category filter */
  var chips = document.querySelectorAll('.fchip'), cards = document.querySelectorAll('.pcard');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.toggle('on', x === c); });
      var cat = c.dataset.cat;
      cards.forEach(function (p) { p.hidden = !(cat === 'all' || p.dataset.cats === 'all' || (' ' + p.dataset.cats + ' ').indexOf(' ' + cat + ' ') > -1); });
    });
  });

})();
