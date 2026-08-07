(function () {
  'use strict';

  var D = {
    ru: {
      'app.title': 'Неоновая Змейка',
      'app.desc': 'Классическая змейка с неоновым оформлением, скинами, режимами и ежедневными заданиями. Съедай еду, расти и ставь рекорды!',
      'ui.title': 'Неоновая Змейка',
      'menu.sub': 'Съедай еду, собирай бонусы, ставь рекорды!',
      'menu.mode': 'Режим: {mode}',
      'menu.play': '▶ ИГРАТЬ',
      'menu.modes': 'Режимы',
      'menu.skins': 'Скины',
      'menu.bgs': 'Фоны',
      'menu.ach': 'Награды',
      'menu.leaders': 'Лидеры',
      'menu.review': '⭐ Оценить',
      'menu.help': 'Как играть',
      'help.title': 'Как играть',
      'help.keys': 'Управление:',
      'help.keyArrows': 'Стрелки или WASD — направление',
      'help.keyPause': 'Пробел или P — пауза',
      'help.mobile': 'На телефоне:',
      'help.swipe': 'Свайп — направление движения',
      'help.tapPause': 'Кнопка ⏸ внизу — пауза',
      'help.bonus': 'Съедай еду, собирай бонусы-звёзды, расти и ставь рекорды!',
      'help.modeTip': 'Попробуй разные режимы и сложности в меню.',
      'ui.score': 'СЧЁТ',
      'ui.best': 'РЕКОРД',
      'ui.coins': 'МОНЕТЫ',
      'ui.time': 'ВРЕМЯ',
      'xp.level': 'Ур. {n}',
      'time.sec': '{n}с',
      'pause.title': 'Пауза',
      'pause.continue': 'ПРОДОЛЖИТЬ',
      'pause.slow': '🐌 Замедление 10 сек за рекламу',
      'pause.restart': 'ЗАНОВО',
      'pause.menu': 'В МЕНЮ',
      'pause.btnTitle': 'Пауза',
      'sound.btnTitle': 'Звук',
      'over.title': 'Игра окончена',
      'over.score': 'Счёт: ',
      'over.best': 'Рекорд: ',
      'over.coins': 'Заработано: ',
      'over.record': '🏆 Новый рекорд!',
      'over.continue': '▶ Продолжить за рекламу',
      'over.restart': 'ЕЩЁ РАЗ',
      'over.menu': 'В МЕНЮ',
      'modes.title': 'Режимы игры',
      'modes.select': 'Выбрать',
      'back': '← Назад',
      'skins.title': 'Скины змейки',
      'skins.hint': 'Монеты зарабатываются за игру и задания',
      'skins.active': '✓ Активен',
      'skins.buy': 'Купить',
      'skins.boughtSkin': 'Куплен скин «{name}»',
      'skins.noCoins': 'Не хватает монет 😢',
      'bgs.title': 'Фоны поля',
      'bgs.hint': 'Меняй атмосферу игры',
      'bgs.boughtBg': 'Куплен фон «{name}»',
      'ach.title': 'Награды',
      'ach.adcoin': '📺 Смотреть рекламу: <span class="coin"></span>+50 монет',
      'ach.adcoinHint': 'До {n} раз в день',
      'ach.adcoinLimit': 'Лимит на сегодня исчерпан',
      'ach.weekly': 'Недельные задания',
      'ach.achievements': 'Достижения',
      'leaders.title': 'Таблица лидеров',
      'leaders.loading': 'Загрузка...',
      'leaders.login': '🔑 Войти, чтобы попасть в таблицу',
      'leaders.hintLogin': 'Вход понадобится, чтобы твой результат появился в рейтинге',
      'leaders.nosdk': 'Таблица лидеров доступна в Яндекс Играх.',
      'leaders.authHint': 'Войди, чтобы увидеть таблицу и занять место.',
      'leaders.empty': 'Пока никого нет. Стань первым!',
      'leaders.fail': 'Не удалось загрузить лидеров.',
      'toast.loadingAd': 'Ищем рекламу...',
      'toast.levelUp': '🎉 Уровень {n}! +50 {coin}',
      'toast.onboard': 'Свайпай или жми ←↑→↓. Собирай яблоки и не врезайся!',
      'toast.revive': '💫 Продолжаем! Щит 3 сек',
      'toast.questDone': 'Задание выполнено! +{n} {coin}',
      'toast.questDoneWeek': 'Задание выполнено +{n} {coin}',
      'quest.claim': 'ЗАБРАТЬ +{n}',
      'quest.done': '✅ Выполнено',
      'bonus.titleDone': 'Ежедневный бонус получен',
      'bonus.subDone': 'Серия: {n} дн. · Возвращайся завтра!',
      'bonus.title': 'Ежедневный бонус: +{n} {coin}',
      'bonus.streak': 'Серия: {n} дн.',
      'bonus.claim': 'ЗАБРАТЬ',
      'bonus.toast': 'Ежедневный бонус +{n} {coin}',
      'review.nosdk': 'Доступно в Яндекс Играх',
      'review.later': 'Уже оценил или чуть позже 🙂',
      'review.thanks': 'Спасибо за оценку!',
      'review.bye': 'Хорошо, до встречи!',
      'adcoin.toast': '+50 {coin} за просмотр рекламы',
      'auth.nosdk': 'Вход доступен в Яндекс Играх',
      'slow.toast': '🐌 Время замедлилось на 10 секунд!',
      'lb.name': 'Неоновая змейка',
      'lb.player': 'Игрок',
      'lb.you': 'Ты',
      'mode.classic': 'Классика',
      'mode.classic.desc': 'Стены убивают',
      'mode.teleport': 'Телепорт',
      'mode.teleport.desc': 'Стены переносят на другую сторону',
      'mode.chase': 'Погоня',
      'mode.chase.desc': 'Еда убегает от тебя!',
      'mode.time': 'На время',
      'mode.time.desc': '60 секунд — успей набрать максимум',
      'mode.soft': 'Без стен',
      'mode.soft.desc': 'Стены не убивают — змейка упирается',
      'menu.diff': 'Сложность: {diff}',
      'difficulty.title': 'Сложность',
      'difficulty.easy': 'Лёгкая',
      'difficulty.easy.desc': 'Медленнее и спокойнее',
      'difficulty.normal': 'Нормальная',
      'difficulty.normal.desc': 'Стандартная скорость',
      'difficulty.hard': 'Сложная',
      'difficulty.hard.desc': 'Быстрее и бонусы чаще',
      'skin.neon': 'Неон',
      'skin.crimson': 'Кримсон',
      'skin.ocean': 'Океан',
      'skin.gold': 'Золотая',
      'skin.galaxy': 'Галактика',
      'skin.rainbow': 'Радуга',
      'bg.dark': 'Тьма',
      'bg.space': 'Космос',
      'bg.neon': 'Неон',
      'bg.sunset': 'Закат',
      'bg.matrix': 'Матрица',
      'ach.first': 'Первый укус',
      'ach.first.desc': 'Съешь 1 яблоко',
      'ach.a50': 'Любитель яблок',
      'ach.a50.desc': 'Съешь 50 яблок',
      'ach.a200': 'Садовник',
      'ach.a200.desc': 'Съешь 200 яблок',
      'ach.s30': 'Разогрев',
      'ach.s30.desc': 'Набери 30 очков',
      'ach.s80': 'Серьёзно',
      'ach.s80.desc': 'Набери 80 очков',
      'ach.s150': 'Легенда',
      'ach.s150.desc': 'Набери 150 очков',
      'ach.rich': 'Скупой рыцарь',
      'ach.rich.desc': 'Накопи 500 монет',
      'ach.shop': 'Коллекционер',
      'ach.shop.desc': 'Купи 3 скина',
      'ach.quests': 'Трудоголик',
      'ach.quests.desc': 'Выполни 5 ежедневных заданий',
      'ach.bonus': 'Охотник за бонусами',
      'ach.bonus.desc': 'Собери 10 бонусов',
      'ach.revive': 'Второй шанс',
      'ach.revive.desc': 'Продолжи игру за рекламу',
      'ach.teleport': 'Сквозь стены',
      'ach.teleport.desc': 'Сыграй 5 раз в режиме Телепорт',
      'ach.streak7': 'Привычка',
      'ach.streak7.desc': 'Забирай ежедневный бонус 7 дней подряд',
      'ach.classic10': 'Классика жанра',
      'ach.classic10.desc': 'Сыграй 10 раз в режиме Классика',
      'ach.chase5': 'Недосягаемый',
      'ach.chase5.desc': 'Сыграй 5 раз в режиме Погоня',
      'ach.time5': 'Гонщик',
      'ach.time5.desc': 'Сыграй 5 раз в режиме На время',
      'ach.soft5': 'Мягкая посадка',
      'ach.soft5.desc': 'Сыграй 5 раз в режиме Без стен',
      'ach.combo5': 'Серийный игрок',
      'ach.combo5.desc': 'Набери комбо ×5 за игру',
      'ach.combo10': 'Комбо-король',
      'ach.combo10.desc': 'Набери комбо ×10 за игру',
      'ach.rich2': 'Миллионер',
      'ach.rich2.desc': 'Накопи 2000 монет',
      'ach.a500': 'Фруктовый магнат',
      'ach.a500.desc': 'Съешь 500 яблок',
      'ach.lvl10': 'Опытный',
      'ach.lvl10.desc': 'Достигни 10 уровня',
      'q_apples': 'Яблочный день',
      'q_apples.desc': 'Съешь 20 яблок',
      'q_score': 'Рекордсмен',
      'q_score.desc': 'Набери 50 очков за игру',
      'q_games': 'Марафонец',
      'q_games.desc': 'Сыграй 3 игры',
      'q_bonus': 'Азарт',
      'q_bonus.desc': 'Собери 2 бонуса',
      'q_teleport': 'Портальщик',
      'q_teleport.desc': 'Сыграй в режиме Телепорт',
      'w_apples': 'Садовый сезон',
      'w_apples.desc': 'Съешь 100 яблок',
      'w_games': 'Марафон',
      'w_games.desc': 'Сыграй 15 игр',
      'w_best': 'Чемпион',
      'w_best.desc': 'Набери 100 очков за игру',
      'w_bonuses': 'Охотник',
      'w_bonuses.desc': 'Собери 10 бонусов',
      'w_modes': 'Исследователь',
      'w_modes.desc': 'Сыграй 5 игр не в классике',
      'w_combo': 'Комбо-мастер',
      'w_combo.desc': 'Набери комбо ×10'
    },
    en: {
      'app.title': 'Neon Snake',
      'app.desc': 'A classic snake game with neon visuals, skins, modes and daily quests. Eat, grow and set records!',
      'ui.title': 'Neon Snake',
      'menu.sub': 'Eat food, collect bonuses, set records!',
      'menu.mode': 'Mode: {mode}',
      'menu.play': '▶ PLAY',
      'menu.modes': 'Modes',
      'menu.skins': 'Skins',
      'menu.bgs': 'Backgrounds',
      'menu.ach': 'Rewards',
      'menu.leaders': 'Leaders',
      'menu.review': '⭐ Rate',
      'menu.help': 'How to play',
      'help.title': 'How to play',
      'help.keys': 'Controls:',
      'help.keyArrows': 'Arrow keys or WASD — direction',
      'help.keyPause': 'Space or P — pause',
      'help.mobile': 'On mobile:',
      'help.swipe': 'Swipe — direction',
      'help.tapPause': '⏸ button at the bottom — pause',
      'help.bonus': 'Eat food, collect star bonuses, grow and set records!',
      'help.modeTip': 'Try different modes and difficulties in the menu.',
      'ui.score': 'SCORE',
      'ui.best': 'BEST',
      'ui.coins': 'COINS',
      'ui.time': 'TIME',
      'xp.level': 'Lvl {n}',
      'time.sec': '{n}s',
      'pause.title': 'Paused',
      'pause.continue': 'CONTINUE',
      'pause.slow': '🐌 Slow down 10s for an ad',
      'pause.restart': 'RESTART',
      'pause.menu': 'MENU',
      'pause.btnTitle': 'Pause',
      'sound.btnTitle': 'Sound',
      'over.title': 'Game Over',
      'over.score': 'Score: ',
      'over.best': 'Best: ',
      'over.coins': 'Earned: ',
      'over.record': '🏆 New record!',
      'over.continue': '▶ Continue for an ad',
      'over.restart': 'PLAY AGAIN',
      'over.menu': 'MENU',
      'modes.title': 'Game Modes',
      'modes.select': 'Select',
      'back': '← Back',
      'skins.title': 'Snake Skins',
      'skins.hint': 'Coins are earned in games and quests',
      'skins.active': '✓ Active',
      'skins.buy': 'Buy',
      'skins.boughtSkin': 'Skin "{name}" purchased',
      'skins.noCoins': 'Not enough coins 😢',
      'bgs.title': 'Field Backgrounds',
      'bgs.hint': 'Change the game atmosphere',
      'bgs.boughtBg': 'Background "{name}" purchased',
      'ach.title': 'Rewards',
      'ach.adcoin': '📺 Watch ad: <span class="coin"></span>+50 coins',
      'ach.adcoinHint': '{n} time(s) a day',
      'ach.adcoinLimit': 'Daily limit reached',
      'ach.weekly': 'Weekly Quests',
      'ach.achievements': 'Achievements',
      'leaders.title': 'Leaderboard',
      'leaders.loading': 'Loading...',
      'leaders.login': '🔑 Sign in to join the table',
      'leaders.hintLogin': 'Sign in so your score appears in the rankings',
      'leaders.nosdk': 'The leaderboard is available in Yandex Games.',
      'leaders.authHint': 'Sign in to see the table and take your spot.',
      'leaders.empty': 'No one here yet. Be the first!',
      'leaders.fail': 'Failed to load the leaderboard.',
      'toast.loadingAd': 'Looking for an ad...',
      'toast.levelUp': '🎉 Level {n}! +50 {coin}',
      'toast.onboard': 'Swipe or press ←↑→↓. Collect apples and don\'t crash!',
      'toast.revive': '💫 Keep going! Shield 3s',
      'toast.questDone': 'Quest completed! +{n} {coin}',
      'toast.questDoneWeek': 'Quest completed +{n} {coin}',
      'quest.claim': 'CLAIM +{n}',
      'quest.done': '✅ Done',
      'bonus.titleDone': 'Daily bonus claimed',
      'bonus.subDone': 'Streak: {n} day(s) · Come back tomorrow!',
      'bonus.title': 'Daily bonus: +{n} {coin}',
      'bonus.streak': 'Streak: {n} day(s)',
      'bonus.claim': 'CLAIM',
      'bonus.toast': 'Daily bonus +{n} {coin}',
      'review.nosdk': 'Available in Yandex Games',
      'review.later': 'Already rated or later 🙂',
      'review.thanks': 'Thanks for your rating!',
      'review.bye': 'Okay, see you!',
      'adcoin.toast': '+50 {coin} for watching the ad',
      'auth.nosdk': 'Sign-in is available in Yandex Games',
      'slow.toast': '🐌 Time slowed down by 10 seconds!',
      'lb.name': 'Neon Snake',
      'lb.player': 'Player',
      'lb.you': 'You',
      'mode.classic': 'Classic',
      'mode.classic.desc': 'Walls kill',
      'mode.teleport': 'Teleport',
      'mode.teleport.desc': 'Walls teleport you to the other side',
      'mode.chase': 'Chase',
      'mode.chase.desc': 'Food runs away from you!',
      'mode.time': 'Timed',
      'mode.time.desc': '60 seconds — get the max score',
      'mode.soft': 'Wall-less',
      'mode.soft.desc': 'Walls don\'t kill — the snake just stops',
      'menu.diff': 'Difficulty: {diff}',
      'difficulty.title': 'Difficulty',
      'difficulty.easy': 'Easy',
      'difficulty.easy.desc': 'Slower and calmer',
      'difficulty.normal': 'Normal',
      'difficulty.normal.desc': 'Standard speed',
      'difficulty.hard': 'Hard',
      'difficulty.hard.desc': 'Faster with more bonuses',
      'skin.neon': 'Neon',
      'skin.crimson': 'Crimson',
      'skin.ocean': 'Ocean',
      'skin.gold': 'Gold',
      'skin.galaxy': 'Galaxy',
      'skin.rainbow': 'Rainbow',
      'bg.dark': 'Dark',
      'bg.space': 'Space',
      'bg.neon': 'Neon',
      'bg.sunset': 'Sunset',
      'bg.matrix': 'Matrix',
      'ach.first': 'First Bite',
      'ach.first.desc': 'Eat 1 apple',
      'ach.a50': 'Apple Lover',
      'ach.a50.desc': 'Eat 50 apples',
      'ach.a200': 'Gardener',
      'ach.a200.desc': 'Eat 200 apples',
      'ach.s30': 'Warm-up',
      'ach.s30.desc': 'Score 30 points',
      'ach.s80': 'Getting Serious',
      'ach.s80.desc': 'Score 80 points',
      'ach.s150': 'Legend',
      'ach.s150.desc': 'Score 150 points',
      'ach.rich': 'Miser',
      'ach.rich.desc': 'Save up 500 coins',
      'ach.shop': 'Collector',
      'ach.shop.desc': 'Buy 3 skins',
      'ach.quests': 'Workaholic',
      'ach.quests.desc': 'Complete 5 daily quests',
      'ach.bonus': 'Bonus Hunter',
      'ach.bonus.desc': 'Collect 10 bonuses',
      'ach.revive': 'Second Chance',
      'ach.revive.desc': 'Continue the game for an ad',
      'ach.teleport': 'Through Walls',
      'ach.teleport.desc': 'Play Teleport mode 5 times',
      'ach.streak7': 'Habit',
      'ach.streak7.desc': 'Claim the daily bonus 7 days in a row',
      'ach.classic10': 'Classic Master',
      'ach.classic10.desc': 'Play Classic mode 10 times',
      'ach.chase5': 'Untouchable',
      'ach.chase5.desc': 'Play Chase mode 5 times',
      'ach.time5': 'Racer',
      'ach.time5.desc': 'Play Timed mode 5 times',
      'ach.soft5': 'Soft Landing',
      'ach.soft5.desc': 'Play Wall-less mode 5 times',
      'ach.combo5': 'Streak Player',
      'ach.combo5.desc': 'Reach a ×5 combo in a game',
      'ach.combo10': 'Combo King',
      'ach.combo10.desc': 'Reach a ×10 combo in a game',
      'ach.rich2': 'Millionaire',
      'ach.rich2.desc': 'Save up 2000 coins',
      'ach.a500': 'Fruit Tycoon',
      'ach.a500.desc': 'Eat 500 apples',
      'ach.lvl10': 'Experienced',
      'ach.lvl10.desc': 'Reach level 10',
      'q_apples': 'Apple Day',
      'q_apples.desc': 'Eat 20 apples',
      'q_score': 'Record Breaker',
      'q_score.desc': 'Score 50 points in a game',
      'q_games': 'Marathoner',
      'q_games.desc': 'Play 3 games',
      'q_bonus': 'Lucky',
      'q_bonus.desc': 'Collect 2 bonuses',
      'q_teleport': 'Portal Master',
      'q_teleport.desc': 'Play Teleport mode',
      'w_apples': 'Garden Season',
      'w_apples.desc': 'Eat 100 apples',
      'w_games': 'Marathon',
      'w_games.desc': 'Play 15 games',
      'w_best': 'Champion',
      'w_best.desc': 'Score 100 points in a game',
      'w_bonuses': 'Hunter',
      'w_bonuses.desc': 'Collect 10 bonuses',
      'w_modes': 'Explorer',
      'w_modes.desc': 'Play 5 non-classic games',
      'w_combo': 'Combo Master',
      'w_combo.desc': 'Reach a ×10 combo'
    }
  };

  var lang = 'ru';
  var forced = false;
  var STORE_KEY = 'neon_snake_lang';

  function normalize(l) {
    l = String(l || '').toLowerCase();
    if (l.indexOf('ru') === 0) return 'ru';
    return 'en';
  }

  function initialLang() {
    try {
      var m = window.location.href.match(/[?&#]lang=([a-z]{2})/i);
      if (m) {
        localStorage.setItem(STORE_KEY, m[1].toLowerCase());
        forced = true;
        return m[1];
      }
    } catch (e) {}
    try {
      var stored = localStorage.getItem(STORE_KEY);
      if (stored) {
        forced = true;
        return stored;
      }
    } catch (e) {}
    return (window.navigator && window.navigator.language) || '';
  }

  function t(key, params) {
    var s = (D[lang] && D[lang][key]);
    if (s === undefined) s = D.ru[key];
    if (s === undefined) s = key;
    if (params) {
      Object.keys(params).forEach(function (k) {
        s = s.split('{' + k + '}').join(params[k]);
      });
    }
    return s;
  }

  function applyMeta() {
    var ttl = t('app.title');
    if (document.title !== ttl) document.title = ttl;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('app.desc'));
  }

  function applyDom() {
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (el.hasAttribute('data-i18n-html')) {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    }
    var ts = document.querySelectorAll('[data-i18n-title]');
    for (var j = 0; j < ts.length; j++) {
      ts[j].setAttribute('title', t(ts[j].getAttribute('data-i18n-title')));
    }
    applyMeta();
  }

  function setLang(l) {
    lang = normalize(l);
    if (document.documentElement) document.documentElement.setAttribute('lang', lang);
    applyDom();
    try {
      window.dispatchEvent(new CustomEvent('i18n:changed'));
    } catch (e) {}
  }

  var initial = initialLang();
  setLang(initial);

  window.I18N = {
    t: t,
    setLang: setLang,
    applyDom: applyDom,
    lang: function () { return lang; },
    forced: function () { return forced; }
  };
})();
