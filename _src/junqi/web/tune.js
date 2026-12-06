const J = require('./engine.js');
function match(games, seed0) {
  let w = 0, l = 0, d = 0;
  for (let i = 0; i < games; i++) {
    const g = J.newGame({ seed: seed0 + i * 7919, reveal: i % 2 === 0 });
    const hs = i % 4 < 2 ? 0 : 1; // 換邊
    const b = [J.newBrain(g, 0), J.newBrain(g, 1)];
    while (!g.over) { const lv = g.turn === hs ? 'hard' : 'normal'; const ev = J.play(g, J.chooseMove(g, b[g.turn], lv)); J.observe(b[0], g, ev); J.observe(b[1], g, ev); }
    if (g.over.winner === hs) w++; else if (g.over.winner === null) d++; else l++;
  }
  return [w, l, d];
}
const variants = JSON.parse(process.argv[2]);
for (const v of variants) { Object.assign(J.LEVELS.hard, v); console.log(JSON.stringify(v), match(80, 101)); }
