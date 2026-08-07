(function () {
  'use strict';

  var REWARD = 40;

  var POOL = [
    { id: 'q_apples',   nameKey: 'q_apples',   descKey: 'q_apples.desc',   target: 20, stat: 'apples',  reward: REWARD },
    { id: 'q_score',    nameKey: 'q_score',    descKey: 'q_score.desc',    target: 50, stat: 'best',  reward: REWARD },
    { id: 'q_games',    nameKey: 'q_games',    descKey: 'q_games.desc',    target: 3,  stat: 'games',  reward: REWARD },
    { id: 'q_bonus',    nameKey: 'q_bonus',    descKey: 'q_bonus.desc',    target: 2,  stat: 'bonuses', reward: REWARD },
    { id: 'q_teleport', nameKey: 'q_teleport', descKey: 'q_teleport.desc', target: 1, stat: 'teleport', reward: REWARD }
  ];

  var WEEK_REWARD = 150;

  var WEEK_POOL = [
    { id: 'w_apples',  nameKey: 'w_apples',  descKey: 'w_apples.desc',  target: 100, stat: 'apples',  reward: 150 },
    { id: 'w_games',   nameKey: 'w_games',   descKey: 'w_games.desc',   target: 15,  stat: 'games',   reward: 150 },
    { id: 'w_best',    nameKey: 'w_best',    descKey: 'w_best.desc',    target: 100, stat: 'best',  reward: 200 },
    { id: 'w_bonuses', nameKey: 'w_bonuses', descKey: 'w_bonuses.desc', target: 10,  stat: 'bonuses', reward: 150 },
    { id: 'w_modes',   nameKey: 'w_modes',   descKey: 'w_modes.desc',   target: 5,   stat: 'modes',   reward: 200 },
    { id: 'w_combo',   nameKey: 'w_combo',   descKey: 'w_combo.desc',   target: 10,  stat: 'combo',   reward: 200 }
  ];

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function weekKey() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    var week = Math.ceil(((d - new Date(d.getFullYear(), 0, 4)) / 86400000 + 1) / 7);
    return d.getFullYear() + '-W' + week;
  }

  function shuffle(arr) {
    var pool = arr.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i];
      pool[i] = pool[j];
      pool[j] = t;
    }
    return pool;
  }

  // Обновляет список заданий на текущий день, если нужно
  function ensureDaily() {
    var daily = PData.get('daily');
    if (daily.date === today()) return;

    var picked = shuffle(POOL).slice(0, 3).map(function (q) {
      return { id: q.id, target: q.target };
    });

    PData.set('daily', {
      date: today(),
      quests: picked,
      progress: { apples: 0, best: 0, games: 0, bonuses: 0, teleport: 0 },
      claimed: []
    });
  }

  // Обновляет список недельных заданий, если нужно
  function ensureWeekly() {
    var weekly = PData.get('weekly');
    if (weekly.week === weekKey()) return;

    var picked = shuffle(WEEK_POOL).slice(0, 2).map(function (q) {
      return { id: q.id, target: q.target };
    });

    PData.set('weekly', {
      week: weekKey(),
      quests: picked,
      progress: {},
      claimed: []
    });
  }

  function byId(id) {
    for (var i = 0; i < POOL.length; i++) {
      if (POOL[i].id === id) return POOL[i];
    }
    for (var j = 0; j < WEEK_POOL.length; j++) {
      if (WEEK_POOL[j].id === id) return WEEK_POOL[j];
    }
    return null;
  }

  function buildList(period, defs) {
    return period.quests.map(function (q) {
      var def = defs[q.id] || byId(q.id);
      var prog = period.progress[def.stat] || 0;
      return {
        id: q.id,
        nameKey: def.nameKey,
        descKey: def.descKey,
        target: q.target,
        reward: def.reward,
        progress: Math.min(prog, q.target),
        done: prog >= q.target,
        claimed: period.claimed.indexOf(q.id) !== -1
      };
    });
  }

  function getList() {
    ensureDaily();
    return buildList(PData.get('daily'), {});
  }

  function getWeeklyList() {
    ensureWeekly();
    var byIdMap = {};
    WEEK_POOL.forEach(function (q) { byIdMap[q.id] = q; });
    return buildList(PData.get('weekly'), byIdMap);
  }

  function progressApply(periodKey, fn) {
    ensureDaily();
    ensureWeekly();
    var d = PData.get('daily');
    var w = PData.get('weekly');
    var changed = false;
    if (d.progress[periodKey] !== undefined) {
      d.progress[periodKey] = fn(d.progress[periodKey] || 0);
      changed = true;
    }
    // weekly.progress может не содержать ключа (старые сохранения) — создаём на лету
    if (w.progress[periodKey] === undefined) w.progress[periodKey] = 0;
    w.progress[periodKey] = fn(w.progress[periodKey]);
    changed = true;
    if (changed) {
      PData.set('daily', d);
      PData.set('weekly', w);
    }
  }

  // Увеличивает прогресс по конкретной статистике (apples, best, games, bonuses, teleport)
  function addProgress(stat, amount) {
    progressApply(stat, function (v) { return v + (amount || 1); });
  }

  // Устанавливает значение как максимум (для очков за игру)
  function setProgress(stat, value) {
    progressApply(stat, function (v) { return Math.max(v, value); });
  }

  function claimPeriod(periodKey, id, reward) {
    ensureDaily();
    ensureWeekly();
    var d = PData.get('daily');
    var w = PData.get('weekly');
    var period = periodKey === 'weekly' ? w : d;
    if (period.claimed.indexOf(id) !== -1) return false;
    var q = null;
    for (var i = 0; i < period.quests.length; i++) {
      if (period.quests[i].id === id) q = period.quests[i];
    }
    if (!q) return false;
    var def = byId(id);
    if ((period.progress[def.stat] || 0) < q.target) return false;
    period.claimed.push(id);
    PData.set(periodKey === 'weekly' ? 'weekly' : 'daily', period);
    PData.addCoins(reward);
    PData.addStat('questsDone', 1);
    return true;
  }

  function claim(id) {
    var daily = PData.get('daily');
    var dailyIds = daily.quests.map(function (q) { return q.id; });
    if (dailyIds.indexOf(id) !== -1) {
      return claimPeriod('daily', id, REWARD);
    }
    var weekly = PData.get('weekly');
    var weeklyIds = weekly.quests.map(function (q) { return q.id; });
    if (weeklyIds.indexOf(id) !== -1) {
      return claimPeriod('weekly', id, WEEK_REWARD);
    }
    return false;
  }

  window.Quests = {
    getList: getList,
    getWeeklyList: getWeeklyList,
    addProgress: addProgress,
    setProgress: setProgress,
    claim: claim,
    ensureDaily: ensureDaily,
    ensureWeekly: ensureWeekly
  };
})();
