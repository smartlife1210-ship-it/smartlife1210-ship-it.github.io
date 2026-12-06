const J = require('./engine.js');
function match(l0, l1, games, seed0) {
  const res = { w0: 0, w1: 0, draw: 0, plies: 0, why: {} };
  for (let i = 0; i < games; i++) {
    const g = J.newGame({ seed: seed0 + i * 7919, reveal: i % 2 === 0 });
    const b = [J.newBrain(g, 0), J.newBrain(g, 1)];
    const lv = [l0, l1];
    while (!g.over) {
      const m = J.chooseMove(g, b[g.turn], lv[g.turn]);
      const ev = J.play(g, m);
      J.observe(b[0], g, ev); J.observe(b[1], g, ev);
    }
    res.plies += g.ply; res.why[g.over.why] = (res.why[g.over.why] || 0) + 1;
    if (g.over.winner === 0) res.w0++; else if (g.over.winner === 1) res.w1++; else res.draw++;
  }
  res.plies = Math.round(res.plies / games);
  return res;
}
const t = Date.now();
for (const [a, b] of [['easy', 'easy'], ['normal', 'easy'], ['easy', 'normal'], ['hard', 'normal'], ['normal', 'hard'], ['hard', 'easy']]) {
  console.log(a, 'vs', b, JSON.stringify(match(a, b, 120, 11)));
}
console.log('秒', (Date.now() - t) / 1000);
