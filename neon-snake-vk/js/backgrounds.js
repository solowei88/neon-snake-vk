(function () {
  'use strict';

  var LIST = [
    { id: 'dark',   nameKey: 'bg.dark',   price: 0,   css: 'linear-gradient(180deg, #101728, #0d1322)',                 grid: 'rgba(120, 200, 255, 0.05)' },
    { id: 'space',  nameKey: 'bg.space',  price: 100, css: 'radial-gradient(ellipse at 50% 25%, #1c2b5e, #0a0e1a 75%)',   grid: 'rgba(160, 180, 255, 0.08)' },
    { id: 'neon',   nameKey: 'bg.neon',   price: 150, css: 'linear-gradient(180deg, #0a241f, #0d1322)',                 grid: 'rgba(0, 255, 170, 0.08)' },
    { id: 'sunset', nameKey: 'bg.sunset', price: 200, css: 'linear-gradient(180deg, #2e1622, #0d1322)',                 grid: 'rgba(255, 150, 120, 0.08)' },
    { id: 'matrix', nameKey: 'bg.matrix', price: 300, css: 'linear-gradient(180deg, #04150a, #081a0c)',                 grid: 'rgba(0, 255, 120, 0.06)' }
  ];

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return LIST[i];
    }
    return LIST[0];
  }

  window.Backgrounds = {
    list: LIST,
    byId: byId
  };
})();
