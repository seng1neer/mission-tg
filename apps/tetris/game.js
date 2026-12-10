// Тетрис: поле 10×20, справа показана следующая фигура.
var COLS = 10, ROWS = 20, S = 24, SIDE = 88;
var SHAPES = [
  { c: '#00b4ff', m: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]] },
  { c: '#ffd93d', m: [[1,1],[1,1]] },
  { c: '#8c7bff', m: [[0,1,0],[1,1,1],[0,0,0]] },
  { c: '#2fbf71', m: [[0,1,1],[1,1,0],[0,0,0]] },
  { c: '#ff5252', m: [[1,1,0],[0,1,1],[0,0,0]] },
  { c: '#4d7cff', m: [[1,0,0],[1,1,1],[0,0,0]] },
  { c: '#ff9f43', m: [[0,0,1],[1,1,1],[0,0,0]] }
];
var grid, cur, next, bag, acc, points, lines, level, dead, pieceNo;

// «Мешок»: каждые 7 фигур — все разные, долгого невезения не бывает
function draft() {
  if (!bag.length) {
    bag = SHAPES.slice();
    for (var i = 6; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
  }
  return bag.pop();
}
function free(m, px, py) {
  for (var y = 0; y < m.length; y++) for (var x = 0; x < m.length; x++) {
    if (!m[y][x]) continue;
    var gx = px + x, gy = py + y;
    if (gx < 0 || gx >= COLS || gy >= ROWS || (gy >= 0 && grid[gy][gx])) return false;
  }
  return true;
}
function spawn() {
  cur = { c: next.c, m: next.m, x: Math.floor((COLS - next.m.length) / 2), y: 0 };
  next = draft(); acc = 0; pieceNo++;
  if (!free(cur.m, cur.x, cur.y)) dead = true;
}
function move(dx) { if (free(cur.m, cur.x + dx, cur.y)) cur.x += dx; }
function rotate() {
  var n = cur.m.length;
  var m = cur.m.map(function (row, y) { return row.map(function (_, x) { return cur.m[n - 1 - x][y]; }); });
  // у стены чуть сдвигаем фигуру, чтобы поворот получился
  var kicks = [0, 1, -1, 2, -2];
  for (var i = 0; i < kicks.length; i++)
    if (free(m, cur.x + kicks[i], cur.y)) { cur.m = m; cur.x += kicks[i]; return; }
}
function land() {
  cur.m.forEach(function (row, y) { row.forEach(function (v, x) { if (v) grid[cur.y + y][cur.x + x] = cur.c; }); });
  grid = grid.filter(function (row) { return row.some(function (v) { return !v; }); });
  var n = ROWS - grid.length;
  while (grid.length < ROWS) grid.unshift(new Array(COLS).fill(0));
  points += [0, 100, 300, 500, 800][n] * level;
  lines += n;
  level = 1 + Math.floor(lines / 10);
  spawn();
}
function down() { acc = 0; if (free(cur.m, cur.x, cur.y + 1)) cur.y++; else land(); }
function drop() { while (free(cur.m, cur.x, cur.y + 1)) cur.y++; land(); }

function cell(c, x, y, color) { c.fillStyle = color; c.fillRect(x + 1, y + 1, S - 2, S - 2); }
function shape(c, m, ox, oy, color) {
  for (var y = 0; y < m.length; y++) for (var x = 0; x < m.length; x++)
    if (m[y][x]) cell(c, ox + x * S, oy + y * S, color);
}

var game = App.runGame({
  key: 'tetris', W: COLS * S + SIDE, H: ROWS * S,
  title: '🧩 Тетрис', hint: 'Коснись — повернуть.\nВеди в стороны или вниз — двигать.\nРезко вниз — уронить.',
  reset: function () {
    grid = []; for (var i = 0; i < ROWS; i++) grid.push(new Array(COLS).fill(0));
    bag = []; points = 0; lines = 0; level = 1; dead = false; pieceNo = 0;
    next = draft(); spawn();
  },
  update: function (dt) {
    acc += dt;
    if (!dead && acc >= Math.max(0.09, 0.8 * Math.pow(0.85, level - 1))) down();
    if (dead) return 'Игра окончена';
  },
  draw: function (c) {
    c.clearRect(0, 0, COLS * S + SIDE, ROWS * S);
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) if (grid[y][x]) cell(c, x * S, y * S, grid[y][x]);
    // бледная тень — куда упадёт фигура
    var gy = cur.y;
    while (!dead && free(cur.m, cur.x, gy + 1)) gy++;
    shape(c, cur.m, cur.x * S, gy * S, '#26313c');
    shape(c, cur.m, cur.x * S, cur.y * S, cur.c);
    c.fillStyle = '#333'; c.fillRect(COLS * S, 0, 1, ROWS * S);
    c.fillStyle = '#999'; c.font = '13px system-ui,sans-serif'; c.textAlign = 'center';
    c.fillText('Дальше', COLS * S + SIDE / 2, 24);
    c.save();
    c.translate(COLS * S + SIDE / 2 - next.m.length * S * 0.375, 40); c.scale(0.75, 0.75);
    shape(c, next.m, 0, 0, next.c);
    c.restore();
  },
  score: function () { return points; },
  status: function () { return '⭐ ' + points + '  ур. ' + level; }
});

// ---- управление пальцем ----
var t0 = null; // начало жеста; no — номер фигуры, чтобы жест не задел следующую
game.stage.addEventListener('pointerdown', function (e) {
  if (game.playing()) t0 = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, at: e.timeStamp, moved: false, no: pieceNo };
});
document.addEventListener('pointermove', function (e) {
  if (!t0 || !game.playing() || t0.no !== pieceNo) return;
  var stepPx = Math.max(16, game.canvas.clientWidth / (COLS + SIDE / S) * 0.9);
  while (Math.abs(e.clientX - t0.x) >= stepPx) {
    var d = Math.sign(e.clientX - t0.x);
    move(d); t0.x += d * stepPx; t0.moved = true;
  }
  while (e.clientY - t0.y >= stepPx && t0.no === pieceNo) { down(); t0.y += stepPx; t0.moved = true; }
});
document.addEventListener('pointerup', function (e) {
  var t = t0; t0 = null;
  if (!t || !game.playing() || t.no !== pieceNo) return;
  var dx = Math.abs(e.clientX - t.sx), dy = e.clientY - t.sy;
  if (dy > 60 && dy > dx * 2 && e.timeStamp - t.at < 250) drop();
  else if (!t.moved && dx < 14 && Math.abs(dy) < 14) rotate();
});
document.addEventListener('pointercancel', function () { t0 = null; });
document.addEventListener('keydown', function (e) {
  if (e.defaultPrevented || !game.playing() || dead) return;
  if (e.key === 'ArrowLeft') move(-1);
  else if (e.key === 'ArrowRight') move(1);
  else if (e.key === 'ArrowDown') down();
  else if (e.key === 'ArrowUp') rotate();
  else if (e.key === ' ') { if (!e.repeat) drop(); }
  else return;
  e.preventDefault();
});
