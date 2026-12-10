// Прыгун: сам отскакивает от платформ, палец ведёт его влево-вправо. Цель — выше.
var W = 360, H = 540, PW = 66, R = 14;
var x, y, vy, goal, plats, height, keys = {};

// Новая платформа выше предыдущей; прыжок достаёт примерно на 190 точек, шаг не больше 125
function addPlat() {
  var hard = Math.min(height / 8000, 1);
  var last = plats[plats.length - 1];
  var moving = height > 1500 && Math.random() < 0.15 + hard * 0.25;
  plats.push({ x: Math.random() * (W - PW), y: last.y - (60 + hard * 35 + Math.random() * 30),
               v: moving ? (Math.random() < 0.5 ? -60 : 60) : 0 });
}

var game = App.runGame({
  key: 'jump', W: W, H: H,
  title: '🦘 Прыгун', hint: 'Води пальцем влево и вправо.\nПрыгай по платформам всё выше!',
  reset: function () {
    x = goal = W / 2; y = 440; vy = -650; height = 0;
    plats = [{ x: W / 2 - PW / 2, y: 490, v: 0 }];
    while (plats[plats.length - 1].y > -20) addPlat();
  },
  update: function (dt) {
    if (keys.ArrowLeft) goal = x - 60;
    if (keys.ArrowRight) goal = x + 60;
    goal = Math.max(R, Math.min(W - R, goal));
    var d = goal - x, m = 520 * dt;
    x += Math.max(-m, Math.min(m, d));
    var foot = y + R;
    vy += 1100 * dt;
    y += vy * dt;
    plats.forEach(function (p) {
      p.x += p.v * dt;
      if (p.x < 0) { p.x = 0; p.v = Math.abs(p.v); }
      if (p.x > W - PW) { p.x = W - PW; p.v = -Math.abs(p.v); }
      // отскок только сверху: ноги были над платформой, стали под ней
      if (vy > 0 && foot <= p.y && y + R >= p.y && x > p.x - R + 4 && x < p.x + PW + R - 4) { y = p.y - R; vy = -650; }
    });
    if (y < 230) { // «камера»: сдвигаем весь мир вниз
      var s = 230 - y;
      y = 230; height += s;
      plats.forEach(function (p) { p.y += s; });
      while (plats[0].y > H + 20) plats.shift();
      while (plats[plats.length - 1].y > -20) addPlat();
    }
    if (y > H + R) return 'Игра окончена';
  },
  draw: function (c) {
    c.clearRect(0, 0, W, H);
    plats.forEach(function (p) { c.fillStyle = p.v ? '#00b4ff' : '#2fbf71'; c.fillRect(p.x, p.y, PW, 10); });
    c.fillStyle = '#ff9f43';
    c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    c.fillStyle = '#000';
    c.fillRect(x - 7, y - 5, 4, 5); c.fillRect(x + 3, y - 5, 4, 5);
  },
  score: function () { return Math.floor(height / 10); },
  status: function () { return '⬆️ ' + Math.floor(height / 10); }
});

function follow(e) {
  if (!game.playing()) return;
  var r = game.canvas.getBoundingClientRect();
  goal = (e.clientX - r.left) / r.width * W;
}
game.stage.addEventListener('pointerdown', follow);
game.stage.addEventListener('pointermove', follow);
document.addEventListener('keydown', function (e) {
  keys[e.key] = true;
  if (game.playing() && e.key.indexOf('Arrow') === 0) e.preventDefault();
});
document.addEventListener('keyup', function (e) { keys[e.key] = false; });
window.addEventListener('blur', function () { keys = {}; });
