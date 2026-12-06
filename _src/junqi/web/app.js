// 軍棋小兵團 網頁試玩：畫面
(function () {
  'use strict';
  const J = window.JQ, A = window.ART;
  const RED = '#8E2226', RED_D = '#5E1214', BLUE = '#22406F', BLUE_D = '#122746';
  const HC = A.HC;
  const $ = (q) => document.querySelector(q);
  const FAST = () => window.__fast ? 0.05 : 1;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * FAST()));

  // ---------- 鏡頭（和設計稿同一套透視） ----------
  const cam = (() => { const zfar = 1.34, tmax = 11.4, k = (zfar - 1) / tmax, B = 86 / k, A0 = 900 - B, S = 74;
    return (x, t) => { const z = 1 + (tmax - t) * k; return [195 + x * S / z, A0 + B / z, 1 / z]; }; })();
  const nodePos = (n) => { const [R, C] = J.RC(n); return cam(C - 2, R < 6 ? R : R + 0.4); };

  // ---------- 棋子外觀 ----------
  const TIER = { 司令: 'g', 軍長: 'g', 師長: 'g', 旅長: 's', 團長: 's', 營長: 's', 連長: 'b', 排長: 'b', 工兵: 'b', 炸彈: 'x', 地雷: 'x', 軍旗: 'x' };
  const TIER_BG = { g: ['#FFF6D2', '#FFD15C'], s: ['#F2F7FF', '#BFD3F2'], b: ['#F1FBE8', '#BFE3A3'], x: ['#F8F0FF', '#D7C2F4'] };
  const starPts = (cx, cy, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); } return p.join(' '); };
  // ---------- 徽章（精緻版）----------
  const BRASS = '#E7C977', BRASS_D = '#9C7A2E';
  const TEAMC = [['#8E2226', '#5E1214'], ['#22406F', '#122746']];
  const star5 = (cx, cy, r, f) => `<polygon points="${starPts(cx, cy, r)}" fill="${f || BRASS}" stroke="${BRASS_D}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const plumN = (cx, cy, r) => { let g = ''; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; g += `<circle cx="${(cx + r * .62 * Math.cos(a)).toFixed(1)}" cy="${(cy + r * .62 * Math.sin(a)).toFixed(1)}" r="${(r * .42).toFixed(1)}" fill="${BRASS}" stroke="${BRASS_D}" stroke-width="1"/>`; } return g + `<circle cx="${cx}" cy="${cy}" r="${(r * .3).toFixed(1)}" fill="${BRASS_D}"/>`; };
  function board(side, inner) {
    const [c, d] = TEAMC[side];
    return `<path d="M10 36 H80 Q92 36 92 50 Q92 64 80 64 H10 Z" fill="${c}" stroke="${BRASS}" stroke-width="2.5"/><path d="M14 40 H79 Q88 40 88 50 Q88 60 79 60 H14 Z" fill="none" stroke="${d}" stroke-width="1.5"/><circle cx="83" cy="50" r="3.2" fill="${BRASS}"/>${inner}`;
  }
  const row = (n, f, gap) => { let g = ''; const x0 = 44 - (n - 1) * gap / 2; for (let i = 0; i < n; i++) g += f(x0 + i * gap); return g; };
  function emblem(kind, side) {
    const [c, d] = TEAMC[side];
    switch (kind) {
      case '司令': return `<circle cx="50" cy="50" r="40" fill="${c}" stroke="${BRASS}" stroke-width="3"/>` +
        [...Array(9)].map((_, i) => { const a = Math.PI * (0.62 + i * 0.12); return `<ellipse cx="${(50 + 32 * Math.cos(a)).toFixed(1)}" cy="${(50 + 32 * Math.sin(a)).toFixed(1)}" rx="3" ry="6.5" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${(50 + 32 * Math.cos(a)).toFixed(1)} ${(50 + 32 * Math.sin(a)).toFixed(1)})" fill="${BRASS}"/>` + `<ellipse cx="${(50 - 32 * Math.cos(a)).toFixed(1)}" cy="${(50 + 32 * Math.sin(a)).toFixed(1)}" rx="3" ry="6.5" transform="rotate(${(-a * 180 / Math.PI - 90).toFixed(0)} ${(50 - 32 * Math.cos(a)).toFixed(1)} ${(50 + 32 * Math.sin(a)).toFixed(1)})" fill="${BRASS}"/>`; }).join('') + star5(50, 46, 22);
      case '軍長': return board(side, row(3, (x) => star5(x, 50, 9), 20));
      case '師長': return board(side, row(2, (x) => star5(x, 50, 10), 24));
      case '旅長': return board(side, star5(44, 50, 11));
      case '團長': return board(side, row(3, (x) => plumN(x, 50, 8), 20));
      case '營長': return board(side, row(2, (x) => plumN(x, 50, 9), 24));
      case '連長': return board(side, row(3, (x) => `<rect x="${x - 3.5}" y="40" width="7" height="20" rx="1" fill="${BRASS}" stroke="${BRASS_D}"/>`, 15));
      case '排長': return board(side, row(2, (x) => `<rect x="${x - 4}" y="40" width="8" height="20" rx="1" fill="${BRASS}" stroke="${BRASS_D}"/>`, 18));
      case '工兵': return `<circle cx="50" cy="50" r="38" fill="${c}" stroke="${BRASS}" stroke-width="3"/><g stroke="${BRASS}" stroke-width="6" stroke-linecap="round"><path d="M30 72 L66 32"/><path d="M70 72 L34 32"/></g><path d="M56 26 Q66 20 76 30 L68 38 Z" fill="${BRASS}"/><path d="M26 28 Q30 22 40 26 L36 36 Q28 34 26 28Z" fill="${BRASS}"/>`;
      case '炸彈': return `<circle cx="46" cy="56" r="28" fill="#2B2B2B" stroke="${BRASS}" stroke-width="2.5"/><path d="M34 46 Q38 38 46 36" stroke="rgba(255,255,255,.35)" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="58" y="24" width="12" height="10" rx="2" transform="rotate(40 64 29)" fill="${BRASS}"/><path d="M68 24 Q74 14 84 16" stroke="${BRASS_D}" stroke-width="3" fill="none"/>` + star5(86, 14, 7, '#F2B23A');
      case '地雷': return `<ellipse cx="50" cy="62" rx="38" ry="14" fill="#3A3A32"/><ellipse cx="50" cy="56" rx="38" ry="14" fill="#5A5A4C" stroke="${BRASS}" stroke-width="2.5"/><ellipse cx="50" cy="52" rx="16" ry="6" fill="#3A3A32"/><rect x="47" y="38" width="6" height="14" fill="${BRASS}"/><circle cx="50" cy="38" r="4" fill="${BRASS}"/>`;
      case '軍旗': return `<rect x="22" y="12" width="5" height="78" rx="2" fill="${BRASS}"/><circle cx="24.5" cy="11" r="5" fill="${BRASS}"/><path d="M27 16 H82 L74 32 L82 48 H27 Z" fill="${c}" stroke="${BRASS}" stroke-width="2"/>` + star5(48, 32, 9);
    }
    return '';
  }
  const faceSvg = (kind, team, size, ko) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" style="display:block;overflow:visible;${ko ? 'filter:grayscale(1) brightness(.7)' : ''}">${emblem(kind, team)}</svg>`;
  function blockHTML(kind, side, s, hidden) {
    const [c, d] = TEAMC[side];
    const w = 60 * s, h = 54 * s, t = 8 * s;
    let face;
    if (hidden) {
      face = `<div class="fc hid" style="height:${h}px;border-radius:${7 * s}px;background:linear-gradient(160deg,${c},${d});box-shadow:inset 0 0 0 ${1.5 * s}px ${BRASS},inset 0 0 0 ${4 * s}px ${d},inset 0 0 0 ${5 * s}px rgba(231,201,119,.45)">
        <svg width="${26 * s}" height="${26 * s}" viewBox="0 0 100 100" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)"><circle cx="50" cy="50" r="44" fill="none" stroke="${BRASS}" stroke-width="5"/>${star5(50, 52, 30)}</svg></div>`;
    } else {
      const lab = kind === '司令' ? '司令' : kind;
      face = `<div class="fc" style="height:${h}px;border-radius:${7 * s}px;background:linear-gradient(#F6EEDA,#E3D3AC);box-shadow:inset 0 0 0 ${1.5 * s}px ${BRASS_D},inset 0 0 0 ${3.5 * s}px #F6EEDA,inset 0 0 0 ${4.5 * s}px ${c}">
        <div style="position:absolute;left:50%;top:${3 * s}px;transform:translateX(-50%)">${faceSvg(kind, side, 30 * s)}</div>
        <div class="lb" style="bottom:${4 * s}px;font-size:${16 * s}px;color:${c}">${lab}</div></div>`;
    }
    const top = `<div class="tp" style="left:${1 * s}px;right:${1 * s}px;bottom:${h - 4 * s}px;height:${t + 4 * s}px;border-radius:${7 * s}px ${7 * s}px 0 0;background:linear-gradient(#D8C08A,${BRASS_D})"></div>`;
    const sh = `<div class="sh" style="left:${-3 * s}px;right:${-3 * s}px;bottom:${-5 * s}px;height:${10 * s}px;filter:blur(${2.5 * s}px)"></div>`;
    return { html: `<div class="blk" style="width:${w}px;height:${h + t}px">${sh}<div class="lift">${top}${face}</div></div>`, W: w, H: h + t };
  }

  // ---------- 狀態 ----------
  const S = { g: null, brain: null, level: 'normal', reveal: true, rail: 'std', phase: 'start', sel: null, moves: [], marks: {}, busy: false, layout: null, swapSel: null, sc: 1, last: null, stats: null };
  const AI_NAME = { easy: ['工兵', '菜鳥小兵', '簡單'], normal: ['營長', '營長阿杰', '普通'], hard: ['司令', '鐵血司令', '困難'] };

  // ---------- 畫面骨架 ----------
  function startScreen() {
    S.phase = 'start';
    $('#app').innerHTML = `
    <div class="start">
      <div class="grid"></div>
      <div class="logo">軍棋小兵團</div>
      <div class="sub dec">佈陣・交鋒・奪旗</div>
      <div class="trio">${faceSvg('軍長', 0, 84)}${faceSvg('司令', 0, 120)}${faceSvg('軍旗', 0, 84)}</div>
      <div class="panel">
        <div class="lab">跟電腦對戰・難度</div>
        <div class="seg" id="lv">${['easy', 'normal', 'hard'].map((l) => `<button data-l="${l}" class="${S.level === l ? 'on' : ''}">${AI_NAME[l][2]}</button>`).join('')}</div>
        <div class="lab">碰撞之後</div>
        <div class="seg" id="rv"><button data-r="1" class="${S.reveal ? 'on' : ''}">贏的翻開</button><button data-r="0" class="${!S.reveal ? 'on' : ''}">都不翻開（裁判模式）</button></div>
        <div class="lab">鐵路怎麼走</div>
        <div class="seg" id="rl"><button data-k="std" class="${S.rail === 'std' ? 'on' : ''}">不限步數（常見）</button><button data-k="three" class="${S.rail === 'three' ? 'on' : ''}">最多三步（說明書）</button></div>
        <button class="big go" id="go">跟電腦對戰</button>
        <button class="big net" id="net">跟朋友連線對戰</button>
        <button class="txt" id="rules1">看規則</button>
      </div>
      <div class="foot">試玩版・思潮行者工作室</div>
    </div>`;
    $('#lv').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.level = b.dataset.l; startScreen(); };
    $('#rv').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.reveal = b.dataset.r === '1'; startScreen(); };
    $('#rl').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.rail = b.dataset.k; startScreen(); };
    $('#go').onclick = () => { S.online = null; setupGame(); };
    $('#net').onclick = () => lobby();
    $('#rules1').onclick = showRules;
  }

  function gameShell() {
    const [ak, an0] = AI_NAME[S.level]; const an = S.online ? esc(S.online.oppNick || '朋友') : an0;
    $('#app').innerHTML = `
    <div class="vp" id="vp"><div class="sizer" id="sizer"><div class="content" id="content">
      <div class="bg">${A.board}</div><div id="layer"></div>
    </div></div></div>
    <div class="hud top"><div class="av b">${faceSvg(ak, 1, 46)}</div><div class="nm"><b>${an}</b><span class="tag">${S.online ? '連線對手' : '電腦・' + AI_NAME[S.level][2]}</span><div class="sub2" id="aist">準備中</div></div><div class="cnt" id="aicnt"></div></div>
    <div class="zoom"><button id="zin" aria-label="放大">＋</button><button id="zout" aria-label="縮小">－</button><button id="zfit" aria-label="看整張棋盤" class="sm">全部</button><button id="zme" aria-label="回到我方" class="sm">我方</button></div>
    <div class="toast" id="toast"></div>
    <div class="hud bot"><div class="row1"><div class="av r">${faceSvg('連長', 0, 46)}</div><div class="nm"><b>${S.online ? esc(S.online.nick) : '你'}</b><div class="sub2" id="mest"></div></div><div class="turn" id="turn"></div></div>
      <div class="row2" id="ctl"></div></div>
    <div class="ov" id="ov"></div>`;
    $('#zin').onclick = () => zoom(S.sc * 1.2); $('#zout').onclick = () => zoom(S.sc / 1.2);
    $('#zfit').onclick = () => { const vp = $('#vp'); zoom(Math.max(.5, (vp.clientHeight - 20) / HC), true); vp.scrollTop = 0; };
    $('#zme').onclick = () => { zoom(fitW()); scrollMe(); };
    pinch($('#vp'));
    $('#layer').onclick = onBoardClick;
  }
  // 底部面板擋住的高度；棋盤最下面一排（我方後排）的位置
  const hudBot = () => { const h = document.querySelector('.hud.bot'); return h ? h.offsetHeight - 30 : 150; };
  const myBottom = () => nodePos(J.N ? J.N - 1 : 59)[1] + 34;
  const fitW = () => { const vp = $('#vp'); return vp ? Math.min(1, vp.clientWidth / 390) : 1; };
  function zoom(sc, keep) {
    const vp = $('#vp'); const oldSc = S.sc; sc = Math.max(.5, Math.min(1.9, sc));
    // 以「底部面板上緣」為定點縮放，最下面一排不會跑掉
    const ax = vp.clientWidth / 2, ay = Math.max(80, vp.clientHeight - hudBot() - 10);
    const cx = vp.scrollLeft + ax, cy = vp.scrollTop + ay;
    S.sc = sc; $('#content').style.transform = `scale(${sc})`;
    $('#sizer').style.width = 390 * sc + 'px'; $('#sizer').style.height = (HC * sc + hudBot()) + 'px';
    if (!keep) { vp.scrollLeft = cx * sc / oldSc - ax; vp.scrollTop = Math.min(cy * sc / oldSc - ay, myBottom() * sc - ay); }
  }
  function scrollMe() { const vp = $('#vp'); vp.scrollTop = myBottom() * S.sc - (vp.clientHeight - hudBot()); vp.scrollLeft = (390 * S.sc - vp.clientWidth) / 2; }
  function pinch(el) {
    let d0 = 0, s0 = 1;
    el.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { d0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); s0 = S.sc; } }, { passive: true });
    el.addEventListener('touchmove', (e) => { if (e.touches.length === 2 && d0) { e.preventDefault(); const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); zoom(s0 * d / d0); } }, { passive: false });
    el.addEventListener('touchend', () => { d0 = 0; });
    el.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); zoom(S.sc * (e.deltaY < 0 ? 1.1 : .9)); } }, { passive: false });
  }
  function toast(t, ms) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), (ms || 2200) * Math.max(FAST(), .3)); }

  // ---------- 佈陣 ----------
  function setupGame() {
    S.g = J.newGame({ reveal: S.reveal, rail: S.rail, seed: (Date.now() ^ (Math.random() * 1e9)) >>> 0 });
    S.layout = {}; for (const p of S.g.pieces) if (p.side === 0) S.layout[p.at] = p.kind;
    S.phase = 'setup'; S.swapSel = null; S.sel = null; S.moves = []; S.marks = {}; S.last = null;
    S.stats = { kill: 0, lost: 0 };
    gameShell(); zoom(fitW(), true); render(); setTimeout(scrollMe, 0);
    $('#aist').textContent = S.online ? (S.online.oppL ? '對手排好了' : '對手佈陣中…') : '對手已經排好了';
    $('#mest').textContent = '點兩顆自己的棋子可以交換';
    $('#ctl').innerHTML = `<button id="rnd">換一個陣型</button><button id="rul">規則</button><button class="go" id="fight">開戰！</button>`;
    $('#rnd').onclick = () => { const L = J.smartLayout(0, J.rng((Math.random() * 1e9) >>> 0)); applyLayout(L); toast('換好了'); };
    $('#rul').onclick = showRules;
    $('#fight').onclick = S.online ? netReady : beginBattle;
    $('#turn').textContent = '佈陣中';
  }
  function applyLayout(L) {
    for (const p of S.g.pieces) if (p.side === 0) S.g.board[p.at] = null;
    const mine = S.g.pieces.filter((p) => p.side === 0); const used = new Set();
    for (const [n, k] of Object.entries(L)) { const p = mine.find((q) => q.kind === k && !used.has(q.id)); used.add(p.id); p.at = +n; S.g.board[+n] = p.id; }
    S.layout = L; S.swapSel = null; render();
  }
  function setupClick(n) {
    const p = J.pieceAt(S.g, n); if (!p || p.side !== 0) return;
    const hint = () => { const m = $('#mest'); if (m) m.textContent = S.swapSel === null ? '點兩顆自己的棋子可以交換' : '亮起來的棋子可以跟它交換'; };
    if (S.swapSel === null) { S.swapSel = n; hint(); render(); return; }
    if (S.swapSel === n) { S.swapSel = null; hint(); render(); return; }
    const a = J.pieceAt(S.g, S.swapSel), b = p;
    if (!J.canPlace(0, n, a.kind) || !J.canPlace(0, S.swapSel, b.kind)) {
      const k = !J.canPlace(0, n, a.kind) ? a.kind : b.kind;
      toast(k === '軍旗' ? '軍旗一定要放在大本營' : k === '地雷' ? '地雷只能放在最後兩排' : '炸彈不能放在第一排');
      S.swapSel = n; render(); return;
    }
    if (a.kind === b.kind) { S.swapSel = null; hint(); render(); return; }
    const na = a.at, nb = b.at; a.at = nb; b.at = na; S.g.board[nb] = a.id; S.g.board[na] = b.id; S.swapSel = null; hint(); render();
  }
  function beginBattle() {
    const L = {}; for (const p of S.g.pieces) if (p.side === 0) L[p.at] = p.kind;
    const errs = J.setupProblems(0, L); if (errs.length) { toast(errs[0]); return; }
    S.brain = S.online ? null : J.newBrain(S.g, 1); S.phase = 'play'; S.swapSel = null;
    $('#ctl').innerHTML = `<button id="rul">規則</button><button id="quit">認輸</button>`;
    $('#rul').onclick = showRules;
    $('#quit').onclick = () => { if (S.busy) return; S.g.over = { winner: 1, why: 'quit' }; if (S.online) netPresence({ q: 1 }); endGame(); };
    toast(S.g.turn === 0 ? '猜拳結果：你先走！' : S.online ? '猜拳結果：對手先走' : '猜拳結果：電腦先走', 2000);
    render();
    if (S.online) { netPump(); return; }
    if (S.g.turn === 1) setTimeout(aiTurn, 900 * FAST());
  }

  // ---------- 畫棋子 ----------
  function render() {
    const g = S.g; const layer = $('#layer'); if (!layer) return;
    const items = [];
    for (const p of g.pieces) {
      if (!p.alive) continue;
      const [x, y, s] = nodePos(p.at);
      const show = p.side === 0 || p.known;
      const { html, W, H } = blockHTML(p.kind, p.side, s, !show);
      const sel = (S.sel === p.at || S.swapSel === p.at);
      const mark = '';
      const flagLit = p.side === 1 && p.known && p.kind === '軍旗' ? ' flaglit' : '';
      let sw = '';
      if (S.phase === 'setup' && S.swapSel !== null && p.side === 0 && p.at !== S.swapSel) {
        const a = J.pieceAt(g, S.swapSel);
        sw = a && a.kind !== p.kind && J.canPlace(0, p.at, a.kind) && J.canPlace(0, a.at, p.kind) ? ' swok' : ' swno';
      }
      items.push({ y, html: `<div class="pc${sel ? ' sel' : ''}${flagLit}${sw}" data-n="${p.at}" data-id="${p.id}" style="left:${(x - W / 2).toFixed(1)}px;top:${(y - H + 6 * s).toFixed(1)}px;z-index:${Math.round(y)}">${html}${mark}</div>` });
    }
    let marks = '';
    if (S.last) for (const [n, cls] of [[S.last.from, 'lf'], [S.last.to, 'lt']]) { const [x, y, s] = nodePos(n); marks += `<div class="${cls}" style="left:${x - 26 * s}px;top:${y - 15 * s}px;width:${52 * s}px;height:${30 * s}px"></div>`; }
    const paths = S.moves.filter((m) => m.path && m.path.length > 2);
    if (paths.length) {
      let svg = '';
      for (const m of paths) {
        const pts = m.path.map((n) => { const [x, y] = nodePos(n); return x.toFixed(1) + ',' + (y - 4).toFixed(1); }).join(' ');
        svg += `<polyline points="${pts}" fill="none" stroke="rgba(40,30,10,.35)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
        svg += `<polyline points="${pts}" fill="none" stroke="${m.attack ? '#FF5050' : '#FFE27A'}" stroke-width="5" stroke-dasharray="3 8" stroke-linecap="round" stroke-linejoin="round" class="pth"/>`;
      }
      marks += `<svg class="paths" width="390" height="${HC}" style="position:absolute;left:0;top:0;pointer-events:none;z-index:1999">${svg}</svg>`;
    }
    for (const m of S.moves) {
      const [x, y, s] = nodePos(m.to);
      if (m.attack) marks += `<div class="tg atk" data-n="${m.to}" style="left:${x - 36 * s}px;top:${y - 62 * s}px;width:${72 * s}px;height:${74 * s}px;z-index:2000"><span>進攻</span></div>`;
      else marks += `<div class="tg mv" data-n="${m.to}" style="left:${x - 28 * s}px;top:${y - 18 * s}px;width:${56 * s}px;height:${36 * s}px;z-index:2000"></div>`;
    }
    layer.innerHTML = marks + items.map((i) => i.html).join('');
    const alive = (side) => g.pieces.filter((p) => p.side === side && p.alive).length;
    const ac = $('#aicnt'); if (ac) ac.innerHTML = `剩 ${alive(1)} 子`;
    const me = $('#mest'); if (me && S.phase === 'play') me.textContent = `剩 ${alive(0)} 子・吃掉 ${S.stats.kill} 個`;
    const tn = $('#turn'); if (tn && S.phase === 'play') { tn.textContent = g.over ? '結束' : g.turn === 0 ? '輪到你' : S.online ? '對手想…' : '電腦想…'; tn.className = 'turn' + (g.turn === 0 && !g.over ? ' my' : ''); }
    const ai = $('#aist'); if (ai && S.phase === 'play') ai.textContent = g.turn === 1 ? '思考中…' : '等你走';
  }

  // ---------- 點棋盤 ----------
  function onBoardClick(e) {
    const t = e.target.closest('[data-n]'); if (!t) { if (S.sel !== null) { S.sel = null; S.moves = []; render(); } return; }
    const n = +t.dataset.n;
    if (S.phase === 'setup') return setupClick(n);
    if (S.phase !== 'play' || S.busy || S.g.over || S.g.turn !== 0) return;
    if (t.classList.contains('tg')) { const m = S.moves.find((x) => x.to === n); if (m) return humanMove(m); }
    const p = J.pieceAt(S.g, n);
    if (p && p.side === 0) {
      if (S.sel === n) { S.sel = null; S.moves = []; render(); return; }
      const mv = J.movesFrom(S.g, n);
      if (!mv.length) { toast(p.kind === '地雷' || p.kind === '軍旗' ? p.kind + '不能移動' : J.HQ.has(n) ? '大本營裡的棋子不能再動' : '這顆現在沒地方走'); S.sel = null; S.moves = []; render(); return; }
      S.sel = n; S.moves = mv; render(); return;
    }
    if (p && p.side === 1) {
      const m = S.moves.find((x) => x.to === n); if (m) return humanMove(m);
      if (J.CAMP.has(n) && S.sel !== null) { toast('行營裡的棋子不能攻擊'); return; }
    }
  }
  async function humanMove(m) {
    S.busy = true; S.sel = null; S.moves = [];
    await doMove(m);
    S.busy = false;
    if (S.online) { S.online.myM += ENC[m.from] + ENC[m.to]; netPresence({ M: S.online.myM }); if (S.g.over) return endGame(); render(); return netPump(); }
    if (S.g.over) return endGame();
    setTimeout(aiTurn, 450 * FAST());
  }
  async function aiTurn() {
    if (S.g.over || S.g.turn !== 1) return;
    S.busy = true; render();
    await wait(500);
    const m = J.chooseMove(S.g, S.brain, S.level);
    await doMove(m);
    S.busy = false;
    if (S.g.over) return endGame();
    render();
  }
  async function doMove(m) {
    const g = S.g;
    const a = J.pieceAt(g, m.from), d = m.attack ? J.pieceAt(g, m.to) : null;
    const before = { aKnown: a.known, dKnown: d ? d.known : false };
    // 先讓棋子滑過去
    const el = document.querySelector(`.pc[data-id="${a.id}"]`);
    if (el) {
      el.style.zIndex = 5000;
      const pts = (m.path && m.path.length > 1 ? m.path.slice(1) : [m.to]);
      const per = Math.max(110, Math.min(300, 420 / pts.length));
      el.style.transition = `left ${per}ms linear,top ${per}ms linear`;
      for (let i = 0; i < pts.length; i++) {
        const [x, y, s] = nodePos(pts[i]); const W = 60 * s, H = 65 * s; const last = i === pts.length - 1;
        el.style.left = (x - W / 2) + 'px'; el.style.top = (y - H + 6 * s - (last && m.attack ? 18 * s : 0)) + 'px';
        await wait(per);
      }
      await wait(60);
    }
    const ev = J.play(g, m);
    if (S.brain) J.observe(S.brain, g, ev);
    S.last = { from: m.from, to: m.to };
    if (!m.attack) { render(); await wait(80); return; }
    // 先把攻擊的棋子滑到對方旁邊
    render();
    await clashAnim(ev, a, d, before);
    if (ev.result === 'a') (a.side === 0 ? S.stats.kill++ : S.stats.lost++);
    if (ev.result === 'd') (a.side === 0 ? S.stats.lost++ : S.stats.kill++);
    if (ev.result === 'both') { S.stats.kill++; S.stats.lost++; }
    if (ev.flagShown !== undefined) toast(ev.flagShown === 1 ? '對方總司令陣亡，軍旗位置亮出來了！' : '你的總司令陣亡，軍旗被看到了！', 3200);
    render();
  }

  // ---------- 打架動畫 ----------
  const SOLDIER = (k) => J.RANK[k] !== undefined;
  function fig(kind, side, pose, W, opts) {
    opts = opts || {};
    const { html } = blockHTML(kind, side, W / 60 * 1.0, !!opts.sil);
    const cls = pose === 'ko' ? 'cko' : pose === 'win' ? 'cwin' : '';
    return `<div class="cardw ${cls}" style="height:${W * 1.7}px">${html}${pose === 'ko' ? '<svg class="crk" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M48 0 L56 30 L42 46 L60 64 L50 100" stroke="#1a1a1a" stroke-width="2.5" fill="none"/></svg>' : ''}</div>`;
  }
  async function clashAnim(ev, a, d, before) {
    const ov = $('#ov');
    const my = a.side === 0 ? a : d, en = a.side === 0 ? d : a;
    const enKnownNow = en.known || (S.g.reveal && ev.result !== 'flag');
    const res = ev.result;
    // 從玩家的角度：我方 win/lose/tie
    let myWin = (a.side === 0 && (res === 'a' || res === 'flag')) || (d.side === 0 && res === 'd');
    let myLose = (a.side === 0 && res === 'd') || (d.side === 0 && (res === 'a' || res === 'flag'));
    const tie = res === 'both';
    const showEn = S.g.reveal || en.kind === '軍旗' || before[a.side === 0 ? 'dKnown' : 'aKnown'] || en.known;
    const W = 150;
    const bombIn = a.kind === '炸彈' || d.kind === '炸彈';
    const dig = a.kind === '工兵' && d.kind === '地雷';
    const mineHit = d.kind === '地雷' && a.kind !== '工兵' && !bombIn;
    const qm = '<div class="qm">?</div>';
    ov.innerHTML = `<div class="clash"><div class="cbg"></div><div class="spd"></div><div class="ground"></div>
      <div class="ttl">${a.side === 0 ? '你發動攻擊！' : '敵人來了！'}</div>
      <div class="fL"><div class="f0">${fig(my.kind, 0, 'fight', W)}</div></div>
      <div class="fR"><div class="f0 enf">${fig(en.kind, 1, 'fight', W, { sil: true })}${qm}</div></div>
      <div class="vs">交鋒</div><div class="who"></div><div class="cloud"></div><div class="boom"></div><div class="word"></div>
      <div class="ban"></div><div class="flash"></div><div class="skip">點一下略過</div></div>`;
    ov.classList.add('on');
    const C = ov.querySelector('.clash');
    let skip = false; ov.onclick = () => { skip = true; };
    const step = async (ms) => { if (!skip) await wait(ms); };
    const enName = (k) => (k === '司令' ? '總司令' : k);
    await step(60); C.classList.add('in');
    await step(520); C.classList.add('vson');
    await step(520);
    if (showEn) {
      C.querySelector('.fR .f0').innerHTML = fig(en.kind, 1, 'fight', W);
      C.querySelector('.who').innerHTML = `<span>敵人是…${enName(en.kind)}！</span>`; C.classList.add('reveal');
      await step(650);
    }
    C.classList.add('go');
    await step(260);
    if (bombIn) { C.classList.add('boomon'); C.querySelector('.word').textContent = '轟！'; }
    else if (dig) { C.classList.add('cloudon'); C.querySelector('.word').textContent = '挖！挖！'; }
    else if (mineHit) { C.classList.add('boomon'); C.querySelector('.word').textContent = '踩到地雷！'; }
    else if (en.kind === '軍旗' || my.kind === '軍旗') { C.classList.add('cloudon'); C.querySelector('.word').textContent = '奪旗！'; }
    else { C.classList.add('cloudon'); C.querySelector('.word').textContent = '砰！啪！'; }
    await step(900);
    // 結果
    const L = C.querySelector('.fL .f0'), R = C.querySelector('.fR .f0');
    const enShow = showEn || tie || myLose === false && false;
    const enPose = (dead) => fig(en.kind, 1, dead ? 'ko' : 'win', W, { sil: !showEn });
    if (tie) { L.innerHTML = fig(my.kind, 0, 'ko', W); R.innerHTML = enPose(true); C.classList.add('tie'); }
    else if (myWin) { L.innerHTML = fig(my.kind, 0, 'win', W); R.innerHTML = enPose(true); C.classList.add('lwin'); }
    else { L.innerHTML = fig(my.kind, 0, 'ko', W); R.innerHTML = enPose(false); C.classList.add('rwin'); }
    C.classList.add('done');
    const myN = enName(my.kind);
    let msg, sub = '';
    if (res === 'flag') msg = a.side === 0 ? '奪下敵方軍旗！' : '你的軍旗被拿走了…';
    else if (bombIn) { msg = '炸彈轟！兩個都沒了'; sub = a.side === 0 && a.kind === '炸彈' ? `換掉了對方的${showEn ? enName(en.kind) : '一顆棋子'}` : `你的${myN}被炸掉了`; }
    else if (dig) msg = a.side === 0 ? '工兵拆掉地雷了！' : '你的地雷被工兵拆掉了';
    else if (mineHit) msg = a.side === 0 ? `你的${myN}踩到地雷了` : `敵人踩到你的地雷！`;
    else if (tie) { msg = '一樣大，同歸於盡'; }
    else if (myWin) { msg = `你的${myN}打贏了！`; sub = showEn ? `${myN} 比 ${enName(en.kind)} 大` : `對方比${myN}小（裁判模式不公開）`; }
    else { msg = `你的${myN}被打倒了`; sub = showEn ? `${enName(en.kind)} 比 ${myN} 大` : `對方比${myN}大（裁判模式不公開）`; }
    C.querySelector('.ban').innerHTML = `<b class="${myWin ? 'w' : myLose ? 'l' : ''}">${msg}</b>${sub ? `<small>${sub}</small>` : ''}`;
    C.classList.add('banon');
    await step(1300);
    ov.classList.remove('on'); ov.innerHTML = ''; ov.onclick = null;
  }

  // ---------- 結束 ----------
  function endGame() {
    render();
    const g = S.g, w = g.over.winner;
    const why = { flag: w === 0 ? '你奪下了敵方軍旗' : '你的軍旗被奪走了', nomove: w === 0 ? '對方已經沒有棋子可以走' : '你已經沒有棋子可以走', quiet: '雙方 80 步都沒有交手', long: '下太久了', stuck: '雙方都不能動', quit: '你認輸了', oquit: '對手認輸了', gone: '對手離開了' }[g.over.why];
    const title = w === 0 ? '勝利！' : w === 1 ? '輸了…' : '和局';
    if (S.online) { netPresence({ done: 1 }); }
    // 結束後把電腦的棋子全部翻開
    for (const p of g.pieces) if (p.side === 1) p.known = true;
    render();
    setTimeout(() => {
      const ov = $('#ov');
      ov.innerHTML = `<div class="end ${w === 0 ? 'win' : w === 1 ? 'lose' : ''}"><div class="et">${title}</div><div class="ew">${why}</div>
        <div class="es"><div><b>${S.stats.kill}</b>吃掉敵人</div><div><b>${S.stats.lost}</b>自己損失</div><div><b>${g.ply}</b>總步數</div></div>
        <div class="eb"><button id="again" class="go">${S.online ? '再開一局' : '再來一局'}</button><button id="look">看棋盤</button><button id="home">${S.online ? '回首頁' : '換難度'}</button></div></div>`;
      ov.classList.add('on', 'dim');
      $('#again').onclick = () => { ov.classList.remove('on', 'dim'); if (S.online) { netLeave(); lobby(); } else setupGame(); };
      $('#home').onclick = () => { ov.classList.remove('on', 'dim'); netLeave(); startScreen(); };
      $('#look').onclick = () => { ov.classList.remove('on', 'dim'); ov.innerHTML = '';
        $('#ctl').innerHTML = `<button class="go" id="again2">${S.online ? '再開一局' : '再來一局'}</button><button id="home2">${S.online ? '回首頁' : '換難度'}</button>`; $('#again2').onclick = () => { if (S.online) { netLeave(); lobby(); } else setupGame(); }; $('#home2').onclick = () => { netLeave(); startScreen(); }; toast(S.online ? '對手的棋子都翻開了' : '電腦的棋子都翻開了', 2500); };
    }, 400 * FAST());
  }


  // ---------- 連線對戰 ----------
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx';
  const ENC = ABC.split(''), DEC = (c) => ABC.indexOf(c);
  const flip = (n) => 59 - n;
  const KC = 'abcdefghijkl';
  const encL = (L) => { let s = ''; for (let n = 30; n < 60; n++) s += L[n] ? KC[J.KINDS.indexOf(L[n])] : '.'; return s; };
  const decL = (s) => { const L = {}; for (let i = 0; i < 30; i++) if (s[i] && s[i] !== '.') { const k = J.KINDS[KC.indexOf(s[i])]; if (!k) return null; L[flip(30 + i)] = k; } return L; };
  const okLayout = (L) => { if (!L) return false; const c = {}; for (const k of Object.values(L)) c[k] = (c[k] || 0) + 1; return J.KINDS.every((k) => c[k] === J.COUNT[k]) && J.setupProblems(1, L).length === 0; };
  let NICK = '';
  try { NICK = localStorage.getItem('jq-nick') || ''; } catch (e) {}
  async function getRoom() { try { const c = window.claude; if (!c || !c.use) return null; return await c.use('room'); } catch (e) { return null; } }
  function lobby(msg) {
    S.phase = 'lobby';
    $('#app').innerHTML = `
    <div class="start">
      <div class="grid"></div>
      <div class="logo">連線對戰</div>
      <div class="sub">跟朋友各用一支手機，在同一個房間下棋</div>
      <div class="panel">
        <div class="lab">你的暱稱</div>
        <input id="nick" class="inp" maxlength="10" placeholder="例如：小明">
        <button class="big go" id="mk">建立房間</button>
        <div class="lab">或輸入朋友給你的房間代碼</div>
        <div class="row"><input id="code" class="inp" maxlength="6" placeholder="6 碼" style="text-transform:uppercase"><button class="big" id="jn">加入</button></div>
        <div class="msg" id="lmsg"></div>
        <button class="txt" id="back">回首頁</button>
      </div>
      <div class="foot">規則用建立房間的人選的（${S.reveal ? '贏的翻開' : '裁判模式'}・${S.rail === 'std' ? '鐵路不限步數' : '鐵路最多三步'}）</div>
    </div>`;
    $('#nick').value = NICK;
    try { const r = new URLSearchParams(location.search).get('r'); if (r && /^[A-Z0-9]{6}$/i.test(r)) $('#code').value = r.toUpperCase(); } catch (e) {}
    if (msg) $('#lmsg').textContent = msg;
    $('#back').onclick = startScreen;
    const nickOk = () => { NICK = $('#nick').value.trim().slice(0, 10) || '玩家'; try { localStorage.setItem('jq-nick', NICK); } catch (e) {} return NICK; };
    $('#mk').onclick = () => { nickOk(); let c = ''; for (let i = 0; i < 6; i++) c += 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]; netStart('host', c); };
    $('#jn').onclick = () => { nickOk(); const c = $('#code').value.trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(c)) { $('#lmsg').textContent = '房間代碼是 6 碼英文或數字'; return; } netStart('guest', c); };
  }
  async function netStart(role, code) {
    $('#lmsg').textContent = '連線中…';
    const room = await getRoom();
    if (!room) { $('#lmsg').textContent = '這個畫面現在不能連線。要用 Claude 帳號登入、而且這一頁有分享給你，才能連線對戰；跟電腦對戰不受影響。'; return; }
    let r;
    try { r = await room.join('jq-' + code.toLowerCase()); } catch (e) { $('#lmsg').textContent = '連不上房間，請稍後再試（' + (e && e.code || '錯誤') + '）'; return; }
    S.online = { room, r, code, role, nick: NICK, oppPeer: null, oppNick: '', rv: S.reveal, rl: S.rail, fH: Math.random() < 0.5 ? 0 : 1, myL: null, oppL: null, myM: '', oppApplied: 0, oppM: '', pumping: false, started: false };
    const base = { v: 1, role, nick: NICK, L: '', M: '', q: 0, done: 0 };
    if (role === 'host') Object.assign(base, { rv: S.reveal ? 1 : 0, rl: S.rail, fH: S.online.fH });
    waitScreen();
    S.online.unsub = r.onPeers(onPeers, () => {});
    await netPresence(base);
  }
  function netPresence(p) { const o = S.online; if (!o || !o.r) return Promise.resolve(); return o.r.presence(p).catch(() => {}); }
  function netLeave() { const o = S.online; if (!o) return; try { o.unsub && o.unsub(); } catch (e) {} try { o.r && o.r.leave(); } catch (e) {} S.online = null; }
  const inviteUrl = (code) => location.origin + location.pathname + '?r=' + code;
  function waitScreen() {
    const o = S.online;
    $('#app').innerHTML = `
    <div class="start">
      <div class="grid"></div>
      <div class="logo">${o.role === 'host' ? '房間建立好了' : '進入房間'}</div>
      <div class="panel">
        ${o.role === 'host' ? `<div class="lab">把這個代碼傳給朋友</div><div class="code">${esc(o.code)}</div>` : `<div class="lab">房間代碼</div><div class="code">${esc(o.code)}</div>`}
        ${o.role === 'host' && window.JQ_SITE ? `<div class="lab">或傳邀請連結（朋友點開按「加入」就開始）</div><div class="lnk" id="lnk">${esc(inviteUrl(o.code))}</div><div class="row"><button class="big go" id="shr">分享連結</button><button class="big" id="cpy">複製</button></div>` : ''}<div class="msg" id="wmsg">${o.role === 'host' ? '等朋友加入…' : '等房主…'}</div>
        <button class="txt" id="cx">取消</button>
      </div>
      <div class="foot">朋友要打開同一個網頁、輸入這個代碼</div>
    </div>`;
    $('#cx').onclick = () => { netLeave(); lobby(); };
    const url = inviteUrl(o.code), text = '來跟我下陸軍棋！點連結就進房間（房間代碼 ' + o.code + '）';
    const copy = async () => { try { await navigator.clipboard.writeText(text + '\n' + url); $('#wmsg').textContent = '連結複製好了，貼給朋友就可以'; } catch (e) { const r = document.createRange(); r.selectNodeContents($('#lnk')); getSelection().removeAllRanges(); getSelection().addRange(r); $('#wmsg').textContent = '長按上面的連結複製'; } };
    if ($('#cpy')) $('#cpy').onclick = copy;
    if ($('#shr')) $('#shr').onclick = async () => { if (navigator.share) { try { await navigator.share({ title: '軍棋小兵團', text, url }); } catch (e) {} } else copy(); };
  }
  function onPeers(ch) {
    const o = S.online; if (!o) return;
    const others = ch.peers.filter((p) => !p.sameTab && p.presence && p.presence.v === 1 && (p.presence.role === 'host' || p.presence.role === 'guest') && p.presence.role !== o.role);
    let opp = o.oppPeer ? others.find((p) => p.peer === o.oppPeer) : others[0];
    if (!opp && o.oppPeer && ch.left.some((p) => p.peer === o.oppPeer)) {
      if (S.phase === 'play' && !S.g.over) { toast('對手離線了…', 3000); }
      return;
    }
    if (!opp) return;
    const pr = opp.presence;
    if (!o.oppPeer) {
      o.oppPeer = opp.peer; o.oppNick = String(pr.nick || '朋友').slice(0, 10);
      if (o.role === 'guest') { o.rv = pr.rv !== 0; o.rl = pr.rl === 'three' ? 'three' : 'std'; o.fH = pr.fH === 1 ? 1 : 0; }
      S.reveal = o.rv; S.rail = o.rl;
      toast(`${o.oppNick} 來了！開始佈陣`, 2200);
      setupGame();
    }
    if (pr.L && !o.oppL) { const L = decL(String(pr.L)); if (okLayout(L)) { o.oppL = L; const a = $('#aist'); if (a && S.phase === 'setup') a.textContent = '對手排好了'; maybeStart(); } }
    if (pr.q && S.phase === 'play' && !S.g.over) { S.g.over = { winner: 0, why: 'oquit' }; return endGame(); }
    if (typeof pr.M === 'string') { o.oppM = pr.M; netPump(); }
  }
  function netReady() {
    const o = S.online; const L = {}; for (const p of S.g.pieces) if (p.side === 0) L[p.at] = p.kind;
    const errs = J.setupProblems(0, L); if (errs.length) { toast(errs[0]); return; }
    o.myL = L; netPresence({ L: encL(L) });
    $('#ctl').innerHTML = `<button id="rul">規則</button>`; $('#rul').onclick = showRules;
    $('#mest').textContent = o.oppL ? '' : '等對手排好…'; S.swapSel = null; render();
    maybeStart();
  }
  function maybeStart() {
    const o = S.online; if (!o || o.started || !o.myL || !o.oppL) return;
    o.started = true;
    const first = (o.fH === 0) === (o.role === 'host') ? 0 : 1;
    S.g = J.newGame({ reveal: o.rv, rail: o.rl, seed: 1, first, layout0: o.myL, layout1: o.oppL });
    S.layout = o.myL; S.sel = null; S.moves = []; S.marks = {}; S.last = null; S.stats = { kill: 0, lost: 0 };
    beginBattle();
  }
  async function netPump() {
    const o = S.online; if (!o || !o.started || o.pumping) return;
    o.pumping = true;
    try {
      while (S.online === o && !S.g.over && S.g.turn === 1 && o.oppM.length >= (o.oppApplied + 1) * 2) {
        const i = o.oppApplied * 2; const f = flip(DEC(o.oppM[i])), t = flip(DEC(o.oppM[i + 1]));
        const m = J.movesFrom(S.g, f).find((x) => x.to === t);
        const p = J.pieceAt(S.g, f);
        if (!m || !p || p.side !== 1) { toast('對手的步驟對不上，這局先結束', 3000); S.g.over = { winner: null, why: 'stuck' }; break; }
        o.oppApplied++; S.busy = true; S.sel = null; S.moves = [];
        await doMove(m);
        S.busy = false;
      }
    } finally { o.pumping = false; }
    if (S.online === o && S.g.over) return endGame();
    render();
  }

  // ---------- 規則 ----------
  function showRules() {
    let ov = $('#ov'); if (!ov) { ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'ov'; $('#app').appendChild(ov); }
    ov.innerHTML = `<div class="rules"><div class="rh">遊戲規則</div><div class="rbody">
      <h4>目標</h4><p>奪下對方的<b>軍旗</b>就贏。對方所有能動的棋子都被吃光（剩下的都動不了），也算你贏。</p>
      <h4>棋子大小</h4><p>總司令 &gt; 軍長 &gt; 師長 &gt; 旅長 &gt; 團長 &gt; 營長 &gt; 連長 &gt; 排長 &gt; 工兵。大的吃小的，<b>一樣大就同歸於盡</b>。每方 25 顆。</p>
      <h4>特殊棋子</h4><p><b>炸彈</b>：碰到任何棋子都一起消失，也可以炸掉地雷、拿下軍旗。<br><b>地雷</b>：不能動。除了工兵，誰踩到誰陣亡（地雷還在）；工兵可以把地雷挖掉。<br><b>軍旗</b>：不能動，被任何棋子碰到就輸了。<br><b>總司令</b>陣亡時，軍旗位置要亮給對方看。</p>
      <h4>怎麼走</h4><p>一次走一顆。<b>公路</b>（細線）一次只能走一格。${S.rail === 'three' ? '<b>鐵路</b>（粗的軌道）最多走三步，可以穿過自己的棋子，不能穿過敵人；<b>工兵</b>在鐵路上可以轉彎（也是最多三步）。' : '<b>鐵路</b>（粗的軌道）沒被擋住就可以沿直線一直走，不能跳過任何棋子；只有<b>工兵</b>在鐵路上可以轉彎。'}山界只有左、中、右三個地方能過。選棋子時，虛線就是它會走的路。</p>
      <h4>行營和大本營</h4><p><b>行營</b>（有帳篷的圓圈）是安全區，裡面的棋子不能被攻擊，可以斜著進出。<b>大本營</b>裡的棋子不能再移動。</p>
      <h4>佈陣</h4><p>軍旗一定放在大本營；地雷只能放最後兩排；炸彈不能放第一排；行營一開始要空著。</p>
      <h4>碰撞之後</h4><p><b>贏的翻開</b>：照說明書的基本玩法，打贏的棋子會翻開給對方看。<b>裁判模式</b>：只公布誰贏，不公開是什麼棋。</p>
      <h4>鐵路規則</h4><p>開局可以選：<b>不限步數</b>是一般最常見的玩法；<b>最多三步</b>照大富翁陸軍棋說明書。</p>
      <h4>和局</h4><p>雙方連續 80 步都沒有交手，算和局。</p>
      </div><button class="go" id="rclose">知道了</button></div>`;
    ov.classList.add('on', 'dim');
    $('#rclose').onclick = () => { ov.classList.remove('on', 'dim'); ov.innerHTML = ''; };
  }

  // 測試用
  window.__jq = { S, J, render, humanMove: (m) => humanMove(m), setupGame, beginBattle, lobby };
  try { if (window.JQ_SITE && new URLSearchParams(location.search).get('r')) lobby(); else startScreen(); } catch (e) { startScreen(); }
})();
