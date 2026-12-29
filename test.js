// node test.js
const assert = require('assert');
const { newGame, SHAPES, WIDTH, HEIGHT } = require('./game.js');
const give = (g, type, x, y = 0) => Object.assign(g, { type, shape: SHAPES[type], x, y });
const fillRows = (g, n, gap) => { for (let j = HEIGHT - n; j < HEIGHT; j++) g.board[j] = g.board[j].map((_, i) => (i === gap ? '' : 'J')); };

// Four rows at once score 800 and leave the board empty.
let g = newGame();
fillRows(g, 4, 0);
give(g, 'I', 0);
g.press('u');
for (let i = 0; i < 5; i++) g.press('l');
g.press('x');
assert.equal(g.lines, 4);
assert.ok(g.score >= 800);
assert.ok(g.board.flat().every(c => !c));

// Tenth line raises the level.
g = newGame();
g.lines = 9;
fillRows(g, 1, 0);
give(g, 'I', 0); g.press('u'); for (let i = 0; i < 5; i++) g.press('l'); g.press('x');
assert.equal(g.level, 2);

// A piece against the wall still turns.
g = newGame();
give(g, 'I', 3, 5);
g.press('u');
for (let i = 0; i < 9; i++) g.press('r');
g.press('u');
assert.ok(g.shape.includes('IIII'), 'kicked off the wall');

// Holding a direction reaches the wall and stays inside it; letting go stops it.
g = newGame();
give(g, 'O', 4);
g.press('l'); for (let i = 0; i < 40; i++) g.tick(16);
assert.equal(g.x, 0);
g.release('l'); g.press('r'); g.release('r');
const x = g.x; g.tick(400); assert.equal(g.x, x);

// A piece on the ground locks by itself, even when it is spun forever.
g = newGame();
give(g, 'T', 3, HEIGHT - 2);
for (let i = 0; i < 400; i++) { g.press('u'); g.tick(16); }
assert.ok(g.board.flat().some(Boolean), 'spinning cannot stall the game');

// Stacking to the top ends the game, and every bag of seven holds each shape once.
g = newGame();
const seen = [];
while (!g.over) { seen.push(g.type); g.press('x'); }
assert.equal(new Set(seen.slice(0, 7)).size, 7);
assert.ok(g.board.every(row => row.length === WIDTH) && g.board.length === HEIGHT);
console.log('ok');
