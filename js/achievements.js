(function () {
  'use strict';

  var LIST = [
    { id: 'first',   icon: '🍎', nameKey: 'ach.first',   descKey: 'ach.first.desc',   reward: 10,  check: function (s) { return s.stats.totalApples >= 1; } },
    { id: 'a50',     icon: '🍏', nameKey: 'ach.a50',     descKey: 'ach.a50.desc',     reward: 50,  check: function (s) { return s.stats.totalApples >= 50; } },
    { id: 'a200',    icon: '🌳', nameKey: 'ach.a200',    descKey: 'ach.a200.desc',    reward: 150, check: function (s) { return s.stats.totalApples >= 200; } },
    { id: 's30',     icon: '🔥', nameKey: 'ach.s30',     descKey: 'ach.s30.desc',     reward: 30,  check: function (s) { return s.best >= 30; } },
    { id: 's80',     icon: '⚡', nameKey: 'ach.s80',     descKey: 'ach.s80.desc',     reward: 80,  check: function (s) { return s.best >= 80; } },
    { id: 's150',    icon: '👑', nameKey: 'ach.s150',    descKey: 'ach.s150.desc',    reward: 200, check: function (s) { return s.best >= 150; } },
    { id: 'rich',    icon: '💰', nameKey: 'ach.rich',    descKey: 'ach.rich.desc',    reward: 100, check: function (s) { return s.coins >= 500; } },
    { id: 'shop',    icon: '🛍️', nameKey: 'ach.shop',    descKey: 'ach.shop.desc',    reward: 100, check: function (s) { return s.ownedSkins.length >= 4; } },
    { id: 'quests',  icon: '📋', nameKey: 'ach.quests',  descKey: 'ach.quests.desc',  reward: 100, check: function (s) { return s.stats.questsDone >= 5; } },
    { id: 'bonus',   icon: '✨', nameKey: 'ach.bonus',   descKey: 'ach.bonus.desc',   reward: 80,  check: function (s) { return s.stats.totalBonuses >= 10; } },
    { id: 'revive',  icon: '💫', nameKey: 'ach.revive',  descKey: 'ach.revive.desc',  reward: 50,  check: function (s) { return s.stats.usedRevive >= 1; } },
    { id: 'teleport', icon: '🌀', nameKey: 'ach.teleport', descKey: 'ach.teleport.desc', reward: 60, check: function (s) { return (s.stats.gamesByMode.teleport || 0) >= 5; } },
    { id: 'streak7',  icon: '📅', nameKey: 'ach.streak7',  descKey: 'ach.streak7.desc',  reward: 150, check: function (s) { return (s.bonus.streak || 0) >= 7; } },
    { id: 'classic10', icon: '🐍', nameKey: 'ach.classic10', descKey: 'ach.classic10.desc', reward: 60, check: function (s) { return (s.stats.gamesByMode.classic || 0) >= 10; } },
    { id: 'chase5',   icon: '🏃', nameKey: 'ach.chase5',   descKey: 'ach.chase5.desc',   reward: 60, check: function (s) { return (s.stats.gamesByMode.chase || 0) >= 5; } },
    { id: 'time5',    icon: '⏱️', nameKey: 'ach.time5',    descKey: 'ach.time5.desc',    reward: 60, check: function (s) { return (s.stats.gamesByMode.time || 0) >= 5; } },
    { id: 'soft5',    icon: '🧱', nameKey: 'ach.soft5',    descKey: 'ach.soft5.desc',    reward: 60, check: function (s) { return (s.stats.gamesByMode.soft || 0) >= 5; } },
    { id: 'combo5',   icon: '⚡', nameKey: 'ach.combo5',   descKey: 'ach.combo5.desc',   reward: 40,  check: function (s) { return (s.stats.maxCombo || 0) >= 5; } },
    { id: 'combo10',  icon: '🔥', nameKey: 'ach.combo10',  descKey: 'ach.combo10.desc',  reward: 100, check: function (s) { return (s.stats.maxCombo || 0) >= 10; } },
    { id: 'rich2',    icon: '🏦', nameKey: 'ach.rich2',    descKey: 'ach.rich2.desc',    reward: 200, check: function (s) { return s.coins >= 2000; } },
    { id: 'a500',     icon: '🍒', nameKey: 'ach.a500',     descKey: 'ach.a500.desc',     reward: 300, check: function (s) { return s.stats.totalApples >= 500; } },
    { id: 'lvl10',    icon: '⭐', nameKey: 'ach.lvl10',    descKey: 'ach.lvl10.desc',    reward: 200, check: function (s) { return PData.levelOf(s.xp || 0) >= 10; } }
  ];

  // Проверяет достижения и выдаёт награды за новые
  function checkAll() {
    var snap = PData.getSnapshot();
    var granted = [];
    LIST.forEach(function (a) {
      if (snap.achievements.indexOf(a.id) !== -1) return;
      try {
        if (a.check(snap)) {
          if (PData.unlockAchievement(a.id)) {
            PData.addCoins(a.reward);
            granted.push(a);
          }
        }
      } catch (e) {}
    });
    return granted;
  }

  window.Achievements = {
    list: LIST,
    checkAll: checkAll
  };
})();
