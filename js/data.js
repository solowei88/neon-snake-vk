(function () {
  'use strict';

  var KEY = 'neon_snake_save_v2';

  var DEFAULTS = {
    coins: 0,
    best: 0,
    xp: 0,
    ownedSkins: ['neon'],
    activeSkin: 'neon',
    achievements: [],
    bonus: { lastDate: '', streak: 0 },
    ownedBg: ['dark'],
    activeBg: 'dark',
    onboarded: false,
    daily: {
      date: '',
      quests: [],
      progress: { apples: 0, best: 0, games: 0, bonuses: 0, teleport: 0 },
      claimed: []
    },
    weekly: {
      week: '',
      quests: [],
      progress: {},
      claimed: []
    },
    adCoins: { date: '', count: 0 },
    stats: {
      gamesPlayed: 0,
      totalApples: 0,
      totalBonuses: 0,
      questsDone: 0,
      usedRevive: 0,
      gamesByMode: {},
      lbSubmitted: 0,
      maxCombo: 0
    },
    mode: 'classic',
    difficulty: 'normal',
    lastAdAt: 0
  };

  var data;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return merge(DEFAULTS, parsed);
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULTS));
    }
  }

  function merge(base, extra) {
    var out = JSON.parse(JSON.stringify(base));
    if (!extra) return out;
    Object.keys(extra).forEach(function (k) {
      var v = extra[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && typeof out[k] === 'object' && !Array.isArray(out[k])) {
        out[k] = merge(out[k], v);
      } else {
        out[k] = v;
      }
    });
    return out;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  data = load();

  var PData = {
    get: function (k) {
      return data[k];
    },
    set: function (k, v) {
      data[k] = v;
      save();
    },
    addCoins: function (n) {
      data.coins += n;
      save();
    },
    spendCoins: function (n) {
      if (data.coins < n) return false;
      data.coins -= n;
      save();
      return true;
    },
    addStat: function (k, n) {
      data.stats[k] = (data.stats[k] || 0) + (n || 1);
      save();
    },
    getStat: function (k) {
      return data.stats[k] || 0;
    },
    addModeGame: function (mode) {
      data.stats.gamesByMode[mode] = (data.stats.gamesByMode[mode] || 0) + 1;
      save();
    },
    unlockAchievement: function (id) {
      if (data.achievements.indexOf(id) !== -1) return false;
      data.achievements.push(id);
      save();
      return true;
    },
    // XP и уровни: уровень L требует 100*(L-1)*L/2 суммарного XP
    xpForLevel: function (level) {
      return 100 * (level - 1) * level / 2;
    },
    levelOf: function (xp) {
      var l = 1;
      while (this.xpForLevel(l + 1) <= xp) l++;
      return l;
    },
    addXp: function (n) {
      if (!n) return null;
      var from = this.levelOf(data.xp);
      data.xp += n;
      var to = this.levelOf(data.xp);
      save();
      return { from: from, level: to, gained: to - from, xp: data.xp };
    },
    xpInfo: function () {
      var l = this.levelOf(data.xp);
      var start = this.xpForLevel(l);
      var next = this.xpForLevel(l + 1);
      return { level: l, have: data.xp - start, need: next - start, total: data.xp };
    },
    best: function (score) {
      if (score > data.best) {
        data.best = score;
        save();
        return true;
      }
      return false;
    },
    getSnapshot: function () {
      return JSON.parse(JSON.stringify(data));
    },
    resetTo: function (snap) {
      data = merge(DEFAULTS, snap);
      save();
    },
    setData: function (obj) {
      data = merge(data, obj);
      save();
    }
  };

  window.PData = PData;
})();
