// Rules of the game, no drawing. Buttons: l left, r right, d soft drop, u rotate, x hard drop.
const WIDTH = 10, HEIGHT = 20;
const SHAPES = {
  I: ['....', 'IIII', '....', '....'], O: ['OO', 'OO'],
  J: ['J..', 'JJJ', '...'], L: ['..L', 'LLL', '...'], T: ['.T.', 'TTT', '...'],
  S: ['.SS', 'SS.', '...'], Z: ['ZZ.', '.ZZ', '...'],
};
const KICKS = [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]];
const REPEAT_DELAY = 170, REPEAT_EVERY = 45, LOCK_DELAY = 500, LOCK_RESETS = 15, SOFT_MS = 45;

const cellsOf = (m, x, y) =>
  m.flatMap((row, j) => [...row].flatMap((c, i) => (c === '.' ? [] : [[x + i, y + j]])));

function newGame(random = Math.random) {
  let bag = [], fall, ground, resets, repeat = 0;
  const held = {};
  const g = { board: Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('')), score: 0, lines: 0, level: 1, over: false };

  const draw = () => {
    if (!bag.length) {
      bag = Object.keys(SHAPES);
      for (let i = 6; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return bag.pop();
  };
  const hits = (m, x, y) => cellsOf(m, x, y).some(([i, j]) => i < 0 || i >= WIDTH || j >= HEIGHT || g.board[j]?.[i]);
  const place = (m, x, y) => {
    if (hits(m, x, y)) return false;
    // Each successful move on the ground buys more time, up to a limit.
    if (hits(g.shape, g.x, g.y + 1) && resets++ < LOCK_RESETS) ground = 0;
    Object.assign(g, { shape: m, x, y });
    return true;
  };
  const spawn = () => {
    g.type = g.next ?? draw();
    g.next = draw();
    g.shape = SHAPES[g.type];
    g.x = Math.floor((WIDTH - g.shape.length) / 2);
    g.y = g.type === 'I' ? -1 : 0;
    fall = ground = resets = 0;
    g.over = hits(g.shape, g.x, g.y);
  };
  const lock = () => {
    const cells = cellsOf(g.shape, g.x, g.y);
    for (const [i, j] of cells) if (j >= 0) g.board[j][i] = g.type;
    if (cells.some(([, j]) => j < 0)) return void (g.over = true);
    const rest = g.board.filter(row => row.includes(''));
    const cleared = HEIGHT - rest.length;
    g.board = [...Array.from({ length: cleared }, () => Array(WIDTH).fill('')), ...rest];
    g.score += [0, 100, 300, 500, 800][cleared] * g.level;
    g.lines += cleared;
    g.level = 1 + Math.floor(g.lines / 10);
    spawn();
  };

  g.ghostY = () => {
    let y = g.y;
    while (!hits(g.shape, g.x, y + 1)) y++;
    return y;
  };
  g.press = b => {
    if (g.over) return;
    held[b] = true;
    if (b === 'l' || b === 'r') {
      held[b === 'l' ? 'r' : 'l'] = false;
      repeat = 0;
      place(g.shape, g.x + (b === 'l' ? -1 : 1), g.y);
    } else if (b === 'u') {
      const turned = [...g.shape[0]].map((_, i) => g.shape.map(row => row[i]).reverse().join(''));
      KICKS.some(([dx, dy]) => place(turned, g.x + dx, g.y + dy));
    } else if (b === 'x') {
      const y = g.ghostY();
      g.score += 2 * (y - g.y);
      g.y = y;
      lock();
    }
  };
  g.release = b => { held[b] = false; };
  g.tick = ms => {
    if (g.over) return;
    if (held.l || held.r) {
      for (repeat += ms; repeat >= REPEAT_DELAY; repeat -= REPEAT_EVERY) place(g.shape, g.x + (held.l ? -1 : 1), g.y);
    }
    const speed = 1000 * Math.max(0.05, 0.8 - (g.level - 1) * 0.007) ** (g.level - 1);
    const step = held.d ? Math.min(SOFT_MS, speed) : speed;
    for (fall += ms; fall >= step && !hits(g.shape, g.x, g.y + 1); fall -= step) {
      g.y++;
      ground = 0;
      if (held.d) g.score++;
    }
    if (!hits(g.shape, g.x, g.y + 1)) return;
    fall = 0;
    ground += ms;
    if (ground >= LOCK_DELAY) lock();
  };
  spawn();
  return g;
}

if (typeof module === 'object') module.exports = { newGame, SHAPES, WIDTH, HEIGHT };
