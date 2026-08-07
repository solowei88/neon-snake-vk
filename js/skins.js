(function () {
  'use strict';

  var LIST = [
    { id: 'neon',    nameKey: 'skin.neon',    price: 0,   head: 'hsl(100,100%,66%)', body: 'hsl(150,100%,52%)', glow: 'rgba(0,255,170,0.7)' },
    { id: 'crimson', nameKey: 'skin.crimson', price: 100, head: '#ff8f8f',          body: '#e63946',           glow: 'rgba(255,90,90,0.7)' },
    { id: 'ocean',   nameKey: 'skin.ocean',   price: 150, head: '#7de3ff',          body: '#0288d1',           glow: 'rgba(90,200,255,0.7)' },
    { id: 'gold',    nameKey: 'skin.gold',    price: 250, head: '#fff3a0',          body: '#fbc02d',           glow: 'rgba(255,215,80,0.8)' },
    { id: 'galaxy',  nameKey: 'skin.galaxy',  price: 400, head: '#c9a2ff',          body: '#7c4dff',           glow: 'rgba(180,130,255,0.7)' },
    { id: 'rainbow', nameKey: 'skin.rainbow', price: 500, head: '#ffffff',          body: '',                  glow: 'rgba(255,255,255,0.7)' }
  ];

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return LIST[i];
    }
    return LIST[0];
  }

  function bodyColor(skin, index, length) {
    if (skin.id === 'rainbow') {
      var hue = 360 * (index / Math.max(length, 1));
      return 'hsl(' + hue + ', 100%, 60%)';
    }
    return skin.body;
  }

  window.Skins = {
    list: LIST,
    byId: byId,
    bodyColor: bodyColor
  };
})();
