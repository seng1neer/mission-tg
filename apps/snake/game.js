// Змейка: поле из клеток, змейка шагает по таймеру, свайп меняет направление.
var COLS = 15, ROWS = 20, S = 20;
var snake, dir, turns, food, acc, points;

// Еду ставим только в свободную клетку: собираем их список, а не гадаем наугад
function placeFood() {
  var free = [];
  for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++)
    if (!snake.some(function (p) { return p.x === x && p.y === y; })) free.push({ x: x, y: y });
  food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
}

function turn(x, y) {
  var d = turns.length ? turns[turns.length - 1] : dir;
  // разворот на месте и повтор того же направления не принимаем
  if (turns.length < 2 && x * d.x + y * d.y === 0) turns.push({ x: x, y: y });
}

function step() {
  if (turns.length) dir = turns.shift();
  var h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  var eat = food && h.x === food.x && h.y === food.y;
  if (!eat) snake.pop(); // хвост уходит раньше проверки: на его место можно встать
  if (h.x < 0 || h.y < 0 || h.x >= COLS || h.y >= ROWS ||
      snake.some(function (p) { return p.x === h.x && p.y === h.y; })) return 'Игра окончена';
  snake.unshift(h);
  if (eat) {
    points++;
    placeFood();
    if (!food) return 'Победа! 🎉';
  }
}

var game = App.runGame({
  key: 'snake', W: COLS * S, H: ROWS * S,
  title: '🐍 Змейка', hint: 'Проведи пальцем, чтобы повернуть.\nНа компьютере — стрелки.',
  reset: function () {
    snake = [{ x: 7, y: 12 }, { x: 7, y: 13 }, { x: 7, y: 14 }];
    dir = { x: 0, y: -1 }; turns = []; acc = 0; points = 0;
    placeFood();
  },
  update: function (dt) {
    acc += dt;
    var delay = Math.max(0.08, 0.18 - points * 0.003); // чем больше счёт, тем быстрее
    if (acc < delay) return;
    acc -= delay;
    return step();
  },
  draw: function (c) {
    c.clearRect(0, 0, COLS * S, ROWS * S);
    if (food) {
      c.fillStyle = '#ff5252';
      c.beginPath();
      c.arc(food.x * S + S / 2, food.y * S + S / 2, S * 0.38, 0, 7);
      c.fill();
    }
    snake.forEach(function (p, i) {
      c.fillStyle = i ? '#2fbf71' : '#7dffb0';
      c.fillRect(p.x * S + 1, p.y * S + 1, S - 2, S - 2);
    });
  },
  score: function () { return points; },
  status: function () { return '🍎 ' + points; }
});

var from = null; // откуда начался свайп
document.addEventListener('pointerdown', function (e) { from = { x: e.clientX, y: e.clientY }; });
document.addEventListener('pointermove', function (e) {
  if (!from || !game.playing()) return;
  var dx = e.clientX - from.x, dy = e.clientY - from.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
  if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy));
  from = { x: e.clientX, y: e.clientY }; // можно повернуть ещё раз, не отрывая палец
});
['pointerup', 'pointercancel'].forEach(function (n) {
  document.addEventListener(n, function () { from = null; });
});
document.addEventListener('keydown', function (e) {
  var k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (k && game.playing()) { e.preventDefault(); turn(k[0], k[1]); }
});
