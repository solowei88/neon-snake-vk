(function () {
  'use strict';

  var CLOUD_KEY = 'save';
  var LEADER_KEY = 'neon_best';

  var bridge = window.vkBridge || window.vkConnect || null;
  var userInfo = null;
  var inited = false;
  var initPromise = null;

  function fallbackLang() {
    var nav = (navigator && navigator.language) || 'ru';
    return String(nav).toLowerCase().indexOf('ru') === 0 ? 'ru' : 'en';
  }

  function detectedLang() {
    if (userInfo && userInfo.lang) {
      return String(userInfo.lang).toLowerCase() === 'ru' ? 'ru' : 'en';
    }
    return fallbackLang();
  }

  function send(method, params) {
    if (!bridge) return Promise.reject(new Error('no-bridge'));
    return bridge.send(method, params || {});
  }

  function init() {
    if (inited) return Promise.resolve();
    if (initPromise) return initPromise;
    initPromise = Promise.resolve().then(function () {
      if (!bridge || !bridge.isEmbedded || !bridge.isEmbedded()) {
        inited = true;
        if (window.I18N && !I18N.forced()) I18N.setLang(detectedLang());
        return;
      }
      return bridge.send('VKWebAppInit').then(function () {
        return bridge.send('VKWebAppGetUserInfo');
      }).then(function (res) {
        userInfo = (res && res.data) ? res.data : (res || null);
        inited = true;
        if (window.I18N && !I18N.forced()) I18N.setLang(detectedLang());
        return loadFromCloud();
      }).catch(function () {
        inited = true;
      });
    });
    return initPromise;
  }

  function initAll() {
    return init().then(function () {
      return loadFromCloud();
    });
  }

  function ready() {
    // В VK закрытие загрузочного экрана происходит автоматически после VKWebAppInit
    // (он вызывается в init()). Отдельного Game Ready-события нет.
  }

  function isSDK() {
    return !!(bridge && bridge.isEmbedded && bridge.isEmbedded());
  }

  function isAuthorized() { return true; }
  function lang() { return detectedLang(); }
  function isTV() { return false; }

  function showRewarded(onRewarded) {
    if (!isSDK()) { onRewarded(); return; }
    send('VKWebAppShowNativeAds', { ad_format: 'reward' }).then(function (res) {
      if (res && res.result) onRewarded();
    }).catch(function () { onRewarded(); });
  }

  function showInterstitial() {
    if (!isSDK()) return;
    var now = Date.now();
    var last = PData.get('lastAdAt') || 0;
    if (now - last < 120000) return;
    PData.set('lastAdAt', now);
    send('VKWebAppShowNativeAds', { ad_format: 'interstitial' }).catch(function () {});
  }

  var bannerShown = false;
  function showBanner() {
    if (!isSDK() || bannerShown) return;
    bannerShown = true;
    send('VKWebAppShowBannerAd', {
      banner_location: 'bottom',
      banner_align: 'center',
      layout_type: 'overlay',
      can_close: false
    }).catch(function () {});
  }

  function hideBanner() {
    if (!isSDK() || !bannerShown) return;
    bannerShown = false;
    send('VKWebAppHideBannerAd').catch(function () {});
  }

  function submitScore() {
    // В VK результат регистрируется при открытии таблицы лидеров (VKWebAppShowLeaderBoardBox).
    return Promise.resolve(true);
  }

  function getLeaderboard() {
    if (!isSDK()) return Promise.resolve([]);
    return send('VKWebAppShowLeaderBoardBox', { user_result: PData.get('best') || 0 }).then(function () {
      return [];
    }).catch(function () { return []; });
  }

  function openAuth() { return Promise.resolve(); }

  function canReview() { return Promise.resolve(false); }
  function requestReview() { return Promise.resolve(false); }

  var syncTimer = null;
  function syncToCloud() {
    if (!isSDK()) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      send('VKWebAppStorageSet', { key: CLOUD_KEY, value: JSON.stringify(PData.getSnapshot()) }).catch(function () {});
    }, 800);
  }

  function loadFromCloud() {
    if (!isSDK()) return Promise.resolve();
    return send('VKWebAppStorageGet', { keys: [CLOUD_KEY] }).then(function (res) {
      var keys = (res && res.keys) || [];
      var found = null;
      for (var i = 0; i < keys.length; i++) {
        if (keys[i] && keys[i].key === CLOUD_KEY) { found = keys[i].value; break; }
      }
      if (!found) return false;
      try {
        var snap = JSON.parse(found);
        var local = PData.getSnapshot();
        if (snap.stats && snap.stats.gamesPlayed >= (local.stats.gamesPlayed || 0)) {
          PData.setData(snap);
        }
        return true;
      } catch (e) { return false; }
    }).catch(function () { return false; });
  }

  window.VKAPI = {
    init: initAll,
    ready: ready,
    isSDK: isSDK,
    isAuthorized: isAuthorized,
    lang: lang,
    isTV: isTV,
    showRewarded: showRewarded,
    showInterstitial: showInterstitial,
    showBanner: showBanner,
    hideBanner: hideBanner,
    submitScore: submitScore,
    getLeaderboard: getLeaderboard,
    openAuth: openAuth,
    canReview: canReview,
    requestReview: requestReview,
    syncToCloud: syncToCloud,
    leaderboardName: LEADER_KEY
  };
})();
