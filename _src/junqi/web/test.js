const J = require('./engine.js');
let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fails++; console.log('✗ ' + msg); } };
const { id } = J;
// 空棋盤上放棋子來測走法
function blank() { const g = J.newGame({ seed: 5, first: 0 }); g.board.fill(null); g.pieces = []; return g; }
function put(g, side, R, C, k) { const p = { id: g.pieces.length, side, kind: k, at: id(R, C), alive: true, known: false, moved: false }; g.pieces.push(p); g.board[p.at] = p.id; return p; }
const tos = (g, R, C) => J.movesFrom(g, id(R, C)).map((m) => m.to).sort((a, b) => a - b);
const has = (g, R, C, R2, C2) => tos(g, R, C).includes(id(R2, C2));

// 棋盤：60 格、行營 10、大本營 4
ok(J.CAMP.size === 10, '行營 10 個'); ok(J.HQ.size === 4, '大本營 4 個');
// 碰撞
ok(J.clash('司令', '軍長') === 'a', '司令吃軍長'); ok(J.clash('排長', '連長') === 'd', '排長輸連長');
ok(J.clash('團長', '團長') === 'both', '一樣大同歸於盡'); ok(J.clash('炸彈', '司令') === 'both', '炸彈同歸於盡');
ok(J.clash('司令', '炸彈') === 'both', '碰到炸彈同歸於盡'); ok(J.clash('工兵', '地雷') === 'a', '工兵挖地雷');
ok(J.clash('司令', '地雷') === 'd', '司令踩地雷會死'); ok(J.clash('炸彈', '地雷') === 'both', '炸彈炸地雷');
ok(J.clash('工兵', '軍旗') === 'flag', '工兵能拿軍旗');
ok(J.clash('司令', '地雷', 0) === 'd', '第一次踩地雷：踩的人陣亡'); ok(J.clash('排長', '地雷', 1) === 'both', '第二次踩地雷：地雷爆掉同歸於盡');
ok(J.clash('工兵', '地雷', 1) === 'a', '踩過的地雷工兵照樣挖'); ok(J.clash('炸彈', '地雷', 1) === 'both', '炸彈炸地雷'); ok(J.clash('炸彈', '軍旗') === 'flag', '炸彈能拿軍旗');
// 公路一步
let g = blank(); put(g, 0, 8, 2, '團長');
ok(tos(g, 8, 2).length >= 4, '行營中心可以斜走');
g = blank(); put(g, 0, 11, 0, '連長');
ok(JSON.stringify(tos(g, 11, 0)) === JSON.stringify([id(10, 0), id(11, 1)].sort((a, b) => a - b)), '最後一排角落只能走兩格');
// 大本營不能動
g = blank(); put(g, 0, 11, 1, '司令'); ok(tos(g, 11, 1).length === 0, '大本營裡的棋子不能動');
// 地雷軍旗不能動
g = blank(); put(g, 0, 10, 0, '地雷'); ok(tos(g, 10, 0).length === 0, '地雷不能動');
// 鐵路直線很遠
g = blank(); put(g, 0, 10, 0, '團長'); ok(has(g, 10, 0, 1, 0), '鐵路可以一路直衝到對面'); ok(has(g, 10, 0, 10, 4), '橫的鐵路直走');
ok(!has(g, 10, 0, 6, 4), '一般棋子鐵路不能轉彎');
// 工兵轉彎
g = blank(); put(g, 0, 10, 0, '工兵'); ok(has(g, 10, 0, 6, 4), '工兵鐵路可以轉彎'); ok(has(g, 10, 0, 1, 4), '工兵可以繞到對面');
// 擋住
g = blank(); put(g, 0, 10, 0, '團長'); put(g, 0, 8, 0, '排長'); ok(!has(g, 10, 0, 7, 0), '被自己人擋住'); 
g = blank(); put(g, 0, 10, 0, '團長'); put(g, 1, 4, 0, '排長'); ok(has(g, 10, 0, 4, 0), '可以沿鐵路攻擊第一個敵人'); ok(!has(g, 10, 0, 3, 0), '不能穿過敵人');
// 山界只有 0、2、4 行通
g = blank(); put(g, 0, 6, 1, '團長'); ok(!has(g, 6, 1, 5, 1), '第 1 行過不了山界');
g = blank(); put(g, 0, 6, 2, '團長'); ok(has(g, 6, 2, 5, 2), '中間可以過山界');
// 行營裡的敵人不能打
g = blank(); put(g, 0, 7, 0, '司令'); put(g, 1, 4, 1, '排長'); put(g, 0, 7, 1, '軍長'); put(g, 1, 4, 3, '排長');
g = blank(); put(g, 0, 8, 1, '司令'); put(g, 1, 0, 0, '軍旗'); put(g, 0, 7, 1, '排長');
const gg = blank(); put(gg, 0, 6, 1, '司令'); const camp = id(7, 1); put(gg, 1, 0, 0, '排長');
// 把一顆對方棋子放進我方行營，測試打不進去
put(gg, 1, 7, 1, '排長'); ok(!J.movesFrom(gg, id(6, 1)).some((m) => m.to === camp), '不能攻擊行營裡的棋子');
// 佈陣檢查
const R = J.rng(3); for (let i = 0; i < 300; i++) { const L = J.smartLayout(i % 2, R); ok(J.setupProblems(i % 2, L).length === 0, '自動佈陣合法 ' + i); }
const bad = J.smartLayout(0, R); const fk = Object.keys(bad).find((k) => bad[k] === '軍旗'); const other = Object.keys(bad).find((k) => J.toLocal(+k).r === 0);
const t = bad[other]; bad[other] = '軍旗'; bad[fk] = t; ok(J.setupProblems(0, bad).includes('軍旗要放在大本營'), '軍旗不在大本營要擋');
// 總司令陣亡亮軍旗
g = J.newGame({ seed: 9, first: 0 }); g.board.fill(null); g.pieces = []; const s1 = put(g, 0, 6, 2, '炸彈'); const s2 = put(g, 1, 5, 2, '司令'); put(g, 1, 0, 1, '軍旗'); put(g, 0, 11, 1, '軍旗'); put(g, 0, 7, 0, '連長'); put(g, 1, 4, 4, '連長');
J.play(g, { from: id(6, 2), to: id(5, 2) }); ok(g.pieces.find((p) => p.side === 1 && p.kind === '軍旗').known, '司令死了要亮軍旗');
// 拿軍旗贏
g = blank(); put(g, 0, 1, 1, '排長'); put(g, 1, 0, 1, '軍旗'); put(g, 0, 11, 1, '軍旗'); put(g, 1, 3, 3, '連長'); g.turn = 0; g.over = null;
J.play(g, { from: id(1, 1), to: id(0, 1) }); ok(g.over && g.over.winner === 0 && g.over.why === 'flag', '拿到軍旗就贏');
// 對方沒棋可走就輸
g = blank(); put(g, 0, 7, 0, '連長'); put(g, 1, 0, 1, '軍旗'); put(g, 1, 1, 0, '地雷'); put(g, 1, 4, 0, '排長'); put(g, 0, 11, 1, '軍旗'); g.turn = 0;
J.play(g, { from: id(7, 0), to: id(4, 0) }); ok(g.over && g.over.winner === 0 && g.over.why === 'nomove', '對方只剩不能動的棋子就輸');
// 說明書規則：鐵路最多三步、可以穿過自己的棋子
g = blank(); g.rail = 'three'; put(g, 0, 10, 0, '團長');
ok(has(g, 10, 0, 7, 0), '說明書：直走三步可以'); ok(!has(g, 10, 0, 6, 0), '說明書：第四步不行'); ok(has(g, 10, 0, 10, 3), '說明書：橫走三步');
g = blank(); g.rail = 'three'; put(g, 0, 10, 0, '團長'); put(g, 0, 9, 0, '排長'); ok(has(g, 10, 0, 8, 0), '說明書：可以穿過自己的棋子'); ok(!has(g, 10, 0, 9, 0), '說明書：不能停在自己棋子上');
g = blank(); g.rail = 'three'; put(g, 0, 10, 0, '團長'); put(g, 1, 9, 0, '排長'); ok(!has(g, 10, 0, 8, 0), '說明書：不能穿過敵人'); ok(has(g, 10, 0, 9, 0), '說明書：可以打第一個敵人');
g = blank(); g.rail = 'three'; put(g, 0, 10, 0, '工兵'); ok(has(g, 10, 0, 8, 1) === false && has(g, 10, 0, 10, 2) && !has(g, 10, 0, 6, 4), '說明書：工兵也最多三步');
g = blank(); g.rail = 'three'; put(g, 0, 7, 0, '工兵'); ok(has(g, 7, 0, 6, 2), '說明書：工兵三步內可以轉彎');

// 實戰：兩顆排長先後踩同一顆地雷（第一次地雷還在，第二次爆掉）
{
  const g = J.newGame({ seed: 7 });
  const mine = g.pieces.find((p) => p.side === 1 && p.kind === '地雷');
  const atk = g.pieces.filter((p) => p.side === 0 && p.kind === '排長');
  const place = (p) => {
    for (let n = 0; n < g.board.length; n++) {
      const o = J.pieceAt(g, n); if (o && o !== p) continue;
      const old = p.at; g.board[old] = null; p.at = n; g.board[n] = p.id; g.turn = 0;
      if (J.movesFrom(g, n).some((m) => m.to === mine.at && m.attack)) return n;
      g.board[n] = null; p.at = old; g.board[old] = p.id;
    }
    // 清出一條路：把地雷旁邊的藍方棋子拿掉再試
    return -1;
  };
  // 拿掉地雷周圍擋路的藍方棋子
  for (const p of g.pieces) if (p.side === 1 && p !== mine && p.kind !== '軍旗') { p.alive = false; g.board[p.at] = null; }
  const n1 = place(atk[0]);
  ok(n1 >= 0, '實戰：排長走得到地雷旁');
  const e1 = J.play(g, { from: n1, to: mine.at });
  ok(e1.result === 'd' && mine.alive && !atk[0].alive && mine.hits === 1, '實戰：第一次踩地雷，排長陣亡、地雷還在');
  g.over = null; const n2 = place(atk[1]);
  const e2 = J.play(g, { from: n2, to: mine.at });
  ok(e2.result === 'both' && !mine.alive && !atk[1].alive, '實戰：第二次踩地雷，地雷爆掉、排長也陣亡');
}

// ---- 12/20 David 問的規則逐條確認 ----
{
  const blank = () => { const g = J.newGame({ seed: 3 }); for (const p of g.pieces) { p.alive = false; } g.board.fill(null); g.turn = 0; return g; };
  const put = (g, side, kind, R, C) => { const n = J.id(R, C); const p = { id: g.pieces.length, side, kind, at: n, alive: true, known: false, moved: false }; g.pieces.push(p); g.board[n] = p.id; return p; };
  const tos = (g, n) => J.movesFrom(g, n).map((m) => m.to);
  // 大本營：裡面的棋子（包含軍旗、也包含其他棋子）都不能動
  { const g = blank(); const hq = [...J.HQ].find((n) => J.toLocal(n).side === 0); const [R, C] = J.RC(hq);
    put(g, 0, '軍旗', R, C); ok(J.movesFrom(g, hq).length === 0, '大本營的軍旗不能動');
    g.board[hq] = null; g.pieces[g.pieces.length - 1].alive = false; put(g, 0, '司令', R, C); ok(J.movesFrom(g, hq).length === 0, '放在大本營的司令也不能動'); }
  // 軍旗哪裡都不能動、不能放行營
  { const camp = [...J.CAMP].find((n) => J.toLocal(n).side === 0); ok(!J.canPlace(0, camp, '軍旗'), '軍旗不能放行營'); ok(!J.canPlace(0, camp, '排長'), '開局行營要空著（任何棋子都不能放）'); }
  // 對手可以走進我方的行營；在行營裡的棋子不能被攻擊
  { const g = blank(); const camp = [...J.CAMP].find((n) => J.toLocal(n).side === 0 && J.toLocal(n).r === 1); const [R, C] = J.RC(camp);
    put(g, 1, '排長', R - 1, C); g.turn = 1; ok(tos(g, J.id(R - 1, C)).includes(camp), '敵人可以走進我方的行營');
    put(g, 0, '工兵', R, C); ok(!J.movesFrom(g, J.id(R - 1, C)).some((m) => m.to === camp), '行營裡的棋子不能被攻擊'); }
  // 鐵路：一般棋子只能直走、不能轉彎；工兵可以轉彎
  { const g = blank(); put(g, 0, '軍長', 10, 0); // 我方第五排最左邊（鐵路轉角）
    const t = tos(g, J.id(10, 0));
    ok(t.includes(J.id(10, 4)) && t.includes(J.id(6, 0)), '一般棋子在鐵路上可以直走很遠');
    ok(!t.includes(J.id(6, 4)) && !t.includes(J.id(6, 2)), '一般棋子在鐵路上不能轉彎');
    const g2 = blank(); put(g2, 0, '工兵', 10, 0); const t2 = tos(g2, J.id(10, 0));
    ok(t2.includes(J.id(6, 4)) && t2.includes(J.id(6, 2)), '工兵在鐵路上可以轉彎'); }
  // 工兵碰到軍旗就奪旗、贏棋
  { const g = blank(); put(g, 0, '工兵', 6, 1); put(g, 1, '軍旗', 5, 1);
    // 6,1 和 5,1 之間是山界（不通），改從同一邊示範：敵方軍旗在大本營，工兵在旁邊
    const g3 = blank(); const hq = [...J.HQ].find((n) => J.toLocal(n).side === 1); const [R, C] = J.RC(hq); put(g3, 1, '軍旗', R, C); put(g3, 0, '工兵', R + 1, C); put(g3, 1, '排長', 3, 0);
    const mv = J.movesFrom(g3, J.id(R + 1, C)).find((m) => m.to === hq); ok(!!mv && mv.attack, '工兵可以攻擊大本營的軍旗');
    const ev = J.play(g3, mv); ok(ev.result === 'flag' && g3.over && g3.over.winner === 0, '工兵拿到軍旗就贏'); }
  // 佈陣：地雷只能最後兩排、炸彈不能第一排
  { let okm = true, okb = true; for (let n = 0; n < 60; n++) { const L = J.toLocal(n); if (L.side !== 0 || J.CAMP.has(n)) continue;
      if (J.canPlace(0, n, '地雷') !== (L.r >= 4)) okm = false; if (J.canPlace(0, n, '炸彈') !== (L.r >= 1)) okb = false; }
    ok(okm, '地雷只能放最後兩排'); ok(okb, '炸彈不能放第一排'); }
}
console.log((n - fails) + '/' + n + ' 項通過');
process.exit(fails ? 1 : 0);
