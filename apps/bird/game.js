// Птичка: касание — взмах, нужно пролетать в просветы между трубами.
var W = 360, H = 540, BX = 90, R = 13, PW = 54, SPACE = 210;
var y, vy, pipes, points, waiting;

function addPipe(x) {
  var gap = Math.max(125, 170 - points);
  var prev = pipes.length ? pipes[pipes.length - 1].mid : H / 2;
  // новый просвет не дальше 140 точек от прошлого — всегда можно успеть
  var mid = Math.max(110, Math.min(H - 110, prev + (Math.random() * 2 - 1) * 140));
  pipes.push({ x: x, mid: mid, gap: gap, done: false });
}
function flap() { waiting = false; vy = -380; }

var game = App.runGame({
  key: 'bird', W: W, H: H,
  title: '🐤 Птичка', hint: 'Касайся экрана, чтобы взмахнуть крыльями.\nНа компьютере — пробел.',
  reset: function () {
    y = H / 2; vy = 0; points = 0; waiting = true; pipes = [];
    for (var i = 0; i < 3; i++) addPipe(W + 60 + i * SPACE);
  },
  update: function (dt) {
    if (waiting) return;
    vy += 1250 * dt;
    y += vy * dt;
    if (y < R) { y = R; vy = 0; }
    var v = Math.min(140 + points * 2, 210);
    for (var i = 0; i < pipes.length; i++) {
      var p = pipes[i];
      p.x -= v * dt;
      if (!p.done && p.x + PW < BX - R) { p.done = true; points++; }
      if (p.x < BX + R - 2 && p.x + PW > BX - R + 2 &&
          (y - R + 2 < p.mid - p.gap / 2 || y + R - 2 > p.mid + p.gap / 2)) return 'Игра окончена';
    }
    if (pipes[0].x < -PW) { pipes.shift(); addPipe(pipes[pipes.length - 1].x + SPACE); }
    if (y > H - R) return 'Игра окончена';
  },
  draw: function (c) {
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#2fbf71';
    pipes.forEach(function (p) {
      c.fillRect(p.x, 0, PW, p.mid - p.gap / 2);
      c.fillRect(p.x, p.mid + p.gap / 2, PW, H);
    });
    c.fillStyle = '#ffd93d';
    c.beginPath(); c.arc(BX, y, R, 0, 7); c.fill();
    c.fillStyle = '#000'; c.fillRect(BX + 4, y - 6, 4, 4);
    c.fillStyle = '#ff9f43'; c.fillRect(BX + R - 2, y - 1, 8, 5);
    if (waiting) {
      c.fillStyle = '#999'; c.font = '15px system-ui,sans-serif'; c.textAlign = 'center';
      c.fillText('Коснись экрана — полетели!', W / 2, H / 2 + 60);
    }
  },
  score: function () { return points; },
  status: function () { return '🐤 ' + points; }
});

game.stage.addEventListener('pointerdown', function () { if (game.playing()) flap(); });
document.addEventListener('keydown', function (e) {
  if (e.defaultPrevented || e.repeat || !game.playing()) return;
  if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flap(); }
});
