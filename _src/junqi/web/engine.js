// 軍棋小兵團：規則引擎＋電腦對手（不碰畫面，可在 node 測試）
(function (root) {
  'use strict';

  // ---------- 棋子 ----------
  const KINDS = ['司令', '軍長', '師長', '旅長', '團長', '營長', '連長', '排長', '工兵', '炸彈', '地雷', '軍旗'];
  const COUNT = { 司令: 1, 軍長: 1, 師長: 2, 旅長: 2, 團長: 2, 營長: 2, 連長: 3, 排長: 3, 工兵: 3, 炸彈: 2, 地雷: 3, 軍旗: 1 };
  const RANK = { 司令: 9, 軍長: 8, 師長: 7, 旅長: 6, 團長: 5, 營長: 4, 連長: 3, 排長: 2, 工兵: 1 };
  const VALUE = { 司令: 10, 軍長: 8, 師長: 6, 旅長: 5, 團長: 4, 營長: 3, 連長: 2.4, 排長: 2, 工兵: 3.2, 炸彈: 5.5, 地雷: 1.5, 軍旗: 1000 };
  const FULLNAME = { 司令: '總司令' };
  const isSoldier = (k) => RANK[k] !== undefined;

  // ---------- 棋盤 ----------
  // 全盤座標：列 R 0..11（0 = 上方電腦的最後一排，11 = 下方玩家的最後一排），行 C 0..4
  // 玩家 side 0 在下方（R 6..11），電腦 side 1 在上方（R 0..5）
  const ROWS = 12, COLS = 5;
  const id = (R, C) => R * COLS + C;
  const RC = (n) => [Math.floor(n / COLS), n % COLS];
  // 每一方自己的座標：r 0 = 最前排（靠山界），r 5 = 最後一排
  const localR = (side, r) => (side === 0 ? 6 + r : 5 - r);
  const toLocal = (n) => { const [R, C] = RC(n); return R >= 6 ? { side: 0, r: R - 6, c: C } : { side: 1, r: 5 - R, c: C }; };
  const CAMP_L = [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]]; // [c, r]
  const HQ_L = [[1, 5], [3, 5]];
  const CAMP = new Set(), HQ = new Set();
  for (const s of [0, 1]) {
    for (const [c, r] of CAMP_L) CAMP.add(id(localR(s, r), c));
    for (const [c, r] of HQ_L) HQ.add(id(localR(s, r), c));
  }
  // 公路：上下左右一格（山界只有 0、2、4 行相通，而且那是鐵路），行營斜走
  const ROAD = Array.from({ length: ROWS * COLS }, () => new Set());
  const link = (a, b, set) => { set[a].add(b); set[b].add(a); };
  for (let R = 0; R < ROWS; R++) for (let C = 0; C < COLS; C++) {
    if (C < COLS - 1) link(id(R, C), id(R, C + 1), ROAD);
    if (R < ROWS - 1 && !(R === 5)) link(id(R, C), id(R + 1, C), ROAD);
  }
  for (const n of CAMP) {
    const [R, C] = RC(n);
    for (const dr of [-1, 1]) for (const dc of [-1, 1]) {
      const R2 = R + dr, C2 = C + dc;
      if (R2 >= 0 && R2 < ROWS && C2 >= 0 && C2 < COLS && (R2 >= 6) === (R >= 6)) link(n, id(R2, C2), ROAD);
    }
  }
  // 鐵路：每條都是一直線
  const LINES = [];
  const row = (R) => [0, 1, 2, 3, 4].map((C) => id(R, C));
  LINES.push(row(1), row(5), row(6), row(10));
  const col = (C, a, b) => { const o = []; for (let R = a; R <= b; R++) o.push(id(R, C)); return o; };
  LINES.push(col(0, 1, 10), col(4, 1, 10), col(2, 5, 6));
  const RAIL = Array.from({ length: ROWS * COLS }, () => new Set());
  for (const L of LINES) for (let i = 0; i + 1 < L.length; i++) link(L[i], L[i + 1], RAIL);
  // 山界中間的 0、2、4 行只有鐵路能過，公路也算連通（一步）
  for (const C of [0, 2, 4]) link(id(5, C), id(6, C), ROAD);

  // ---------- 佈陣規則 ----------
  // 軍旗只能放大本營；地雷只能放最後兩排；炸彈不能放第一排；行營開局是空的
  function setupProblems(side, layout) { // layout: {nodeId: kind}
    const errs = [];
    const counts = {};
    for (const [n, k] of Object.entries(layout)) {
      const nn = +n; const L = toLocal(nn);
      if (L.side !== side) errs.push('棋子放到對方那邊了');
      if (CAMP.has(nn)) errs.push('行營一開始要空著');
      if (k === '軍旗' && !HQ.has(nn)) errs.push('軍旗要放在大本營');
      if (k === '地雷' && L.r < 4) errs.push('地雷只能放在最後兩排');
      if (k === '炸彈' && L.r === 0) errs.push('炸彈不能放在第一排');
      counts[k] = (counts[k] || 0) + 1;
    }
    for (const k of KINDS) if ((counts[k] || 0) !== COUNT[k]) errs.push(k + '數量不對');
    return [...new Set(errs)];
  }
  function canPlace(side, n, k) {
    const L = toLocal(n);
    if (L.side !== side || CAMP.has(n)) return false;
    if (k === '軍旗') return HQ.has(n);
    if (k === '地雷') return L.r >= 4;
    if (k === '炸彈') return L.r > 0;
    return true;
  }

  // ---------- 隨機數（可指定種子，方便測試） ----------
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const pick = (arr, R) => arr[Math.floor(R() * arr.length)];
  const shuffle = (arr, R) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  // 有想法的佈陣：軍旗兩邊放地雷、炸彈在中間、大官在前兩排
  function smartLayout(side, R, style) {
    style = style || {};
    for (let tries = 0; tries < 200; tries++) {
      const L = {};
      const nodeAt = (c, r) => id(localR(side, r), c);
      const free = new Set();
      for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const n = nodeAt(c, r); if (!CAMP.has(n)) free.add(n); }
      const put = (n, k) => { L[n] = k; free.delete(n); };
      const fc = R() < 0.5 ? 1 : 3;
      put(nodeAt(fc, 5), '軍旗');
      // 地雷：軍旗前面、旁邊，再一顆隨機
      const guards = [nodeAt(fc, 4), nodeAt(fc === 1 ? 0 : 4, 5), nodeAt(2, 5)];
      shuffle(guards, R);
      const mines = style.mines === 'front' ? 3 : 2 + (R() < 0.75 ? 1 : 0);
      for (let i = 0; i < Math.min(mines, guards.length); i++) put(guards[i], '地雷');
      while (Object.values(L).filter((k) => k === '地雷').length < 3) {
        const cand = [...free].filter((n) => toLocal(n).r >= 4); put(pick(cand, R), '地雷');
      }
      const place = (k, rows) => {
        const cand = [...free].filter((n) => rows.includes(toLocal(n).r) && canPlace(side, n, k));
        if (!cand.length) return false; put(pick(cand, R), k); return true;
      };
      let ok = true;
      ok = ok && place('司令', [0, 1, 2]);
      ok = ok && place('軍長', [1, 2, 3]);
      for (let i = 0; i < 2; i++) ok = ok && place('炸彈', [1, 2, 3]);
      for (let i = 0; i < 2; i++) ok = ok && place('師長', [0, 1, 2]);
      ok = ok && place('工兵', [0]);
      for (let i = 0; i < 2; i++) ok = ok && place('工兵', [2, 3, 4]);
      const rest = ['旅長', '旅長', '團長', '團長', '營長', '營長', '連長', '連長', '連長', '排長', '排長', '排長'];
      shuffle(rest, R);
      for (const k of rest) ok = ok && place(k, [0, 1, 2, 3, 4, 5]);
      if (ok && free.size === 0 && setupProblems(side, L).length === 0) return L;
    }
    throw new Error('排不出合法陣型');
  }

  // ---------- 對局 ----------
  function newGame(opts) {
    opts = opts || {};
    const R = rng(opts.seed || Date.now());
    const g = {
      board: new Array(ROWS * COLS).fill(null),
      pieces: [], turn: opts.first === undefined ? (R() < 0.5 ? 0 : 1) : opts.first,
      rail: opts.rail || 'std', // 'std' 鐵路不限步數；'three' 說明書：最多三步、可穿過自己的棋子
      reveal: opts.reveal !== false, // true：碰撞後贏的那顆翻開（說明書基本規則）；false：裁判模式
      ply: 0, quiet: 0, over: null, log: [], R,
    };
    const L0 = opts.layout0 || smartLayout(0, R);
    const L1 = opts.layout1 || smartLayout(1, R);
    for (const [side, L] of [[0, L0], [1, L1]]) for (const [n, k] of Object.entries(L)) {
      const p = { id: g.pieces.length, side, kind: k, at: +n, alive: true, known: false, moved: false };
      g.pieces.push(p); g.board[+n] = p.id;
    }
    return g;
  }
  const pieceAt = (g, n) => (g.board[n] === null ? null : g.pieces[g.board[n]]);
  const canMoveKind = (k) => k !== '地雷' && k !== '軍旗';

  function movesFrom(g, n) {
    const p = pieceAt(g, n); if (!p || !p.alive) return [];
    if (!canMoveKind(p.kind) || HQ.has(n)) return [];
    const out = new Map(); // to -> {to, attack, path}
    const consider = (to, path) => {
      const q = pieceAt(g, to);
      if (!q) { if (!out.has(to)) out.set(to, { from: n, to, attack: false, path }); return true; }
      if (q.side !== p.side && !CAMP.has(to)) { if (!out.has(to)) out.set(to, { from: n, to, attack: true, path }); }
      return false;
    };
    for (const to of ROAD[n]) consider(to, [n, to]);
    if (RAIL[n].size) {
      const three = g.rail === 'three';
      const lim = three ? 3 : 99;
      const own = (q) => q && q.side === p.side;
      if (p.kind === '工兵') {
        // 工兵：鐵路上可以轉彎；說明書規則最多三步、可以穿過自己的棋子
        const seen = new Map([[n, [n]]]); const q = [n];
        while (q.length) {
          const a = q.shift(); const pa = seen.get(a);
          if (pa.length - 1 >= lim) continue;
          for (const b of RAIL[a]) {
            if (seen.has(b)) continue;
            const path = pa.concat(b); const occ = pieceAt(g, b);
            if (!occ) { seen.set(b, path); q.push(b); consider(b, path); }
            else if (three && own(occ)) { seen.set(b, path); q.push(b); }
            else consider(b, path);
          }
        }
      } else {
        for (const L of LINES) {
          const i = L.indexOf(n); if (i < 0) continue;
          for (const d of [-1, 1]) {
            const path = [n];
            for (let j = i + d, st = 1; j >= 0 && j < L.length && st <= lim; j += d, st++) {
              path.push(L[j]);
              const occ = pieceAt(g, L[j]);
              if (three && own(occ)) continue;
              if (!consider(L[j], path.slice())) break;
            }
          }
        }
      }
    }
    return [...out.values()];
  }
  function legalMoves(g, side) {
    const all = [];
    for (const p of g.pieces) if (p.alive && p.side === side) all.push(...movesFrom(g, p.at));
    return all;
  }

  // 碰撞結果：'a' 攻方贏、'd' 守方贏（攻方死）、'both' 同歸於盡、'flag' 攻方拿到軍旗
  // 地雷：工兵挖掉；炸彈同歸於盡；其他棋子第一次踩到會陣亡、地雷留著，第二次踩到地雷就爆掉（同歸於盡）
  function clash(ak, dk, dHits) {
    if (dk === '軍旗') return 'flag';
    if (ak === '炸彈' || dk === '炸彈') return 'both';
    if (dk === '地雷') return ak === '工兵' ? 'a' : (dHits || 0) >= 1 ? 'both' : 'd';
    if (RANK[ak] > RANK[dk]) return 'a';
    if (RANK[ak] < RANK[dk]) return 'd';
    return 'both';
  }

  function play(g, mv) {
    if (g.over) throw new Error('遊戲已結束');
    const a = pieceAt(g, mv.from);
    if (!a || a.side !== g.turn) throw new Error('不是你的棋子');
    const legal = movesFrom(g, mv.from).find((m) => m.to === mv.to);
    if (!legal) throw new Error('這步不能走');
    const ev = { ply: g.ply, side: a.side, from: mv.from, to: mv.to, path: legal.path, attacker: a.id, attackerKind: a.kind, attack: legal.attack };
    a.moved = true;
    if (!legal.attack) {
      g.board[mv.from] = null; g.board[mv.to] = a.id; a.at = mv.to; g.quiet++;
    } else {
      const d = pieceAt(g, mv.to);
      const res = clash(a.kind, d.kind, d.hits);
      if (d.kind === '地雷' && a.kind !== '工兵' && a.kind !== '炸彈') { d.hits = (d.hits || 0) + 1; ev.mineHit = d.hits; }
      Object.assign(ev, { defender: d.id, defenderKind: d.kind, result: res });
      g.quiet = 0;
      const kill = (p) => { p.alive = false; p.known = true; g.board[p.at] = null; };
      if (res === 'flag') {
        kill(d); if (a.kind === '炸彈') kill(a); else { g.board[mv.from] = null; g.board[mv.to] = a.id; a.at = mv.to; }
        g.over = { winner: a.side, why: 'flag' };
      } else if (res === 'a') {
        kill(d); g.board[mv.from] = null; g.board[mv.to] = a.id; a.at = mv.to; if (g.reveal) a.known = true;
      } else if (res === 'd') {
        kill(a); if (g.reveal) d.known = true;
      } else { kill(a); kill(d); }
      if (!g.reveal) { // 裁判模式：死掉的棋子也不公開身分
        if (res === 'a') d.known = false; if (res === 'd') a.known = false; if (res === 'both') { a.known = false; d.known = false; }
      }
      // 總司令陣亡 → 亮軍旗
      for (const p of [a, d]) if (!p.alive && p.kind === '司令') {
        const f = g.pieces.find((q) => q.side === p.side && q.kind === '軍旗' && q.alive); if (f) f.known = true; ev.flagShown = p.side;
        p.known = true;
      }
    }
    g.ply++;
    g.log.push(ev);
    if (!g.over) {
      g.turn = 1 - g.turn;
      if (legalMoves(g, g.turn).length === 0) {
        g.over = legalMoves(g, 1 - g.turn).length === 0 ? { winner: null, why: 'stuck' } : { winner: 1 - g.turn, why: 'nomove' };
      } else if (g.quiet >= 80) g.over = { winner: null, why: 'quiet' };
      else if (g.ply >= 600) g.over = { winner: null, why: 'long' };
    }
    return ev;
  }

  // ---------- 電腦對手 ----------
  // 電腦只用「看得到」的資訊：對方哪些棋子翻開了、誰走過、碰撞結果
  function newBrain(g, side) {
    const b = { side, info: {} };
    for (const p of g.pieces) if (p.side !== side) {
      const L = toLocal(p.at);
      const poss = new Set(KINDS.filter((k) => canPlace(p.side, p.at, k)));
      b.info[p.id] = { poss };
    }
    return b;
  }
  function observe(b, g, ev) {
    const mineP = (pid) => g.pieces[pid].side === b.side;
    if (!mineP(ev.attacker)) {
      const I = b.info[ev.attacker]; I.poss.delete('地雷'); I.poss.delete('軍旗'); I.moved = true;
      if (ev.path && ev.path.length > 2 && !LINES.some((L) => ev.path.every((n) => L.includes(n)))) I.poss = new Set(['工兵']);
    }
    if (ev.attack && ev.result !== 'flag') {
      const aiAtk = mineP(ev.attacker);
      const X = aiAtk ? ev.defender : ev.attacker;
      const my = aiAtk ? ev.attackerKind : ev.defenderKind;
      const I = b.info[X];
      const keep = (f) => { const n = new Set([...I.poss].filter(f)); I.poss = n.size ? n : new Set([g.pieces[X].kind]); };
      const res = ev.result;
      const xWon = (aiAtk && res === 'd') || (!aiAtk && res === 'a');
      const xLost = (aiAtk && res === 'a') || (!aiAtk && res === 'd');
      const sol = (k) => isSoldier(k);
      if (res === 'both') { if (my === '炸彈') keep((k) => k !== '軍旗'); else keep((k) => k === '炸彈' || k === my); }
      else if (xWon) {
        if (!aiAtk) { if (my === '地雷') keep((k) => k === '工兵'); else if (sol(my)) keep((k) => sol(k) && RANK[k] > RANK[my]); }
        else { if (my === '工兵') keep((k) => sol(k) && RANK[k] > 1); else if (sol(my)) keep((k) => (sol(k) && RANK[k] > RANK[my]) || k === '地雷'); }
      } else if (xLost) {
        if (aiAtk) { if (sol(my)) keep((k) => (sol(k) && RANK[k] < RANK[my]) || (my === '工兵' && k === '地雷')); }
        else { if (my === '地雷') keep((k) => sol(k) && k !== '工兵'); else if (sol(my)) keep((k) => sol(k) && RANK[k] < RANK[my]); }
      }
    }
    for (const p of g.pieces) if (p.side !== b.side && p.known) b.info[p.id].poss = new Set([p.kind]);
  }
  // 每顆敵人棋子是什麼的機率
  // 情報：後面幾關的電腦一開始就知道對方某些棋子的位置（關卡說明會講清楚）
  function giveIntel(b, g, kinds) {
    for (const p of g.pieces) if (p.side !== b.side && kinds.includes(p.kind)) b.info[p.id].poss = new Set([p.kind]);
  }
  function beliefs(b, g) {
    const remain = Object.assign({}, COUNT);
    const enemy = g.pieces.filter((p) => p.side !== b.side);
    for (const p of enemy) { const P = b.info[p.id].poss; if (P.size === 1) remain[[...P][0]]--; }
    const out = {};
    for (const p of enemy) {
      const P = [...b.info[p.id].poss];
      if (P.length === 1) { out[p.id] = { [P[0]]: 1 }; continue; }
      let tot = 0; const w = {};
      for (const k of P) { let x = Math.max(0.05, remain[k]);
        // 沒動過的後排棋子比較可能是地雷、軍旗
        if (!b.info[p.id].moved) { const L = toLocal(p.at); if ((k === '地雷') && L.r >= 4) x *= 1.6; if (k === '軍旗' && HQ.has(p.at)) x *= 1.4; }
        w[k] = x; tot += x; }
      for (const k of P) w[k] /= tot;
      out[p.id] = w;
    }
    return out;
  }

  const LEVELS = {
    easy: { noise: 4.0, risk: 0.25, advance: 0.05, randomRate: 0.35 },
    normal: { noise: 0.9, risk: 0.7, advance: 0.12, randomRate: 0.04 },
    hard: { noise: 0.25, risk: 0.7, advance: 0.22, randomRate: 0, look: true },
    // 闖關：第 1 關最弱，第 8 關最強
    s1: { noise: 7.0, risk: 0.1, advance: 0.03, randomRate: 0.6 },
    s2: { noise: 4.0, risk: 0.25, advance: 0.05, randomRate: 0.35 },
    s3: { noise: 2.4, risk: 0.45, advance: 0.08, randomRate: 0.22 },
    s4: { noise: 1.6, risk: 0.55, advance: 0.1, randomRate: 0.12 },
    s5: { noise: 0.9, risk: 0.7, advance: 0.12, randomRate: 0.04 },
    s6: { noise: 0.5, risk: 0.7, advance: 0.17, randomRate: 0.01 },
    s7: { noise: 0.25, risk: 0.7, advance: 0.22, randomRate: 0, look: true },
    s8: { noise: 0.12, risk: 0.75, advance: 0.25, randomRate: 0, look: true, top: 10, samples: 20 },
  };

  function threatTo(g, b, bel, n, myKind, side) {
    // 敵人下一步能不能打到 n 這一格，打到時我方輸的機率
    let worst = 0;
    const here = pieceAt(g, n), q2hits = here && here.kind === myKind ? here.hits : 0; // 地雷被踩過幾次（大家都看得到）
    for (const q of g.pieces) {
      if (!q.alive || q.side === side) continue;
      if (!canMoveKind(q.kind) && b.info[q.id].poss.size === 1) continue;
      const reach = ROAD[q.at].has(n) || [...RAIL[q.at]].length && LINES.some((L) => {
        const i = L.indexOf(q.at), j = L.indexOf(n); if (i < 0 || j < 0) return false;
        const lo = Math.min(i, j), hi = Math.max(i, j);
        for (let t = lo + 1; t < hi; t++) if (g.board[L[t]] !== null) return false; return true;
      });
      if (!reach || CAMP.has(n)) continue;
      let pLose = 0; const B = bel[q.id];
      for (const [k, pk] of Object.entries(B)) {
        if (!canMoveKind(k)) continue;
        const r = clash(k, myKind, q2hits);
        if (r === 'a' || r === 'both') pLose += pk;
      }
      worst = Math.max(worst, pLose);
    }
    return worst;
  }

  function chooseMove(g, b, level) {
    const side = b.side; const P = LEVELS[level || 'normal'];
    const moves = legalMoves(g, side); if (!moves.length) return null;
    const bel = beliefs(b, g);
    const R = g.R;
    if (R() < P.randomRate) return pick(moves, R);
    const enemyFlagHQ = [...HQ].filter((n) => toLocal(n).side !== side);
    // 猜對方軍旗在哪個大本營
    let flagGuess = enemyFlagHQ.map((n) => { const q = pieceAt(g, n); return { n, p: q && q.side !== side ? (bel[q.id]['軍旗'] || 0) : 0 }; });
    const myFlag = g.pieces.find((p) => p.side === side && p.kind === '軍旗');
    let best = null, bestScore = -1e9; const scored = [];
    const passive = g.quiet > 30 ? (g.quiet - 30) * 0.05 : 0;
    for (const m of moves) {
      const me = pieceAt(g, m.from); let s = 0;
      if (m.attack) {
        const q = pieceAt(g, m.to); const B = bel[q.id];
        for (const [k, pk] of Object.entries(B)) {
          const r = clash(me.kind, k, q.hits);
          let v = 0;
          if (r === 'flag') v = 1000;
          else if (r === 'a') v = VALUE[k] * (k === '地雷' ? 1.4 : 1);
          else if (r === 'd') v = -VALUE[me.kind];
          else v = VALUE[k] - VALUE[me.kind];
          s += pk * v;
        }
        // 敵人逼近我的軍旗 → 一定要攔
        const L = toLocal(m.to); if (L.side === side && L.r >= 3) s += 3;
        // 試探：用小兵去碰不知道的棋子也有價值
        if (isSoldier(me.kind) && RANK[me.kind] <= 3) s += 0.6;
        s += passive;
      } else {
        const Lf = toLocal(m.from), Lt = toLocal(m.to);
        const depth = (L) => (L.side === side ? -L.r : 1 + L.r); // 越往敵方越大
        let adv = depth(Lt) - depth(Lf);
        if (me.kind === '工兵') adv *= 0.6;
        if (me.kind === '炸彈') adv *= 0.4;
        s += adv * P.advance * (RANK[me.kind] || 3);
        if (CAMP.has(m.to)) s += 0.25;
        // 往猜到的軍旗那邊靠
        for (const f of flagGuess) { const [R1, C1] = RC(m.from), [R2, C2] = RC(m.to), [Rf, Cf] = RC(f.n);
          s += f.p * 0.6 * ((Math.abs(R1 - Rf) + Math.abs(C1 - Cf)) - (Math.abs(R2 - Rf) + Math.abs(C2 - Cf))); }
      }
      // 走過去會不會被吃
      if (!(m.attack && s > 500)) {
        const t = threatTo(g, b, bel, m.to, me.kind, side);
        const stay = threatTo(g, b, bel, m.from, me.kind, side);
        s -= P.risk * VALUE[me.kind] * (t - stay * 0.8);
      }
      // 不要讓軍旗附近空掉
      if (myFlag && myFlag.alive) { const [Rf, Cf] = RC(myFlag.at), [R1, C1] = RC(m.from);
        if (Math.abs(R1 - Rf) + Math.abs(C1 - Cf) <= 1 && me.kind !== '炸彈') s -= 0.4; }
      s += (R() - 0.5) * P.noise;
      scored.push({ m, s });
      if (s > bestScore) { bestScore = s; best = m; }
    }
    if (P.look && scored.length > 1) return lookahead(g, b, bel, scored, side, P);
    return best;
  }

  // 困難：把對方沒翻開的棋子「猜」幾種可能，往後多想一步（對方最好的反擊）
  function sampleKind(B, R) { let x = R(); for (const [k, p] of Object.entries(B)) { x -= p; if (x <= 0) return k; } return Object.keys(B)[0]; }
  function lookahead(g, b, bel, scored, side, P) {
    const R = g.R;
    scored.sort((a, c) => c.s - a.s);
    const top = scored.slice(0, (P && P.top) || 7);
    const N = (P && P.samples) || 10;
    let best = top[0].m, bestV = -1e9;
    for (const { m, s } of top) {
      if (s > 500) return m;
      let tot = 0;
      for (let t = 0; t < N; t++) {
        const kinds = {};
        for (const p of g.pieces) if (p.alive && p.side !== side) kinds[p.id] = sampleKind(bel[p.id], R);
        const kindOf = (p) => (p.side === side ? p.kind : kinds[p.id]);
        // 套用我方這一步
        const board = g.board.slice(); const alive = {}; for (const p of g.pieces) alive[p.id] = p.alive;
        const at = {}; for (const p of g.pieces) at[p.id] = p.at;
        let v = 0;
        const a = g.pieces[board[m.from]];
        if (m.attack) {
          const d = g.pieces[board[m.to]]; const r = clash(a.kind, kindOf(d), d.hits);
          if (r === 'flag') { v += 1000; }
          else if (r === 'a') { v += VALUE[kindOf(d)]; alive[d.id] = false; board[m.from] = null; board[m.to] = a.id; at[a.id] = m.to; }
          else if (r === 'd') { v -= VALUE[a.kind]; alive[a.id] = false; board[m.from] = null; }
          else { v += VALUE[kindOf(d)] - VALUE[a.kind]; alive[a.id] = false; alive[d.id] = false; board[m.from] = null; board[m.to] = null; }
        } else { board[m.from] = null; board[m.to] = a.id; at[a.id] = m.to; }
        if (v < 500) {
          // 對方最好的反擊（用猜的身分）
          const fake = { board, pieces: g.pieces.map((p) => Object.assign({}, p, { alive: alive[p.id], at: at[p.id], kind: kindOf(p) })) };
          let worst = 0;
          for (const q of fake.pieces) {
            if (!q.alive || q.side === side) continue;
            for (const mv of movesFrom(fake, q.at)) {
              if (!mv.attack) continue;
              const d = fake.pieces[board[mv.to]]; const r = clash(q.kind, d.kind, d.hits);
              let gain = 0;
              if (r === 'flag') gain = 1000; else if (r === 'a') gain = VALUE[d.kind]; else if (r === 'd') gain = -VALUE[q.kind]; else gain = VALUE[d.kind] - VALUE[q.kind];
              if (gain > worst) worst = gain;
            }
          }
          v -= worst * 0.85;
        }
        tot += v;
      }
      const val = tot / N + s * 0.35;
      if (val > bestV) { bestV = val; best = m; }
    }
    return best;
  }

  const API = { KINDS, COUNT, RANK, VALUE, FULLNAME, ROWS, COLS, id, RC, toLocal, localR, CAMP, HQ, ROAD, RAIL, LINES,
    setupProblems, canPlace, smartLayout, rng, newGame, pieceAt, movesFrom, legalMoves, clash, play, newBrain, giveIntel, observe, beliefs, chooseMove, LEVELS };
  if (typeof module !== 'undefined') module.exports = API; else root.JQ = API;
})(this);
