// Космобой: корабль следует за пальцем и стреляет сам.
var W = 360, H = 540, SY = 490, ER = 16;
var px, bullets, foes, stars, lives, points, time, shot, born, safe, keys = {};

function setShip(x) { px = Math.max(18, Math.min(W - 18, x)); }
function hurt() { lives--; safe = 1.2; } // после удара 1,2 с неуязвимости

var game = App.runGame({
  key: 'space', W: W, H: H,
  title: '🚀 Космобой', hint: 'Води пальцем — корабль летит и стреляет сам.\nНе пропускай врагов!',
  reset: function () {
    px = W / 2; lives = 3; points = 0; time = 0; shot = 0; born = 0.5; safe = 0;
    bullets = []; foes = []; stars = [];
    for (var i = 0; i < 30; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, v: 20 + Math.random() * 50 });
  },
  update: function (dt) {
    time += dt; safe -= dt;
    if (keys.ArrowLeft) setShip(px - 380 * dt);
    if (keys.ArrowRight) setShip(px + 380 * dt);
    if ((shot -= dt) <= 0) { shot = 0.2; bullets.push({ x: px, y: SY - 20 }); }
    if ((born -= dt) <= 0) {
      born = Math.max(0.4, 1.1 - time * 0.008);
      var strong = time > 20 && Math.random() < 0.25; // красный враг — 3 попадания
      foes.push({ x: 24 + Math.random() * (W - 48), y: -ER, hp: strong ? 3 : 1, strong: strong,
                  v: Math.min(80 + time, 190) * (strong ? 0.75 : 1) });
    }
    stars.forEach(function (s) { s.y += s.v * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
    bullets.forEach(function (b) { b.y -= 500 * dt; });
    foes.forEach(function (f) {
      f.y += f.v * dt;
      bullets.forEach(function (b) {
        if (f.hp > 0 && !b.hit && Math.abs(b.x - f.x) < ER + 2 && Math.abs(b.y - f.y) < ER + 6) {
          b.hit = true;
          if (--f.hp <= 0) points += f.strong ? 30 : 10;
        }
      });
      if (f.hp <= 0) return;
      if (Math.abs(f.x - px) < ER + 12 && Math.abs(f.y - SY) < ER + 12) { f.hp = 0; if (safe <= 0) hurt(); }
      else if (f.y > H + ER) { f.hp = 0; if (safe <= 0) hurt(); }
    });
    // улетевшее и сбитое сразу убираем — память не растёт
    bullets = bullets.filter(function (b) { return !b.hit && b.y > -10; });
    foes = foes.filter(function (f) { return f.hp > 0; });
    if (lives <= 0) return 'Игра окончена';
  },
  draw: function (c) {
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#4a5560';
    stars.forEach(function (s) { c.fillRect(s.x, s.y, 2, 2); });
    c.fillStyle = '#ffd93d';
    bullets.forEach(function (b) { c.fillRect(b.x - 2, b.y - 6, 4, 12); });
    foes.forEach(function (f) {
      c.fillStyle = f.strong ? '#ff5252' : '#8c7bff';
      c.fillRect(f.x - ER, f.y - ER + 6, ER * 2, ER * 2 - 12);
      c.fillRect(f.x - ER + 6, f.y - ER, ER * 2 - 12, ER * 2);
      c.fillStyle = '#000';
      c.fillRect(f.x - 8, f.y - 4, 5, 6); c.fillRect(f.x + 3, f.y - 4, 5, 6);
    });
    if (safe > 0 && Math.floor(safe * 10) % 2) return; // мигаем, пока неуязвимы
    c.fillStyle = '#00b4ff';
    c.beginPath();
    c.moveTo(px, SY - 18); c.lineTo(px + 16, SY + 14); c.lineTo(px, SY + 7); c.lineTo(px - 16, SY + 14);
    c.fill();
  },
  score: function () { return points; },
  status: function () { return '⭐ ' + points + '  ❤️ ' + lives; }
});

function follow(e) {
  if (!game.playing()) return;
  var r = game.canvas.getBoundingClientRect();
  setShip((e.clientX - r.left) / r.width * W);
}
game.stage.addEventListener('pointerdown', follow);
game.stage.addEventListener('pointermove', follow);
document.addEventListener('keydown', function (e) { keys[e.key] = true; });
document.addEventListener('keyup', function (e) { keys[e.key] = false; });
window.addEventListener('blur', function () { keys = {}; });
