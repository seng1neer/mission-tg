// Общее для стартовой страницы и игр: связь с Telegram, рекорды, игровой цикл.
(function () {
  var TG = window.Telegram && window.Telegram.WebApp;
  var inTelegram = !!(TG && TG.initData);
  function ver(v) { return inTelegram && TG.isVersionAtLeast(v); }

  // backUrl — куда ведёт кнопка «Назад» в шапке Telegram (нет — кнопка скрыта)
  function initPage(backUrl) {
    if (!TG) return;
    TG.ready();
    TG.expand();
    try { TG.setHeaderColor('#000000'); TG.setBackgroundColor('#000000'); } catch (e) {}
    if (ver('6.1')) {
      TG.BackButton.show();
      if (backUrl) TG.BackButton.onClick(function () { location.replace(backUrl); });
      else TG.BackButton.hide();
    }
  }

  // ---- рекорды: память устройства + облако Telegram ----
  function localBest(key) {
    try { return +localStorage.getItem('best_' + key) || 0; } catch (e) { return 0; }
  }
  function setLocal(key, n) { try { localStorage.setItem('best_' + key, n); } catch (e) {} }
  function loadBest(key, cb) {
    cb(localBest(key));
    if (!ver('6.9')) return;
    TG.CloudStorage.getItem('best_' + key, function (err, v) {
      var n = Math.max(+v || 0, localBest(key));
      if (err) return;
      if (n > (+v || 0)) saveBest(key, n); else setLocal(key, n);
      cb(n);
    });
  }
  function saveBest(key, n) {
    setLocal(key, n);
    if (ver('6.9')) TG.CloudStorage.setItem('best_' + key, String(n), function () {});
  }

  // ---- игровой цикл ----
  // g: { key, W, H, title, hint, reset(), update(dt), draw(ctx), score() }
  function runGame(g) {
    var $ = function (id) { return document.getElementById(id); };
    var canvas = $('c'), ctx = canvas.getContext('2d'), stage = $('stage');
    var state = 'menu', last = 0, raf = 0, best = 0;

    initPage('../');
    if (ver('7.7')) TG.disableVerticalSwipes(); // свайп вниз не закрывает игру
    loadBest(g.key, function (n) { best = Math.max(best, n); hud(); });

    function hud() {
      var t = g.status() + '  ·  🏆 ' + best;
      if ($('hud').textContent !== t) $('hud').textContent = t;
    }
    function overlay(title, text, button) {
      $('o-title').textContent = title;
      $('o-text').textContent = text;
      $('o-btn').textContent = button;
      $('overlay').hidden = false;
    }
    // Размер поля под экран. Чёткость не выше 2x — так телефону легче рисовать.
    function fit() {
      var k = Math.min(stage.clientWidth / g.W, stage.clientHeight / g.H);
      if (!(k > 0)) return;
      var d = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.width = Math.floor(g.W * k) + 'px';
      canvas.style.height = Math.floor(g.H * k) + 'px';
      canvas.width = Math.floor(g.W * k * d);
      canvas.height = Math.floor(g.H * k * d);
      ctx.setTransform(canvas.width / g.W, 0, 0, canvas.height / g.H, 0, 0);
      g.draw(ctx);
    }
    function frame(t) {
      if (state !== 'play') return;
      raf = requestAnimationFrame(frame);
      // После подвисания не догоняем пропущенное время: шаг не больше 50 мс
      var dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      if (dt <= 0) return;
      var over = g.update(dt);
      g.draw(ctx);
      if (g.score() > best) best = g.score();
      hud();
      if (over) finish(over);
    }
    function go() {
      state = 'play';
      $('overlay').hidden = true;
      last = performance.now();
      cancelAnimationFrame(raf); // гарантия, что цикл всегда один
      raf = requestAnimationFrame(frame);
    }
    function stop(s) { state = s; cancelAnimationFrame(raf); }
    function keepBest() { if (g.score() > localBest(g.key)) saveBest(g.key, g.score()); }
    function pause() {
      if (state !== 'play') return;
      stop('pause');
      keepBest();
      overlay('Пауза', 'Счёт: ' + g.score(), 'Продолжить');
    }
    function finish(title) {
      stop('over');
      var record = g.score() > localBest(g.key);
      keepBest();
      overlay(title, 'Счёт: ' + g.score() + (record ? '\n🏆 Новый рекорд!' : ''), 'Ещё раз');
      try { if (ver('6.1')) TG.HapticFeedback.notificationOccurred('warning'); } catch (e) {}
    }
    function press() {
      if (state === 'play') return;
      if (state !== 'pause') g.reset();
      go();
    }

    $('o-btn').onclick = press;
    $('pause').onclick = pause;
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    window.addEventListener('blur', pause);
    window.addEventListener('pagehide', pause);
    window.addEventListener('resize', fit);
    if (TG) { TG.onEvent('deactivated', pause); TG.onEvent('viewportChanged', fit); }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') pause();
      else if (state !== 'play' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(); }
    });

    g.reset();
    fit();
    hud();
    overlay(g.title, g.hint, 'Играть');
    return { playing: function () { return state === 'play'; }, canvas: canvas, stage: stage };
  }

  window.App = { initPage: initPage, loadBest: loadBest, runGame: runGame };
})();
