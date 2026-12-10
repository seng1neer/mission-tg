// Арканоид: платформа следует за пальцем, мячик разбивает кирпичи.
var W = 360, H = 520, R = 7, PW = 76, PH = 12, PY = 480;
var COLS = 8, BW = 41, BH = 18, GAP = 3, LEFT = (W - COLS * (BW + GAP) + GAP) / 2, TOP = 40;
var COLORS = ['#ff5252', '#ff9f43', '#ffd93d', '#2fbf71', '#00b4ff', '#8c7bff', '#ff6bd6'];
var px, ball, bricks, lives, level, points, stuck, keys = {};

function speed() { return Math.min(300 + (level - 1) * 25, 480); }
function toPaddle() { stuck = true; ball = { x: px, y: PY - R - 1, vx: 0, vy: 0 }; }
function build() {
  bricks = [];
  var rows = Math.min(3 + level, 7);
  for (var r = 0; r < rows; r++) for (var i = 0; i < COLS; i++)
    bricks.push({ x: LEFT + i * (BW + GAP), y: TOP + r * (BH + GAP), color: COLORS[r] });
}
// a — угол от вертикали вверх
function aim(a) { ball.vx = speed() * Math.sin(a); ball.vy = -speed() * Math.cos(a); }
function launch() {
  if (!stuck) return;
  stuck = false;
  aim((Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.3));
}

function moveBall(dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  // знак скорости задаём явно, поэтому мяч не может застрять в стене
  if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); }
  if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx); }
  if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy); }
  if (ball.vy > 0 && ball.y + R >= PY && ball.y - R <= PY + PH && Math.abs(ball.x - px) <= PW / 2 + R) {
    var hit = Math.max(-1, Math.min(1, (ball.x - px) / (PW / 2)));
    ball.y = PY - R;
    aim(hit * 1.05); // край платформы отбивает под углом до 60°
  }
  for (var i = 0; i < bricks.length; i++) {
    var b = bricks[i];
    var nx = Math.max(b.x, Math.min(ball.x, b.x + BW)), ny = Math.max(b.y, Math.min(ball.y, b.y + BH));
    var dx = ball.x - nx, dy = ball.y - ny;
    if (dx * dx + dy * dy > R * R) continue;
    if (Math.abs(dx) > Math.abs(dy)) ball.vx = Math.sign(dx) * Math.abs(ball.vx);
    else ball.vy = (dy ? Math.sign(dy) : -Math.sign(ball.vy)) * Math.abs(ball.vy);
    bricks.splice(i, 1);
    points += 10;
    return; // один кирпич за шаг
  }
}

function setPaddle(x) {
  px = Math.max(PW / 2, Math.min(W - PW / 2, x));
  if (stuck) ball.x = px;
}

var game = App.runGame({
  key: 'arkanoid', W: W, H: H,
  title: '🧱 Арканоид', hint: 'Води пальцем — платформа едет за ним.\nКоснись экрана, чтобы запустить мяч.',
  reset: function () {
    px = W / 2; lives = 3; level = 1; points = 0;
    build(); toPaddle();
  },
  update: function (dt) {
    if (keys.ArrowLeft) setPaddle(px - 420 * dt);
    if (keys.ArrowRight) setPaddle(px + 420 * dt);
    if (stuck) return;
    // Двигаем мяч маленькими шажками (до 4 точек), чтобы не пролетал сквозь кирпичи
    var n = Math.ceil(speed() * dt / 4);
    for (var i = 0; i < n; i++) moveBall(dt / n);
    if (!bricks.length) { level++; build(); toPaddle(); return; }
    if (ball.y > H + R) {
      lives--;
      if (lives <= 0) return 'Игра окончена';
      toPaddle();
    }
  },
  draw: function (c) {
    c.clearRect(0, 0, W, H);
    bricks.forEach(function (b) { c.fillStyle = b.color; c.fillRect(b.x, b.y, BW, BH); });
    c.fillStyle = '#00b4ff';
    c.fillRect(px - PW / 2, PY, PW, PH);
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(ball.x, ball.y, R, 0, 7);
    c.fill();
    if (stuck) {
      c.fillStyle = '#888';
      c.font = '15px system-ui,sans-serif';
      c.textAlign = 'center';
      c.fillText('Коснись экрана — мяч полетит', W / 2, 330);
    }
  },
  score: function () { return points; },
  status: function () { return '⭐ ' + points + '  ❤️ ' + lives + '  ур. ' + level; }
});

function follow(e) {
  var r = game.canvas.getBoundingClientRect();
  setPaddle((e.clientX - r.left) / r.width * W);
}
game.stage.addEventListener('pointerdown', function (e) {
  if (game.playing()) { follow(e); launch(); }
});
game.stage.addEventListener('pointermove', function (e) { if (game.playing()) follow(e); });
document.addEventListener('keydown', function (e) {
  keys[e.key] = true;
  if (game.playing() && (e.key === ' ' || e.key === 'ArrowUp')) { e.preventDefault(); launch(); }
});
document.addEventListener('keyup', function (e) { keys[e.key] = false; });
window.addEventListener('blur', function () { keys = {}; });
