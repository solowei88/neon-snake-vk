(function () {
  'use strict';

  // ---------- Константы ----------
  var COLS = 20;
  var ROWS = 20;
  var BASE_SPEED = 130;
  var MIN_SPEED = 65;
  var SPEED_STEP = 3;
  var TIME_LIMIT_MS = 60000;
  var BONUS_CHANCE = 0.18;
  var BONUS_GUARANTEE = 8;

  var EFFECT_SLOW = 10000;
  var EFFECT_SHIELD = 8000;
  var EFFECT_MULTI = 10000;
  var REVIVE_SHIELD = 3000;

  var MODES = [
    { id: 'classic',  icon: '🐍', nameKey: 'mode.classic',   descKey: 'mode.classic.desc' },
    { id: 'teleport', icon: '🌀', nameKey: 'mode.teleport',  descKey: 'mode.teleport.desc' },
    { id: 'chase',    icon: '🏃', nameKey: 'mode.chase',     descKey: 'mode.chase.desc' },
    { id: 'time',     icon: '⏱️', nameKey: 'mode.time',      descKey: 'mode.time.desc' },
    { id: 'soft',     icon: '🧱', nameKey: 'mode.soft',      descKey: 'mode.soft.desc' }
  ];

  var DIFFICULTIES = [
    { id: 'easy',   nameKey: 'difficulty.easy',   descKey: 'difficulty.easy.desc',   speedMul: 1.15, bonusMul: 0.6, xpMul: 0.8 },
    { id: 'normal', nameKey: 'difficulty.normal', descKey: 'difficulty.normal.desc', speedMul: 1.0,  bonusMul: 1.0, xpMul: 1.0 },
    { id: 'hard',   nameKey: 'difficulty.hard',   descKey: 'difficulty.hard.desc',   speedMul: 0.78, bonusMul: 1.6, xpMul: 1.3 }
  ];

  var BONUS_TYPES = ['gold', 'slow', 'shield', 'multi'];

  var COIN = '<span class="coin"></span>';

  // ---------- Элементы ----------
  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d');
  var scoreEl = document.getElementById('score');
  var bestEl = document.getElementById('best');
  var coinsEl = document.getElementById('coin-count');
  var timeBox = document.getElementById('time-box');
  var timeVal = document.getElementById('time-val');
  var xpLbl = document.getElementById('xp-lbl');
  var xpFill = document.getElementById('xp-fill');
  var xpNum = document.getElementById('xp-num');
  var pauseBtn = document.getElementById('pause-btn');
  var soundBtn = document.getElementById('sound-btn');

  // ---------- Состояние ----------
  var cellSize = 0;
  var fieldX = 0;
  var fieldY = 0;
  var gameState = 'menu';   // menu | playing | paused | over
  var snake = [];
  var food = null;
  var dir = { x: 1, y: 0 };
  var nextDir = { x: 1, y: 0 };
  var score = 0;
  var lastStep = 0;
  var stepMs = BASE_SPEED;
  var mode = 'classic';
  var difficulty = 'normal';
  var diffDef = DIFFICULTIES[1];
  var effects = { slowUntil: 0, shieldUntil: 0, multiUntil: 0 };
  var timeLeft = TIME_LIMIT_MS;
  var appleCounter = 0;
  var pendingSpecial = null;
  var combo = 0;
  var coinsEarned = 0;
  var reviveAvailable = false;
  var reviveUsed = false;
  var snapshot = null;
  var soundOn = true;
  var gameApples = 0;
  var gameBonuses = 0;

  var particles = [];
  var foodBorn = 0;
  var gridColor = 'rgba(120, 200, 255, 0.05)';
  var lastParticleTime = 0;

  var rafId = null;
  var lastOverArgs = [false, []];
  var tvMode = false;

  // ---------- Звук ----------
  var audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        audioCtx = null;
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function beep(freq, dur, type, vol) {
    if (!soundOn || !audioCtx) return;
    try {
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol || 0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur / 1000);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur / 1000);
    } catch (e) {}
  }

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  }

  // ---------- Канвас ----------
  function resizeCanvas() {
    var wrap = document.getElementById('game-wrap');
    var wRect = wrap.getBoundingClientRect();
    var size = Math.floor(Math.min(wRect.width, wRect.height, 1000));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    cellSize = Math.min(canvas.width / COLS, canvas.height / ROWS);
    fieldX = Math.round((canvas.width - COLS * cellSize) / 2);
    fieldY = Math.round((canvas.height - ROWS * cellSize) / 2);
  }

  // Пиксель левого верхнего угла клетки
  function gx(c) { return fieldX + c * cellSize; }
  function gy(c) { return fieldY + c * cellSize; }

  // ---------- Экран-менеджер ----------
  function showScreen(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.toggle('hidden', screens[i].id !== id);
    }
    if (id === 'none') {
      VKAPI.hideBanner();
    } else {
      VKAPI.showBanner();
      if (tvMode) tvFocusFirst();
    }
  }

  function grantXp(n) {
    var info = PData.addXp(n);
    if (info.level > info.from) {
      PData.addCoins(50);
      updateTopbar();
      toast(I18N.t('toast.levelUp', { n: info.level, coin: COIN }));
      beep(520, 120, 'triangle', 0.1);
      beep(660, 120, 'triangle', 0.1);
      beep(880, 180, 'triangle', 0.12);
    }
    updateTopbar();
  }

  function updateTopbar() {
    scoreEl.textContent = score;
    bestEl.textContent = PData.get('best');
    coinsEl.textContent = PData.get('coins');
    var inTime = mode === 'time' && (gameState === 'playing' || gameState === 'paused');
    timeBox.style.display = inTime ? '' : 'none';
    if (inTime) {
      var s = Math.ceil(timeLeft / 1000);
      timeVal.textContent = I18N.t('time.sec', { n: s });
      timeVal.style.color = s <= 10 ? '#ff4d6d' : '';
    }
    var xp = PData.xpInfo();
    xpLbl.textContent = I18N.t('xp.level', { n: xp.level });
    xpFill.style.width = (xp.need > 0 ? Math.round(xp.have * 100 / xp.need) : 100) + '%';
    xpNum.textContent = xp.have + '/' + xp.need;
  }

  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      el.classList.add('show');
    }, 10);
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 400);
    }, 2000);
  }

  // ---------- Дата и фон ----------
  function dateKey(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function applyBackground() {
    var bg = Backgrounds.byId(PData.get('activeBg'));
    canvas.style.background = bg.css;
    gridColor = bg.grid;
  }

  // ---------- Частицы ----------
  function spawnParticles(cx, cy, color, count, speed) {
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var v = speed * (0.4 + Math.random() * 0.8);
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 400 + Math.random() * 300,
        maxLife: 700,
        size: cellSize * (0.06 + Math.random() * 0.1),
        color: color
      });
    }
  }

  function spawnCellParticles(cell, color, count) {
    spawnParticles(gx(cell.x) + cellSize / 2, gy(cell.y) + cellSize / 2, color, count, cellSize * 0.25);
  }

  // ---------- Логика ----------
  function randomFood() {
    var x, y;
    do {
      x = Math.floor(Math.random() * COLS);
      y = Math.floor(Math.random() * ROWS);
    } while (snake.some(function (s) { return s.x === x && s.y === y; }));
    return { x: x, y: y };
  }

  function spawnFood() {
    var pos = randomFood();
    var type = pendingSpecial || 'apple';
    pendingSpecial = null;
    food = { x: pos.x, y: pos.y, type: type };
    foodBorn = performance.now();
  }

  function pickSpecial() {
    return BONUS_TYPES[Math.floor(Math.random() * BONUS_TYPES.length)];
  }

  // Режим «Погоня»: еда убегает от головы змейки
  function fleeFood() {
    var head = snake[0];
    var dist = Math.abs(food.x - head.x) + Math.abs(food.y - head.y);

    // Голова далеко — еда спокойна, лишь изредка перебегает
    if (dist > 6) {
      if (Math.random() < 0.15) {
        var p = randomFood();
        food = { x: p.x, y: p.y, type: 'apple' };
        foodBorn = performance.now();
      }
      return;
    }

    // Голова близко — ищем пустую соседнюю клетку подальше от головы
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var best = null;
    var bestD = -1;
    for (var i = 0; i < dirs.length; i++) {
      var nx = food.x + dirs[i][0];
      var ny = food.y + dirs[i][1];
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
      if (snake.some(function (s) { return s.x === nx && s.y === ny; })) continue;
      var d = Math.abs(nx - head.x) + Math.abs(ny - head.y);
      if (d > bestD) {
        bestD = d;
        best = { x: nx, y: ny };
      }
    }

    if (best) {
      food = { x: best.x, y: best.y, type: 'apple' };
      spawnCellParticles(food, '#ffd700', 5);
      foodBorn = performance.now();
    } else {
      // Загнали в угол — еда телепортируется в случайное место
      var p2 = randomFood();
      food = { x: p2.x, y: p2.y, type: 'apple' };
      spawnCellParticles(food, '#ffd700', 8);
      foodBorn = performance.now();
    }
  }

  function currentDiff() {
    for (var i = 0; i < DIFFICULTIES.length; i++) {
      if (DIFFICULTIES[i].id === difficulty) return DIFFICULTIES[i];
    }
    return DIFFICULTIES[1];
  }

  function currentSpeed() {
    var base = Math.max(MIN_SPEED, BASE_SPEED - score * SPEED_STEP);
    if (performance.now() < effects.slowUntil) base *= 1.6;
    return base * currentDiff().speedMul;
  }

  function startGame() {
    mode = PData.get('mode') || 'classic';
    difficulty = PData.get('difficulty') || 'normal';
    diffDef = currentDiff();
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    stepMs = BASE_SPEED;
    effects = { slowUntil: 0, shieldUntil: 0, multiUntil: 0 };
    timeLeft = TIME_LIMIT_MS;
    appleCounter = 0;
    pendingSpecial = null;
    combo = 0;
    coinsEarned = 0;
    gameApples = 0;
    gameBonuses = 0;
    reviveAvailable = true;
    reviveUsed = false;
    snapshot = null;
    if (!PData.get('onboarded')) {
      PData.set('onboarded', true);
      toast(I18N.t('toast.onboard'));
      VKAPI.syncToCloud();
    }
    spawnFood();
    gameState = 'playing';
    lastStep = performance.now();
    updateTopbar();
    showScreen('none');
    ensureAudio();
    Quests.addProgress('games', 1);
    PData.addModeGame(mode);
  }

  function applySpecial(type) {
    combo++;
    PData.addStat('totalBonuses', 1);
    gameBonuses++;
    Quests.addProgress('bonuses', 1);
    switch (type) {
      case 'gold':
        score += 3;
        coinsEarned += 5;
        PData.addCoins(5);
        if (mode === 'time') timeLeft += 5000;
        beep(880, 90, 'triangle', 0.09);
        break;
      case 'slow':
        effects.slowUntil = performance.now() + EFFECT_SLOW;
        score += 1;
        coinsEarned += 1;
        PData.addCoins(1);
        beep(320, 120, 'sine', 0.08);
        break;
      case 'shield':
        effects.shieldUntil = performance.now() + EFFECT_SHIELD;
        score += 1;
        coinsEarned += 1;
        PData.addCoins(1);
        beep(520, 100, 'triangle', 0.08);
        break;
      case 'multi':
        effects.multiUntil = performance.now() + EFFECT_MULTI;
        score += 1;
        coinsEarned += 1;
        PData.addCoins(1);
        beep(760, 100, 'triangle', 0.09);
        break;
    }
    stepMs = currentSpeed();
    var colors = {
      gold: '#ffd700',
      slow: '#4dd0ff',
      shield: '#00ff88',
      multi: '#c86bff'
    };
    spawnCellParticles(food, colors[type] || '#00ffaa', 12);
    spawnFood();
  }

  function comboMultiplier() {
    return 1 + Math.min(2, Math.floor(combo / 5));
  }

  function eatApple() {
    combo++;
    var gain = performance.now() < effects.multiUntil ? 2 : 1;
    var mult = comboMultiplier();
    score += gain * mult;
    coinsEarned += gain;
    PData.addCoins(gain);
    PData.addStat('totalApples', 1);
    gameApples++;
    Quests.addProgress('apples', 1);
    beep(660, 60, 'square', 0.07);
    vibrate(15);
    spawnCellParticles(food, '#00ffaa', 10);

    appleCounter++;
    if (appleCounter >= BONUS_GUARANTEE || Math.random() < BONUS_CHANCE * diffDef.bonusMul) {
      pendingSpecial = pickSpecial();
      appleCounter = 0;
    }
    spawnFood();
  }

  function die() {
    spawnCellParticles(snake[0], '#ff4d6d', 22);
    snapshot = {
      snake: JSON.parse(JSON.stringify(snake)),
      dir: { x: dir.x, y: dir.y },
      nextDir: { x: nextDir.x, y: nextDir.y },
      score: score,
      food: food,
      effects: { slowUntil: effects.slowUntil, shieldUntil: effects.shieldUntil, multiUntil: effects.multiUntil },
      timeLeft: timeLeft,
      stepMs: stepMs
    };
    finishGame(false);
  }

  function finishGame(isTimerEnd) {
    gameState = 'over';
    beep(isTimerEnd ? 520 : 180, isTimerEnd ? 120 : 220, 'sawtooth', 0.08);
    vibrate([60, 40, 60]);

    var newRecord = PData.best(score);
    PData.addStat('gamesPlayed', 1);

    // Ежедневные задания
    Quests.setProgress('best', score);
    if (mode === 'teleport') {
      Quests.addProgress('teleport', 1);
    }
    // Недельные задания (яблоки/игры/бонусы/рекорд уже считаются общими счётчиками)
    Quests.ensureWeekly();
    if (mode !== 'classic') Quests.addProgress('modes', 1);
    Quests.setProgress('combo', combo);
    PData.addStat('maxCombo', Math.max(PData.getStat('maxCombo'), combo));

    // Опыт за игру
    grantXp(Math.round((10 + gameApples * 2 + gameBonuses * 5) * diffDef.xpMul));

    // Достижения
    var granted = Achievements.checkAll();
    if (granted.length) {
      toast(granted.map(function (a) { return I18N.t(a.nameKey) + ' +' + a.reward + COIN; }).join('\n'));
    }

    updateTopbar();
    renderOver(newRecord, granted);
    showScreen('screen-over');

    // Яндекс: лидеры, облако
    VKAPI.submitScore(PData.get('best'));
    VKAPI.syncToCloud();
  }

  function revive() {
    if (!reviveAvailable || !snapshot) return;
    var doRevive = function () {
      snake = snapshot.snake;
      dir = snapshot.dir;
      nextDir = snapshot.nextDir;
      score = snapshot.score;
      food = snapshot.food;
      effects = snapshot.effects;
      timeLeft = snapshot.timeLeft;
      stepMs = snapshot.stepMs;
      effects.shieldUntil = Math.max(effects.shieldUntil, performance.now() + REVIVE_SHIELD);
      reviveAvailable = false;
      reviveUsed = true;
      PData.addStat('usedRevive', 1);
      Achievements.checkAll();
      beep(500, 80, 'triangle', 0.08);
      gameState = 'playing';
      lastStep = performance.now();
      updateTopbar();
      showScreen('none');
      toast(I18N.t('toast.revive'));
      VKAPI.syncToCloud();
    };
    if (VKAPI.isSDK()) {
      VKAPI.showRewarded(doRevive);
    } else {
      doRevive();
    }
  }

  function step() {
    dir = nextDir;
    var head = snake[0];
    var nh = { x: head.x + dir.x, y: head.y + dir.y };

    // Стены
    if (mode === 'teleport') {
      if (nh.x < 0) nh.x = COLS - 1;
      if (nh.x >= COLS) nh.x = 0;
      if (nh.y < 0) nh.y = ROWS - 1;
      if (nh.y >= ROWS) nh.y = 0;
    } else if (mode === 'soft') {
      if (nh.x < 0 || nh.x >= COLS || nh.y < 0 || nh.y >= ROWS) {
        // Упираемся в стену — не двигаемся
        stepMs = currentSpeed();
        return;
      }
    } else {
      if (nh.x < 0 || nh.x >= COLS || nh.y < 0 || nh.y >= ROWS) {
        die();
        return;
      }
    }

    var eating = food && nh.x === food.x && nh.y === food.y;

    // Столкновение с собой
    var bodyCheck = snake;
    if (eating) {
      bodyCheck = snake;
    } else {
      bodyCheck = snake.slice(0, -1);
    }
    if (bodyCheck.some(function (s) { return s.x === nh.x && s.y === nh.y; })) {
      if (performance.now() < effects.shieldUntil) {
        // щит: ломается
        effects.shieldUntil = 0;
      } else {
        die();
        return;
      }
    }

    snake.unshift(nh);

    if (eating) {
      if (food.type !== 'apple') {
        applySpecial(food.type);
      } else {
        eatApple();
      }
    } else {
      snake.pop();
    }

    // Режим «Погоня»: еда убегает
    if (mode === 'chase' && food && food.type === 'apple') {
      fleeFood();
    }

    // Режим «На время»
    if (mode === 'time') {
      timeLeft -= stepMs;
      if (timeLeft <= 0) {
        finishGame(true);
        return;
      }
    }

    stepMs = currentSpeed();
  }

  // ---------- Отрисовка ----------
  function drawGrid() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var i = 1; i < COLS; i++) {
      var x = gx(i);
      ctx.moveTo(x, fieldY);
      ctx.lineTo(x, fieldY + ROWS * cellSize);
    }
    for (var j = 1; j < ROWS; j++) {
      var y = gy(j);
      ctx.moveTo(fieldX, y);
      ctx.lineTo(fieldX + COLS * cellSize, y);
    }
    ctx.stroke();
  }

  function drawFood() {
    if (!food) return;
    var type = food.type || 'apple';
    var cx = gx(food.x) + cellSize / 2;
    var cy = gy(food.y) + cellSize / 2;
    var r = cellSize * 0.32;
    var now = performance.now();
    var bornT = Math.min(1, (now - foodBorn) / 160);
    var scale = 1 - Math.pow(1 - bornT, 3); // ease-out с отскоком-перелётом

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    if (type === 'apple') {
      var pulse = 0.15 * Math.sin(now / 150);
      ctx.shadowColor = '#ff4d6d';
      ctx.shadowBlur = cellSize * 0.7;
      ctx.beginPath();
      ctx.arc(0, 0, r + pulse * cellSize, 0, Math.PI * 2);
      ctx.fillStyle = '#ff4d6d';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.35, r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fill();
    } else if (type === 'gold') {
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = cellSize * 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd700';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = Math.max(1, cellSize * 0.05);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#b8860b';
      ctx.font = 'bold ' + (cellSize * 0.5) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('₽', 0, 1);
    } else {
      ctx.shadowBlur = cellSize * 0.8;
      ctx.font = cellSize * 0.55 + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (type === 'slow') {
        ctx.shadowColor = '#4dd0ff';
        ctx.fillStyle = '#4dd0ff';
        ctx.fillText('⏳', 0, 1);
      } else if (type === 'shield') {
        ctx.shadowColor = '#00ff88';
        ctx.fillStyle = '#00ff88';
        ctx.fillText('🛡️', 0, 1);
      } else if (type === 'multi') {
        ctx.shadowColor = '#c86bff';
        ctx.fillStyle = '#c86bff';
        ctx.fillText('x2', 0, 1);
      }
    }
    ctx.restore();
  }

  function drawSnake() {
    var skin = Skins.byId(PData.get('activeSkin'));
    var head = snake[0];
    var len = snake.length;
    var now = performance.now();
    var shield = now < effects.shieldUntil;
    var slow = now < effects.slowUntil;
    var multi = now < effects.multiUntil;

    for (var i = len - 1; i >= 0; i--) {
      var s = snake[i];
      var isHead = i === 0;
      var pad = cellSize * (isHead ? 0.06 : 0.1);
      var x = gx(s.x) + pad;
      var y = gy(s.y) + pad;
      var size = cellSize - pad * 2;

      ctx.save();
      var bodyColor = Skins.bodyColor(skin, i, len);
      ctx.shadowColor = skin.glow;
      ctx.shadowBlur = isHead ? cellSize * 0.8 : cellSize * 0.4;
      if (slow) {
        ctx.fillStyle = 'rgba(77,208,255,0.85)';
        ctx.strokeStyle = '#4dd0ff';
      } else if (multi) {
        ctx.fillStyle = 'rgba(200,107,255,0.85)';
      } else {
        ctx.fillStyle = isHead ? skin.head : bodyColor;
      }
      roundRect(x, y, size, size, size * 0.35);
      ctx.fill();
      if (slow) ctx.stroke();
      ctx.restore();

      if (isHead) {
        var eyeSize = cellSize * 0.09;
        var ex = x + size / 2 + dir.x * size * 0.22;
        var ey = y + size / 2 + dir.y * size * 0.22;
        ctx.fillStyle = '#0a0e1a';
        ctx.beginPath();
        ctx.arc(ex + size * 0.12, ey + size * 0.12, eyeSize, 0, Math.PI * 2);
        ctx.arc(ex - size * 0.12, ey - size * 0.12, eyeSize, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Эффекты вокруг головы
    if (shield) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(gx(head.x) + cellSize / 2, gy(head.y) + cellSize / 2, cellSize * 0.9, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,255,136,0.7)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();
    }
    if (multi) {
      ctx.save();
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold ' + cellSize * 0.5 + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 8;
      ctx.fillText('x2', gx(head.x) + cellSize / 2, gy(head.y) - cellSize * 0.4);
      ctx.restore();
    }
    if (comboMultiplier() > 1) {
      ctx.save();
      ctx.fillStyle = '#ffb020';
      ctx.font = 'bold ' + cellSize * 0.45 + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ffb020';
      ctx.shadowBlur = 10;
      ctx.fillText('x' + comboMultiplier(), gx(head.x) + cellSize / 2, gy(head.y) - cellSize * (multi ? 1.0 : 0.4));
      ctx.restore();
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawParticles(now) {
    var dt = Math.min(50, now - lastParticleTime);
    lastParticleTime = now;
    var next = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * (dt / 16);
      p.y += p.vy * (dt / 16);
      p.vy += cellSize * 0.02 * (dt / 16);
      next.push(p);
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    particles = next;
  }

  function render(now) {
    updateTopbar();
    drawGrid();
    drawFood();
    drawSnake();
    drawParticles(now || performance.now());
  }

  // ---------- Игровой цикл ----------
  function loop(now) {
    if (gameState === 'playing') {
      while (now - lastStep >= stepMs) {
        lastStep += stepMs;
        step();
        if (gameState !== 'playing') break;
      }
    }
    render(now);
    rafId = requestAnimationFrame(loop);
  }

  // ---------- Управление ----------
  function setDir(x, y) {
    if (x === dir.x && y === dir.y) return;
    if (x === -dir.x && y === -dir.y) return;
    nextDir = { x: x, y: y };
  }

  // ---------- ТВ: D-pad навигация по кнопкам ----------
  function currentScreen() {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      if (!screens[i].classList.contains('hidden')) return screens[i];
    }
    return null;
  }

  function focusables() {
    var scr = currentScreen();
    if (!scr) return [];
    var els = scr.querySelectorAll('.btn, button');
    var out = [];
    for (var i = 0; i < els.length; i++) {
      var b = els[i];
      if (b.disabled) continue;
      if (b.offsetParent === null) continue;
      out.push(b);
    }
    return out;
  }

  function tvFocusFirst() {
    var list = focusables();
    if (list.length) list[0].focus();
  }

  function tvMoveFocus(k) {
    var list = focusables();
    if (!list.length) return;
    var cur = document.activeElement;
    var idx = list.indexOf(cur);
    var step = (k === 'arrowdown' || k === 'arrowright') ? 1 : -1;
    var ni = (idx === -1) ? 0 : (idx + step + list.length) % list.length;
    list[ni].focus();
  }

  function tvBack() {
    var scr = currentScreen();
    if (!scr) return;
    var id = scr.id;
    if (id === 'screen-pause') {
      closePause();
    } else if (id === 'screen-over') {
      gameState = 'menu';
      showScreen('screen-menu');
      refreshMenu();
    } else if (id === 'screen-modes' || id === 'screen-skins' || id === 'screen-bgs' ||
               id === 'screen-ach' || id === 'screen-leaders' || id === 'screen-help') {
      showScreen('screen-menu');
      refreshMenu();
    }
  }

  function tvActivate() {
    var f = document.activeElement;
    if (f && f.tagName === 'BUTTON') {
      f.click();
    } else {
      var list = focusables();
      if (list.length) list[0].click();
      else if (gameState === 'menu') startGame();
    }
  }

  document.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase();

    if (tvMode) {
      if (gameState === 'playing') {
        if (k === 'arrowup' || k === 'w') { e.preventDefault(); setDir(0, -1); }
        else if (k === 'arrowdown' || k === 's') { e.preventDefault(); setDir(0, 1); }
        else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); setDir(-1, 0); }
        else if (k === 'arrowright' || k === 'd') { e.preventDefault(); setDir(1, 0); }
        else if (k === ' ' || k === 'p') { e.preventDefault(); openPause(); }
        else if (k === 'escape' || k === 'backspace') { e.preventDefault(); openPause(); }
        return;
      }
      if (k === 'arrowup' || k === 'arrowleft') { e.preventDefault(); tvMoveFocus(k); return; }
      if (k === 'arrowdown' || k === 'arrowright') { e.preventDefault(); tvMoveFocus(k); return; }
      if (k === 'enter' || k === 'ok') { e.preventDefault(); tvActivate(); return; }
      if (k === ' ' || k === 'p') { e.preventDefault(); if (gameState === 'paused') closePause(); return; }
      if (k === 'escape' || k === 'backspace') { e.preventDefault(); tvBack(); return; }
      return;
    }

    if (k === 'arrowup' || k === 'w') setDir(0, -1);
    else if (k === 'arrowdown' || k === 's') setDir(0, 1);
    else if (k === 'arrowleft' || k === 'a') setDir(-1, 0);
    else if (k === 'arrowright' || k === 'd') setDir(1, 0);
    else if (k === ' ' || k === 'p') {
      e.preventDefault();
      if (gameState === 'playing') openPause();
      else if (gameState === 'paused') closePause();
    } else if (k === 'enter') {
      if (gameState === 'menu') startGame();
    }
  });

  var touchStart = null;
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    var t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: false });

  canvas.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

  canvas.addEventListener('touchend', function (e) {
    if (!touchStart) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
      if (gameState === 'playing') openPause();
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0);
    else setDir(0, dy > 0 ? 1 : -1);
  });

  // ---------- Пауза ----------
  function openPause() {
    if (gameState !== 'playing') return;
    gameState = 'paused';
    showScreen('screen-pause');
  }
  function closePause() {
    if (gameState !== 'paused') return;
    gameState = 'playing';
    lastStep = performance.now();
    showScreen('none');
  }

  // Автопауза при сворачивании окна/вкладки (требование Яндекс Игр)
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (gameState === 'playing') openPause();
      if (audioCtx) audioCtx.suspend().catch(function () {});
    } else if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
  });

  // ---------- Экраны ----------
  function renderQuests() {
    var list = Quests.getList();
    var wrap = document.getElementById('quest-list');
    if (!list.length) { wrap.innerHTML = ''; return; }
    var html = '';
    list.forEach(function (q) {
      var pct = Math.round((q.progress / q.target) * 100);
      html += '<div class="quest-item' + (q.done ? ' done' : '') + '">';
      html += '<span class="quest-reward">+' + q.reward + COIN + '</span>';
      html += '<span class="quest-name">' + I18N.t(q.nameKey) + '</span>';
      html += '<div class="quest-progress"><div style="width:' + pct + '%"></div></div>';
      if (q.done && !q.claimed) {
        html += '<button class="btn quest-claim" data-claim="' + q.id + '">' + I18N.t('quest.claim', { n: q.reward }) + '</button>';
      } else if (q.claimed) {
        html += '<div class="hint" style="margin:4px 0 0">' + I18N.t('quest.done') + '</div>';
      }
      html += '</div>';
    });
    wrap.innerHTML = html;

    var claims = wrap.querySelectorAll('[data-claim]');
    for (var i = 0; i < claims.length; i++) {
      claims[i].addEventListener('click', function () {
        if (Quests.claim(this.getAttribute('data-claim'))) {
          toast(I18N.t('toast.questDone', { n: q.reward, coin: COIN }));
          grantXp(25);
          updateTopbar();
          renderQuests();
          Achievements.checkAll();
          VKAPI.syncToCloud();
        }
      });
    }
  }

  function renderBonus() {
    var wrap = document.getElementById('bonus-banner');
    if (!wrap) return;
    var bonus = PData.get('bonus');
    var today = dateKey(0);
    var yesterday = dateKey(-1);

    if (bonus.lastDate === today) {
      wrap.innerHTML = '<div class="bonus-banner done">' +
        '<div class="bonus-info"><div class="bonus-title">' + I18N.t('bonus.titleDone') + '</div>' +
        '<div class="bonus-sub">' + I18N.t('bonus.subDone', { n: bonus.streak }) + '</div></div></div>';
      return;
    }

    var streak = bonus.lastDate === yesterday ? (bonus.streak || 0) + 1 : 1;
    var reward = Math.min(50, 10 + streak * 5);
    wrap.innerHTML = '<div class="bonus-banner">' +
      '<div class="bonus-info"><div class="bonus-title">' + I18N.t('bonus.title', { n: reward, coin: COIN }) + '</div>' +
      '<div class="bonus-streak">' + I18N.t('bonus.streak', { n: streak }) + (streak >= 2 ? ' 🔥' : '') + '</div></div>' +
      '<button class="btn bonus-btn" id="bonus-claim">' + I18N.t('bonus.claim') + '</button></div>';

    var btn = document.getElementById('bonus-claim');
    if (btn) {
      btn.addEventListener('click', function () {
        var b = PData.get('bonus');
        b.lastDate = today;
        b.streak = streak;
        PData.set('bonus', b);
        PData.addCoins(reward);
        Achievements.checkAll();
        updateTopbar();
        renderBonus();
        toast(I18N.t('bonus.toast', { n: reward, coin: COIN }));
        VKAPI.syncToCloud();
      });
    }
  }

  function renderModes() {
    var wrap = document.getElementById('modes-list');
    var html = '';
    MODES.forEach(function (m) {
      var active = m.id === mode;
      html += '<div class="item' + (active ? ' done' : '') + '">';
      html += '<span class="icon">' + m.icon + '</span>';
      html += '<div class="info"><div class="name">' + I18N.t(m.nameKey) + '</div><div class="desc">' + I18N.t(m.descKey) + '</div></div>';
      html += '<button class="btn small mode-btn" data-mode="' + m.id + '">' + (active ? '✓' : I18N.t('modes.select')) + '</button>';
      html += '</div>';
    });
    wrap.innerHTML = html;

    var btns = wrap.querySelectorAll('.mode-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        mode = this.getAttribute('data-mode');
        PData.set('mode', mode);
        renderModes();
        updateMenuMode();
      });
    }
  }

  function updateMenuMode() {
    var m = null;
    for (var i = 0; i < MODES.length; i++) {
      if (MODES[i].id === mode) m = MODES[i];
    }
    document.getElementById('menu-mode').textContent = I18N.t('menu.mode', { mode: m ? m.icon + ' ' + I18N.t(m.nameKey) : mode });
  }

  function renderDifficulties() {
    var wrap = document.getElementById('diff-list');
    var html = '';
    DIFFICULTIES.forEach(function (d) {
      var active = d.id === difficulty;
      html += '<div class="item' + (active ? ' done' : '') + '">';
      html += '<span class="icon">' + (d.id === 'easy' ? '🐢' : (d.id === 'hard' ? '🔥' : '⚖️')) + '</span>';
      html += '<div class="info"><div class="name">' + I18N.t(d.nameKey) + '</div><div class="desc">' + I18N.t(d.descKey) + '</div></div>';
      html += '<button class="btn small diff-btn" data-diff="' + d.id + '">' + (active ? '✓' : I18N.t('modes.select')) + '</button>';
      html += '</div>';
    });
    wrap.innerHTML = html;

    var btns = wrap.querySelectorAll('.diff-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        difficulty = this.getAttribute('data-diff');
        PData.set('difficulty', difficulty);
        diffDef = currentDiff();
        renderDifficulties();
        updateMenuDiff();
      });
    }
  }

  function updateMenuDiff() {
    document.getElementById('menu-diff').textContent = I18N.t('menu.diff', { diff: I18N.t(currentDiff().nameKey) });
  }

  function renderSkins() {
    var snap = PData.getSnapshot();
    var grid = document.getElementById('skins-grid');
    var html = '';
    Skins.list.forEach(function (s) {
      var owned = snap.ownedSkins.indexOf(s.id) !== -1;
      var active = snap.activeSkin === s.id;
      var swatch = s.body ? s.body : 'linear-gradient(45deg, #ff6b6b, #ffd700, #00ffaa, #4dd0ff)';
      html += '<div class="skin-card' + (active ? ' active' : '') + '">';
      html += '<div class="swatch" style="background:' + swatch + '"></div>';
      html += '<div class="skin-name">' + I18N.t(s.nameKey) + '</div>';
      if (owned) {
        html += '<button class="btn small skin-btn" data-id="' + s.id + '">' + (active ? I18N.t('skins.active') : I18N.t('modes.select')) + '</button>';
      } else {
        html += '<div class="skin-price">' + s.price + ' ' + COIN + '</div>';
        html += '<button class="btn small skin-btn" data-id="' + s.id + '">' + I18N.t('skins.buy') + '</button>';
      }
      html += '</div>';
    });
    grid.innerHTML = html;

    var btns = grid.querySelectorAll('.skin-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var id = this.getAttribute('data-id');
        var owned = PData.get('ownedSkins').indexOf(id) !== -1;
        if (owned) {
          PData.set('activeSkin', id);
        } else {
          var skin = Skins.byId(id);
          if (PData.spendCoins(skin.price)) {
            PData.set('ownedSkins', PData.get('ownedSkins').concat([id]));
            PData.set('activeSkin', id);
            toast(I18N.t('skins.boughtSkin', { name: I18N.t(skin.nameKey) }));
            VKAPI.syncToCloud();
          } else {
            toast(I18N.t('skins.noCoins'));
            return;
          }
        }
        Achievements.checkAll();
        updateTopbar();
        renderSkins();
        VKAPI.syncToCloud();
      });
    }
  }

  function renderBgs() {
    var snap = PData.getSnapshot();
    var grid = document.getElementById('bgs-grid');
    var html = '';
    Backgrounds.list.forEach(function (b) {
      var owned = snap.ownedBg.indexOf(b.id) !== -1;
      var active = snap.activeBg === b.id;
      html += '<div class="skin-card' + (active ? ' active' : '') + '">';
      html += '<div class="swatch bg" style="background:' + b.css + '"></div>';
      html += '<div class="skin-name">' + I18N.t(b.nameKey) + '</div>';
      if (owned) {
        html += '<button class="btn small bg-btn" data-id="' + b.id + '">' + (active ? I18N.t('skins.active') : I18N.t('modes.select')) + '</button>';
      } else {
        html += '<div class="skin-price">' + b.price + ' ' + COIN + '</div>';
        html += '<button class="btn small bg-btn" data-id="' + b.id + '">' + I18N.t('skins.buy') + '</button>';
      }
      html += '</div>';
    });
    grid.innerHTML = html;

    var btns = grid.querySelectorAll('.bg-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var id = this.getAttribute('data-id');
        var owned = PData.get('ownedBg').indexOf(id) !== -1;
        if (owned) {
          PData.set('activeBg', id);
        } else {
          var bg = Backgrounds.byId(id);
          if (PData.spendCoins(bg.price)) {
            PData.set('ownedBg', PData.get('ownedBg').concat([id]));
            PData.set('activeBg', id);
            toast(I18N.t('bgs.boughtBg', { name: I18N.t(bg.nameKey) }));
            VKAPI.syncToCloud();
          } else {
            toast(I18N.t('skins.noCoins'));
            return;
          }
        }
        applyBackground();
        updateTopbar();
        renderBgs();
        VKAPI.syncToCloud();
      });
    }
  }

  function renderWeekly() {
    var wrap = document.getElementById('weekly-list');
    var list = Quests.getWeeklyList();
    var html = '';
    list.forEach(function (q) {
      var pct = q.target > 0 ? Math.round(q.progress * 100 / q.target) : 0;
      html += '<div class="item' + (q.done ? ' done' : '') + '">';
      html += '<div class="info"><div class="name">' + I18N.t(q.nameKey) + '</div>';
      html += '<div class="desc">' + I18N.t(q.descKey) + ' (' + q.progress + '/' + q.target + ')</div></div>';
      html += '<div class="quest-bar"><div class="quest-fill" style="width:' + pct + '%"></div></div>';
      if (q.done && !q.claimed) {
        html += '<button class="btn small claim-btn" data-claim="' + q.id + '">+' + q.reward + COIN + '</button>';
      } else if (q.claimed) {
        html += '<span class="claimed">✓</span>';
      } else {
        html += '<span class="hint">' + pct + '%</span>';
      }
      html += '</div>';
    });
    wrap.innerHTML = html;

    var btns = wrap.querySelectorAll('.claim-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var id = this.getAttribute('data-claim');
        if (Quests.claim(id)) {
          toast(I18N.t('toast.questDoneWeek', { n: q.reward, coin: COIN }));
          grantXp(40);
          updateTopbar();
          renderWeekly();
          Achievements.checkAll();
          VKAPI.syncToCloud();
        }
      });
    }
  }

  function renderAch() {
    var snap = PData.getSnapshot();
    var wrap = document.getElementById('ach-list');
    var html = '';
    Achievements.list.forEach(function (a) {
      var unlocked = snap.achievements.indexOf(a.id) !== -1;
      html += '<div class="item' + (unlocked ? ' done' : ' locked') + '">';
      html += '<span class="icon">' + a.icon + '</span>';
      html += '<div class="info"><div class="name">' + I18N.t(a.nameKey) + '</div><div class="desc">' + I18N.t(a.descKey) + '</div></div>';
      html += '<span class="reward">+' + a.reward + COIN + '</span>';
      html += '</div>';
    });
    wrap.innerHTML = html;
    renderWeekly();
    updateAdCoin();
  }

  function updateAdCoin() {
    var btn = document.getElementById('ach-adcoin');
    var hint = document.getElementById('ach-adcoin-hint');
    if (!btn) return;
    var adCoins = PData.get('adCoins');
    var used = adCoins.date === dateKey() ? adCoins.count : 0;
    var left = 3 - used;
    btn.style.opacity = left > 0 ? '1' : '0.5';
    btn.disabled = left <= 0;
    if (hint) hint.textContent = left > 0 ? I18N.t('ach.adcoinHint', { n: left }) : I18N.t('ach.adcoinLimit');
  }

  function renderLeaders() {
    var wrap = document.getElementById('lb-list');
    var authBtn = document.getElementById('leaders-auth');
    if (!VKAPI.isSDK()) {
      wrap.innerHTML = '<p class="hint">' + I18N.t('leaders.nosdk') + '</p>';
      if (authBtn) authBtn.classList.add('hidden');
      return;
    }
    var auth = VKAPI.isAuthorized();
    if (authBtn) authBtn.classList.toggle('hidden', auth);
    if (!auth) {
      wrap.innerHTML = '<p class="hint">' + I18N.t('leaders.authHint') + '</p>';
      return;
    }
    wrap.innerHTML = '<p class="hint">' + I18N.t('leaders.loading') + '</p>';
      VKAPI.getLeaderboard().then(function (rows) {
        if (!rows.length) {
          wrap.innerHTML = '<p class="hint">' + I18N.t('leaders.empty') + '</p>';
          return;
        }
        var html = '';
        rows.forEach(function (r) {
          var medal = r.rank === 1 ? '🥇' : (r.rank === 2 ? '🥈' : (r.rank === 3 ? '🥉' : ''));
          html += '<div class="lb-row' + (r.me ? ' me' : '') + '">';
          html += '<span class="lb-rank">' + medal + (medal ? '' : r.rank) + '</span>';
          html += '<span class="lb-name">' + r.name + '</span>';
          html += '<span class="lb-score">' + r.score + '</span>';
          html += '</div>';
        });
        wrap.innerHTML = html;
      }).catch(function () {
        wrap.innerHTML = '<p class="hint">' + I18N.t('leaders.fail') + '</p>';
      });
  }

  function renderOver(newRecord, granted) {
    document.getElementById('over-title').textContent = I18N.t('over.title');
    document.getElementById('over-score').textContent = score;
    document.getElementById('over-best').textContent = PData.get('best');
    document.getElementById('over-coins').textContent = coinsEarned;
    document.getElementById('over-record').classList.toggle('hidden', !newRecord);

    var cont = document.getElementById('over-continue');
    if (reviveAvailable) {
      cont.classList.remove('hidden');
    } else {
      cont.classList.add('hidden');
    }
    lastOverArgs = [newRecord, granted];
  }

  // ---------- Смена языка ----------
  function applyLang() {
    if (!window.I18N) return;
    var prevFocus = document.activeElement ? document.activeElement.id : null;
    I18N.applyDom();
    updateTopbar();
    refreshMenu();
    var visible = document.querySelector('.screen:not(.hidden)');
    if (visible) {
      var id = visible.id;
      if (id === 'screen-modes') { renderModes(); renderDifficulties(); }
      else if (id === 'screen-skins') renderSkins();
      else if (id === 'screen-bgs') renderBgs();
      else if (id === 'screen-ach') renderAch();
      else if (id === 'screen-leaders') renderLeaders();
      else if (id === 'screen-over') renderOver(lastOverArgs[0], lastOverArgs[1]);
    }
    if (tvMode) {
      var el = prevFocus && document.getElementById(prevFocus);
      if (el) el.focus(); else tvFocusFirst();
    }
  }
  window.addEventListener('i18n:changed', applyLang);

  // ---------- Кнопки ----------
  document.getElementById('menu-play').addEventListener('click', function () { ensureAudio(); startGame(); });

  document.getElementById('menu-modes').addEventListener('click', function () { renderModes(); renderDifficulties(); showScreen('screen-modes'); });
  document.getElementById('menu-skins').addEventListener('click', function () { renderSkins(); showScreen('screen-skins'); });
  document.getElementById('menu-bgs').addEventListener('click', function () { renderBgs(); showScreen('screen-bgs'); });
  document.getElementById('menu-ach').addEventListener('click', function () { renderAch(); showScreen('screen-ach'); });
  document.getElementById('menu-leaders').addEventListener('click', function () { VKAPI.getLeaderboard(); });
  document.getElementById('menu-help').addEventListener('click', function () { showScreen('screen-help'); });

    document.getElementById('menu-review').addEventListener('click', function () {
    if (!VKAPI.isSDK()) {
      toast(I18N.t('review.nosdk'));
      return;
    }
    VKAPI.canReview().then(function (ok) {
      if (!ok) { toast(I18N.t('review.later')); return; }
      VKAPI.requestReview().then(function (sent) {
        toast(sent ? I18N.t('review.thanks') : I18N.t('review.bye'));
      });
    });
  });

  document.getElementById('modes-back').addEventListener('click', function () { showScreen('screen-menu'); refreshMenu(); });
  document.getElementById('skins-back').addEventListener('click', function () { showScreen('screen-menu'); refreshMenu(); });
  document.getElementById('bgs-back').addEventListener('click', function () { showScreen('screen-menu'); refreshMenu(); });
  document.getElementById('ach-back').addEventListener('click', function () { showScreen('screen-menu'); refreshMenu(); });
  document.getElementById('leaders-back').addEventListener('click', function () { showScreen('screen-menu'); refreshMenu(); });
  document.getElementById('help-back').addEventListener('click', function () { showScreen('screen-menu'); refreshMenu(); });

  document.getElementById('pause-continue').addEventListener('click', closePause);
  document.getElementById('pause-restart').addEventListener('click', function () { startGame(); });
  document.getElementById('pause-menu').addEventListener('click', function () { gameState = 'menu'; showScreen('screen-menu'); refreshMenu(); });

  document.getElementById('over-continue').addEventListener('click', revive);
  document.getElementById('over-restart').addEventListener('click', function () { VKAPI.showInterstitial(); startGame(); });
  document.getElementById('over-menu').addEventListener('click', function () { VKAPI.showInterstitial(); gameState = 'menu'; showScreen('screen-menu'); refreshMenu(); });

  pauseBtn.addEventListener('click', function () {
    if (gameState === 'playing') openPause();
    else if (gameState === 'paused') closePause();
  });

  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) {
      ensureAudio();
      beep(500, 60, 'square', 0.06);
    }
  });

  document.getElementById('pause-slow').addEventListener('click', function () {
    if (gameState !== 'paused') return;
    toast(I18N.t('toast.loadingAd'));
    VKAPI.showRewarded(function () {
      effects.slowUntil = performance.now() + 10000;
      toast(I18N.t('slow.toast'));
      closePause();
    });
  });

  document.getElementById('ach-adcoin').addEventListener('click', function () {
    var ad = PData.get('adCoins');
    var count = ad.date === dateKey() ? ad.count : 0;
    if (count >= 3) {
      toast(I18N.t('ach.adcoinLimit'));
      return;
    }
    toast(I18N.t('toast.loadingAd'));
    VKAPI.showRewarded(function () {
      PData.addCoins(50);
      PData.set('adCoins', { date: dateKey(), count: count + 1 });
      updateTopbar();
      updateAdCoin();
      Achievements.checkAll();
      toast(I18N.t('adcoin.toast', { coin: COIN }));
      VKAPI.syncToCloud();
    });
  });

  document.getElementById('leaders-auth').addEventListener('click', function () {
    if (!VKAPI.isSDK()) {
      toast(I18N.t('auth.nosdk'));
      return;
    }
    VKAPI.openAuth().then(function () {
      renderLeaders();
      refreshMenu();
    });
  });

  function refreshMenu() {
    Quests.ensureDaily();
    updateMenuMode();
    updateMenuDiff();
    renderBonus();
    renderQuests();
    updateTopbar();
  }

  // ---------- Старт ----------
  tvMode = !!VKAPI.isTV();
  document.body.classList.toggle('tv-mode', tvMode);
  applyBackground();
  updateTopbar();
  resizeCanvas();
  render();
  window.addEventListener('resize', function () {
    resizeCanvas();
    render();
  });

  rafId = requestAnimationFrame(loop);

  // Инициализация Яндекса
  VKAPI.init().then(function () {
    if (window.I18N && !I18N.forced()) I18N.setLang(VKAPI.lang());
    tvMode = !!VKAPI.isTV();
    document.body.classList.toggle('tv-mode', tvMode);
    refreshMenu();
    showScreen('screen-menu');
  });

  // Первый экран — меню сразу (если SDK ещё грузится)
  refreshMenu();
  showScreen('screen-menu');
  VKAPI.ready();
})();
