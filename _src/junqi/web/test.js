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
console.log((n - fails) + '/' + n + ' 項通過');
process.exit(fails ? 1 : 0);
