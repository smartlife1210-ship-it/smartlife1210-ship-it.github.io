// 軍棋小兵團 網頁試玩：畫面
(function () {
  'use strict';
  const J = window.JQ, A = window.ART;
  const RED = '#8E2226', RED_D = '#5E1214', BLUE = '#22406F', BLUE_D = '#122746';
  const HC = A.HC;
  const $ = (q) => document.querySelector(q);
  // 大字模式（給長輩）：字和棋子上的字放大、動畫放慢一點；記在手機裡
  let BIG = false; try { BIG = localStorage.getItem('jq-big') === '1'; } catch (e) {}
  document.documentElement.classList.toggle('bigtxt', BIG);
  const FAST = () => window.__fast ? 0.05 : BIG ? 1.35 : 1;
  function setBig(v) { BIG = !!v; try { localStorage.setItem('jq-big', BIG ? '1' : '0'); } catch (er) {} document.documentElement.classList.toggle('bigtxt', BIG); }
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
        <div style="position:absolute;left:50%;top:${(BIG ? 2 : 3) * s}px;transform:translateX(-50%)">${faceSvg(kind, side, (BIG ? 19 : 25) * s)}</div>
        <div class="lb" style="bottom:${(BIG ? 6 : 8.5) * s}px;font-size:${(BIG ? (lab.length > 1 ? 21 : 24) : 17) * s}px;color:${d}">${lab}</div></div>`;
    }
    const top = `<div class="tp" style="left:${1 * s}px;right:${1 * s}px;bottom:${h - 4 * s}px;height:${t + 4 * s}px;border-radius:${7 * s}px ${7 * s}px 0 0;background:linear-gradient(#D8C08A,${BRASS_D})"></div>`;
    const sh = `<div class="sh" style="left:${-3 * s}px;right:${-3 * s}px;bottom:${-5 * s}px;height:${10 * s}px;filter:blur(${2.5 * s}px)"></div>`;
    return { html: `<div class="blk" style="width:${w}px;height:${h + t}px">${sh}<div class="lift">${top}${face}</div></div>`, W: w, H: h + t };
  }

  // ---------- 音效（網頁即時合成，不用音檔；可關，記在手機裡） ----------
  const SND = (() => {
    let on = true; try { on = localStorage.getItem('jq-snd') !== '0'; } catch (e) {}
    let ctx = null, out = null;
    const ok = () => {
      if (!on || window.__fast) return false;
      try {
        if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); }
        if (ctx.state === 'suspended') ctx.resume();
        return true;
      } catch (e) { return false; }
    };
    // 手機要在點擊時才能開聲音
    const unlock = () => { if (on && (!ctx || ctx.state === 'suspended')) ok(); };
    addEventListener('pointerdown', unlock, true); addEventListener('touchend', unlock, true);
    const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
    function tone(f, dur, o) {
      o = o || {}; const t = ctx.currentTime + (o.at || 0);
      const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      let node = osc;
      if (o.lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); node = fl; }
      node.connect(g); g.connect(out); env(g, t, o.a || 0.005, dur, o.v || 0.3); osc.start(t); osc.stop(t + dur + 0.05);
    }
    let nb = null;
    function noise(dur, o) {
      o = o || {}; const t = ctx.currentTime + (o.at || 0);
      if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const src = ctx.createBufferSource(); src.buffer = nb;
      const fl = ctx.createBiquadFilter(); fl.type = o.ft || 'lowpass'; fl.frequency.setValueAtTime(o.f || 1000, t); if (o.fto) fl.frequency.exponentialRampToValueAtTime(o.fto, t + dur); fl.Q.value = o.q || 0.7;
      const g = ctx.createGain(); src.connect(fl); fl.connect(g); g.connect(out); env(g, t, o.a || 0.004, dur, o.v || 0.3); src.start(t); src.stop(t + dur + 0.05);
    }
    const brass = (notes, step, v) => notes.forEach((f, i) => { tone(f, step * (i === notes.length - 1 ? 2.2 : 0.9), { type: 'sawtooth', lp: 1500, v: v || 0.16, a: 0.02, at: i * step }); tone(f / 2, step * 0.9, { type: 'triangle', v: 0.08, at: i * step }); });
    const P = {
      tap: () => { noise(0.04, { ft: 'bandpass', f: 2400, q: 1.5, v: 0.18 }); },
      pick: () => { tone(520, 0.06, { type: 'triangle', v: 0.12 }); noise(0.03, { ft: 'highpass', f: 3000, v: 0.08 }); },
      move: () => { tone(170, 0.09, { type: 'triangle', to: 120, v: 0.35 }); noise(0.05, { ft: 'bandpass', f: 900, q: 2, v: 0.22 }); },
      swap: () => { P.move(); tone(200, 0.08, { type: 'triangle', to: 140, v: 0.3, at: 0.09 }); },
      vs: () => { noise(0.35, { ft: 'bandpass', f: 400, fto: 2500, q: 1.2, v: 0.12, a: 0.15 }); },
      hit: () => { tone(110, 0.28, { to: 45, v: 0.6 }); noise(0.18, { f: 1800, fto: 300, v: 0.35 }); tone(900, 0.12, { type: 'square', lp: 2500, to: 600, v: 0.05, at: 0.02 }); },
      boom: () => { tone(70, 0.7, { to: 30, v: 0.7 }); noise(0.9, { f: 1600, fto: 80, v: 0.55, a: 0.01 }); },
      dig: () => { [0, 0.16, 0.32].forEach((at) => noise(0.07, { ft: 'bandpass', f: 1400, q: 3, v: 0.3, at })); },
      flagc: () => brass([392, 523, 659, 784], 0.13, 0.15),
      win: () => { tone(660, 0.12, { type: 'triangle', v: 0.18 }); tone(990, 0.25, { type: 'triangle', v: 0.16, at: 0.1 }); },
      lose: () => { tone(330, 0.3, { type: 'triangle', to: 160, v: 0.18 }); },
      tie: () => { tone(260, 0.15, { type: 'triangle', v: 0.15 }); tone(260, 0.2, { type: 'triangle', to: 180, v: 0.13, at: 0.16 }); },
      start: () => { brass([392, 523, 659], 0.12, 0.13); [0.5, 0.62].forEach((at) => noise(0.08, { f: 600, v: 0.3, at })); },
      victory: () => { brass([523, 523, 659, 784, 1046], 0.14, 0.16); },
      defeat: () => { brass([392, 330, 262, 196], 0.26, 0.12); },
      draw: () => { brass([392, 392], 0.2, 0.1); },
      unlock: () => { [784, 988, 1318].forEach((f, i) => tone(f, 0.35, { type: 'sine', v: 0.14, at: 0.12 * i })); },
      bad: () => { tone(180, 0.12, { type: 'square', lp: 900, v: 0.08 }); },
    };
    return {
      play: (k) => { if (!ok() || !P[k]) return; try { P[k](); } catch (e) {} },
      get on() { return on; },
      toggle() { on = !on; try { localStorage.setItem('jq-snd', on ? '1' : '0'); } catch (e) {} if (on) { ok(); P.tap(); } return on; },
    };
  })();
  const SPK = (on) => `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  const sndBtn = () => `<button class="sndb" id="snd" aria-label="${SND.on ? '音效開著，點一下關掉' : '音效關著，點一下打開'}">${SPK(SND.on)}</button>`;
  function bindSnd() { const b = $('#snd'); if (!b) return; b.onclick = (e) => { e.stopPropagation(); const v = SND.toggle(); b.innerHTML = SPK(v); b.setAttribute('aria-label', v ? '音效開著，點一下關掉' : '音效關著，點一下打開'); b.classList.toggle('off', !v); toast(v ? '音效開了' : '音效關了', 1200); }; b.classList.toggle('off', !SND.on); }

  // ---------- 狀態 ----------
  const S = { g: null, brain: null, stage: 1, mode: 'stage', free: 'normal', place: (() => { try { return localStorage.getItem('jq-place') === 'manual' ? 'manual' : 'auto'; } catch (e) { return 'auto'; } })(), reveal: true, rail: 'std', phase: 'start', sel: null, moves: [], marks: {}, busy: false, layout: null, swapSel: null, sc: 1, last: null, stats: null };
  // 闖關：[肩章, 名字, 一句話]；第 n 關用 engine 的 LEVELS['s' + n]
  const STAGES = [
    ['排長', '菜鳥排長', '剛下部隊，常常走錯路'],
    ['連長', '連長小胖', '衝很快，但不太看路'],
    ['營長', '營長阿杰', '開始會躲大棋了'],
    ['團長', '團長老王', '很少送頭，穩穩推進'],
    ['旅長', '旅長鐵頭', '算得準，會找你的弱點'],
    ['師長', '師長鷹眼', '幾乎不失誤，還會先想你怎麼反擊'],
    ['軍長', '軍長老狐狸', '有情報：知道你的地雷埋在哪'],
    ['司令', '鐵血司令', '最後一關：看穿你整個佈陣'],
  ];
  // 每一關用的電腦強度（engine 的 LEVELS）；後兩關的電腦一開始就有情報（關卡說明照實寫）
  const STAGE_LV = { 1: 's1', 2: 's2', 3: 's3', 4: 's4', 5: 's5', 6: 's7', 7: 's7', 8: 's8' };
  const STAGE_INTEL = { 7: ['地雷'], 8: ['司令', '軍長', '師長', '旅長', '團長', '營長', '連長', '排長', '工兵', '炸彈', '地雷', '軍旗'] };
  const NST = STAGES.length;
  // 自由對弈：選強度，不用解鎖；[key, 強度, 肩章, 名字, 一句話, engine 等級]
  const FREE = [
    ['easy', '簡單', '連長', '連長小胖', '適合剛學會規則', 's2'],
    ['normal', '普通', '旅長', '旅長鐵頭', '有來有往，要動點腦', 's5'],
    ['hard', '困難', '司令', '鐵血司令', '電腦全力下，不靠情報', 's8'],
  ];
  const freeOf = (k) => FREE.find((f) => f[0] === k) || FREE[1];
  // 目前這局的電腦對手：[肩章, 名字, 標籤, engine 等級, 戰績欄位]
  const opp = () => S.mode === 'free' ? (([k, lv, ic, nm, , e]) => [ic, nm, '自由對弈・' + lv, e, 'f_' + k])(freeOf(S.free))
    : [STAGES[S.stage - 1][0], STAGES[S.stage - 1][1], `闖關・第 ${S.stage} 關`, STAGE_LV[S.stage], 's' + S.stage];
  const stName = (n) => STAGES[n - 1][1];

  // ---------- 戰績（只存在這支手機） ----------
  const REC_KEY = 'jq-rec';
  const REC_MODES = STAGES.map((st, i) => ['s' + (i + 1), `第 ${i + 1} 關・${st[1]}`]).concat(FREE.map((f) => ['f_' + f[0], `自由對弈・${f[1]}`]), [['net', '連線對戰']]);
  function recBlank() { const r = { v: 2, net: [0, 0, 0], streak: 0, best: 0, kill: 0, unlock: 1 }; for (const [k] of REC_MODES) r[k] = [0, 0, 0]; return r; }
  function recLoad() {
    const r = recBlank();
    const num = (x) => Math.max(0, x | 0), arr = (a) => [0, 1, 2].map((i) => num(a[i]));
    try { const o = JSON.parse(localStorage.getItem(REC_KEY) || 'null'); if (o && (o.v === 1 || o.v === 2)) {
      for (const [k] of REC_MODES) if (Array.isArray(o[k])) r[k] = arr(o[k]);
      for (const k of ['streak', 'best', 'kill']) r[k] = num(o[k]);
      if (o.v === 1) {
        for (const k of ['easy', 'normal', 'hard']) if (Array.isArray(o[k])) r['f_' + k] = arr(o[k]); // 舊版三種難度 → 自由對弈
      } else r.unlock = num(o.unlock);
      r.unlock = Math.min(NST, Math.max(1, r.unlock));
    } } catch (e) {}
    return r;
  }
  function recSave(r) { try { localStorage.setItem(REC_KEY, JSON.stringify(r)); } catch (e) {} }
  const recSum = (r) => REC_MODES.reduce((a, [k]) => [a[0] + r[k][0], a[1] + r[k][1], a[2] + r[k][2]], [0, 0, 0]);
  const recTxt = (x) => `${x[0]} 勝 ${x[1]} 敗${x[2] ? ' ' + x[2] + ' 和' : ''}`;
  // 一局結束記一次；連線時步驟對不上（這局作廢）不記
  function recGame() {
    const g = S.g; if (!g || !g.over) return null;
    if (g.recorded) return g.recRes || null; // 結束畫面重畫時沿用同一筆，不重複記
    g.recorded = true;
    if (S.online && g.over.why === 'stuck') return null;
    const r = recLoad(), mode = S.online ? 'net' : opp()[4], w = g.over.winner;
    const i = w === 0 ? 0 : w === 1 ? 1 : 2;
    r[mode][i]++;
    let unlocked = 0, cleared = false;
    if (!S.online && S.mode !== 'free' && i === 0) {
      if (S.stage === r.unlock && S.stage < NST) { r.unlock = S.stage + 1; unlocked = r.unlock; }
      if (S.stage === NST && r[mode][0] === 1) cleared = true;
    }
    if (i === 0) { r.streak++; r.best = Math.max(r.best, r.streak); } else if (i === 1) r.streak = 0;
    r.kill += (S.stats && S.stats.kill) || 0;
    recSave(r);
    return (g.recRes = { r, mode, unlocked, cleared });
  }
  function showRecord() {
    let ov = $('#ov'); if (!ov) { ov = document.createElement('div'); ov.className = 'ov'; ov.id = 'ov'; $('#app').appendChild(ov); }
    const r = recLoad(), t = recSum(r), n = t[0] + t[1] + t[2];
    const pct = (x) => { const m = x[0] + x[1] + x[2]; return m ? Math.round(x[0] * 100 / m) + '%' : '—'; };
    const row = (lab, x, cls) => `<tr class="${cls || ''}"><th>${lab.replace('・', '<br><small>') + (lab.includes('・') ? '</small>' : '')}</th><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${pct(x)}</td></tr>`;
    ov.innerHTML = `<div class="rules rec"><div class="rh">我的戰績</div><div class="rbody">
      ${n ? `<div class="rk"><div><b>${n}</b>總場數</div><div><b>${r.streak}</b>目前連勝</div><div><b>${r.best}</b>最佳連勝</div><div><b>${r.kill}</b>累計吃子</div></div>` : '<p class="rn">還沒有紀錄，下完一局就會開始記。</p>'}
      <table class="rt"><tr><th></th><td>勝</td><td>敗</td><td>和</td><td>勝率</td></tr>
      ${REC_MODES.filter(([k]) => k[0] !== 's' || +k.slice(1) <= r.unlock).map(([k, lab]) => row(lab, r[k])).join('')}${row('合計', t, 'sum')}</table>
      <div class="xfer"><button id="xout">複製戰績碼</button><button id="xin">輸入戰績碼</button></div>
      <p class="rnote">闖關進度：已解鎖到第 ${r.unlock} 關（共 ${NST} 關）。</p>
      <p class="rnote">戰績和闖關進度存在這支手機的瀏覽器裡。換手機時用下面的「戰績碼」帶過去，不用註冊、也不會上傳任何資料。中途認輸算輸；清除戰績會從第 1 關重新開始。</p>
      </div><div class="rbtn">${n ? '<button id="rclr">清除戰績</button>' : ''}<button class="go" id="rclose">知道了</button></div></div>`;
    ov.classList.add('on', 'dim');
    const close = () => { ov.classList.remove('on', 'dim'); ov.innerHTML = ''; if (S.phase === 'start') startScreen(); };
    $('#rclose').onclick = close;
    const c = $('#rclr'); if (c) c.onclick = () => { if (!c.dataset.ok) { c.dataset.ok = 1; c.textContent = '再按一次確定清除'; c.classList.add('warn'); return; } recSave(recBlank()); S.stage = 1; showRecord(); };
    $('#xout').onclick = () => xferOut(); $('#xin').onclick = () => xferIn();
  }
  // ---------- 戰績碼：換手機時把戰績和闖關進度帶過去（只在兩支手機之間複製貼上，不經過伺服器） ----------
  const b64e = (str) => btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = (str) => decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/'))));
  const sum8 = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return (h % 1679616).toString(36).padStart(4, '0'); };
  function recCode() { const body = b64e(JSON.stringify({ r: recLoad(), n: NICK })); return 'JQ1-' + body + '-' + sum8(body); }
  function recDecode(txt) {
    const m = String(txt || '').replace(/\s+/g, '').match(/JQ1-([A-Za-z0-9_-]+)-([0-9a-z]{4})/); if (!m || sum8(m[1]) !== m[2]) return null;
    try { const o = JSON.parse(b64d(m[1])); if (!o || !o.r || o.r.v !== 2) return null; return o; } catch (e) { return null; }
  }
  function xferBox(html) {
    let o = $('#ov3'); if (!o) { o = document.createElement('div'); o.id = 'ov3'; o.className = 'ov ov3'; $('#app').appendChild(o); }
    o.innerHTML = html; o.classList.add('on', 'dim'); o.onclick = (e) => { if (e.target === o) closeQuit(); }; return o;
  }
  function xferOut() {
    const code = recCode();
    xferBox(`<div class="rules qbox"><div class="rh">戰績碼</div><div class="rbody">
      <p>在新手機打開軍棋小兵團 → 戰績 → 輸入戰績碼，貼上這一串就好。</p>
      <textarea id="xcode" class="inp xta" readonly>${esc(code)}</textarea><p class="fn" id="xmsg"></p></div>
      <div class="rbtn"><button id="xclose">關閉</button><button class="go" id="xcopy">複製</button></div></div>`);
    $('#xclose').onclick = closeQuit;
    $('#xcopy').onclick = async () => {
      const ta = $('#xcode');
      try { await navigator.clipboard.writeText(code); $('#xmsg').textContent = '複製好了，傳到新手機貼上就可以'; }
      catch (e) { ta.focus(); ta.select(); $('#xmsg').textContent = '已經幫你選好整串，按「拷貝」就複製了'; }
    };
  }
  function xferIn() {
    xferBox(`<div class="rules qbox"><div class="rh">輸入戰績碼</div><div class="rbody">
      <p>把舊手機複製的戰績碼貼在這裡。<b>這支手機現在的戰績會被換掉。</b></p>
      <textarea id="xcode" class="inp xta" placeholder="JQ1-…"></textarea><p class="fn" id="xmsg"></p></div>
      <div class="rbtn"><button id="xclose">取消</button><button class="go" id="xok">換成這組戰績</button></div></div>`);
    $('#xclose').onclick = closeQuit;
    $('#xok').onclick = () => {
      const o = recDecode($('#xcode').value);
      if (!o) { $('#xmsg').textContent = '這串戰績碼不完整或打錯了，請再複製一次整串'; SND.play('bad'); return; }
      try { localStorage.setItem(REC_KEY, JSON.stringify(o.r)); } catch (e) {}
      const r = recLoad(); recSave(r);
      if (o.n && typeof o.n === 'string') { NICK = o.n.slice(0, 10); try { localStorage.setItem('jq-nick', NICK); localStorage.setItem('jq-nick-asked', '1'); } catch (e) {} }
      S.stage = r.unlock; closeQuit(); SND.play('unlock'); toast(`戰績帶過來了，闖關到第 ${r.unlock} 關`, 2500); showRecord();
    };
  }

  // ---------- 畫面骨架 ----------
  const LOCK = '<svg width="30" height="30" viewBox="0 0 30 30"><rect x="7" y="13" width="16" height="12" rx="2" fill="#9C8A5E"/><path d="M10 13 V10 a5 5 0 0 1 10 0 V13" fill="none" stroke="#9C8A5E" stroke-width="3"/><circle cx="15" cy="19" r="2" fill="#E9DDBF"/></svg>';
  function startScreen() {
    S.phase = 'start';
    $('#app').innerHTML = `
    <div class="start">
      <div class="grid"></div>
${sndBtn()}<div class="toast" id="toast"></div>
      <div class="logo">軍棋小兵團</div>
      <div class="sub dec">佈陣・交鋒・奪旗</div>
      <div class="trio">${faceSvg('軍長', 0, 84)}${faceSvg('司令', 0, 120)}${faceSvg('軍旗', 0, 84)}</div>
      <div class="panel">
        <div class="lab">字的大小</div>
        <div class="seg" id="fs"><button data-b="0" class="${BIG ? '' : 'on'}">一般</button><button data-b="1" class="${BIG ? 'on' : ''}">大字（長輩適用）</button></div>
        <div class="lab">碰撞之後</div>
        <div class="seg" id="rv"><button data-r="1" class="${S.reveal ? 'on' : ''}">贏的翻開</button><button data-r="0" class="${!S.reveal ? 'on' : ''}">裁判模式（不翻開）</button></div>
        <div class="lab">鐵路怎麼走</div>
        <div class="seg" id="rl"><button data-k="std" class="${S.rail === 'std' ? 'on' : ''}">不限步數（常見）</button><button data-k="three" class="${S.rail === 'three' ? 'on' : ''}">最多三步</button></div>
        <button class="big go" id="go">跟電腦對戰</button>
        <button class="big net" id="net">跟朋友連線對戰</button>
        <div class="txt2"><button class="txt" id="rules1">看規則</button><button class="txt" id="rec1">戰績${(() => { const t = recSum(recLoad()); return t[0] + t[1] + t[2] ? '・' + recTxt(t) : ''; })()}</button></div>
      </div>
      <div class="share"><a class="sh line" id="shl" href="${lineURL()}" target="_blank" rel="noopener">傳到 LINE</a><button class="sh" id="shb">分享／複製連結</button></div>
      <div class="shmsg" id="shm"></div>
      <div class="views" id="views"${S.views ? '' : ' hidden'}>${S.views ? viewsTxt(S.views) : ''}</div>
      <div class="foot">試玩版・<a class="home" href="https://smartlife1210-ship-it.github.io/">思潮行者工作室</a></div>
    </div>`;
    $('#rv').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.reveal = b.dataset.r === '1'; startScreen(); };
    $('#rl').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.rail = b.dataset.k; startScreen(); };
    $('#go').onclick = stageScreen;
    $('#net').onclick = () => lobby();
    $('#rules1').onclick = showRules;
    $('#rec1').onclick = showRecord;
    $('#fs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; setBig(b.dataset.b === '1'); startScreen(); toast(BIG ? '大字模式開了' : '改回一般大小'); };
    $('#shb').onclick = doShare; $('#shl').addEventListener('click', () => gcEvent('junqi-share-line'));
    bindSnd();
  }
  // ---------- 分享、瀏覽人次（跟工作室首頁、數競通用同一個 GoatCounter；只在正式網站記數） ----------
  const SITE_URL = 'https://smartlife1210-ship-it.github.io/junqi/';
  const SHARE_TXT = '軍棋小兵團｜免費線上陸軍棋，手機打開就能跟電腦闖關，或傳連結跟朋友連線對戰，不用註冊';
  const GC = 'https://shujingtong.goatcounter.com';
  const lineURL = () => 'https://line.me/R/share?text=' + encodeURIComponent(SHARE_TXT + '\n' + SITE_URL);
  const viewsTxt = (n) => `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>累計 ${n.toLocaleString('zh-TW')} 人次瀏覽`;
  function gcEvent(p) { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: p, title: '分享', event: true }); } catch (e) {} }
  async function doShare() {
    const m = $('#shm'); gcEvent('junqi-share');
    if (navigator.share) { try { await navigator.share({ title: '軍棋小兵團', text: SHARE_TXT, url: SITE_URL }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(SHARE_TXT + '\n' + SITE_URL); if (m) m.textContent = '已複製連結，可以貼到 LINE 或臉書'; }
    catch (e) { if (m) m.textContent = '請長按複製：' + SITE_URL; }
  }
  (() => {
    if (!/github\.io$/.test(location.hostname)) return;
    try { const sc = document.createElement('script'); sc.async = true; sc.src = 'https://gc.zgo.at/count.js'; sc.dataset.goatcounter = GC + '/count'; sc.dataset.goatcounterSettings = JSON.stringify({ path: '/junqi/' }); document.body.appendChild(sc); } catch (e) {} // 邀請連結（?r=房間代碼）也算同一頁
    const one = (p) => fetch(GC + '/counter/' + encodeURIComponent(p) + '.json').then((r) => (r.ok ? r.json() : { count: '0' })).then((j) => parseInt(String(j.count || '0').replace(/[^0-9]/g, ''), 10) || 0).catch(() => 0);
    Promise.all([one('/junqi/'), one('/junqi/index.html')]).then((a) => {
      const n = a[0] + a[1]; if (!n) return; S.views = n;
      const el = $('#views'); if (el) { el.innerHTML = viewsTxt(n); el.hidden = false; }
    });
  })();

  // ---------- 跟電腦對戰：選關卡 ----------
  function stageScreen() {
    S.phase = 'stage'; S.online = null;
    const r = recLoad(), unlock = r.unlock;
    if (!S.stage || S.stage > unlock) S.stage = unlock;
    $('#app').innerHTML = `
    <div class="start">
      <div class="grid"></div>
${sndBtn()}<div class="toast" id="toast"></div>
      <div class="logo">跟電腦對戰</div>
      <div class="sub">${S.mode === 'free' ? '想跟哪種強度的電腦下，直接選' : `打贏一關，解鎖下一關・已解鎖 ${unlock} / ${NST} 關`}</div>
      <div class="panel stp">
        <div class="cmdr" id="who">${NICK ? `指揮官：<b>${esc(NICK)}</b><button class="lnk" id="rename">改名字</button>` : '<button class="lnk" id="rename">取個名字</button>'}</div>
        <div class="seg mtab" id="mtab"><button data-m="stage" class="${S.mode !== 'free' ? 'on' : ''}">闖關</button><button data-m="free" class="${S.mode === 'free' ? 'on' : ''}">自由對弈</button></div>
        ${S.mode === 'free' ? `<div class="stl" id="fl">${FREE.map(([k, lv, ic, nm, ds]) => { const x = r['f_' + k];
          return `<button data-k="${k}" class="${S.free === k ? 'cur' : ''}"><span class="ic">${faceSvg(ic, 1, 40)}</span>
            <span class="tx"><small>${lv}</small><b>${nm}</b><em>${ds}</em></span>
            <span class="tg2">${x[0] + x[1] + x[2] ? `<u>${recTxt(x)}</u>` : ''}</span></button>`; }).join('')}</div>` : `
        <div class="stl" id="lv">${STAGES.map((st, i) => { const n = i + 1, lock = n > unlock, x = r['s' + n], won = x[0] > 0;
          return `<button data-n="${n}" class="${lock ? 'lock' : ''}${n === unlock ? ' cur' : ''}" aria-label="第 ${n} 關${lock ? '（未解鎖）' : ''}">
            <span class="ic">${lock ? LOCK : faceSvg(st[0], 1, 40)}</span>
            <span class="tx"><small>第 ${n} 關</small><b>${lock ? '？？？' : st[1]}</b><em>${lock ? `打贏第 ${n - 1} 關解鎖` : st[2]}</em></span>
            <span class="tg2">${lock ? '' : won ? `<i class="ok">已過關</i><u>${x[0]} 勝 ${x[1]} 敗</u>` : n === unlock ? '<i class="now">挑戰</i>' : ''}</span></button>`; }).join('')}</div>`}
        <div class="msg" id="smsg"></div>
        <button class="txt" id="back">回首頁</button>
      </div>
      <div class="foot">規則：${S.reveal ? '贏的翻開' : '裁判模式'}・${S.rail === 'std' ? '鐵路不限步數' : '鐵路最多三步'}（在首頁改）</div>
    </div>`;
    $('#rename').onclick = () => askName(stageScreen);
    if (!NICK && !NICK_ASKED()) setTimeout(() => askName(stageScreen), 150);
    $('#mtab').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.mode = b.dataset.m; stageScreen(); };
    if ($('#lv')) $('#lv').onclick = (e) => { const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('lock')) { $('#smsg').textContent = `先打贏第 ${unlock} 關，才能挑戰下一關`; return; }
      S.mode = 'stage'; S.stage = +b.dataset.n; setupGame(); };
    if ($('#fl')) $('#fl').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.mode = 'free'; S.free = b.dataset.k; setupGame(); };
    $('#back').onclick = startScreen; bindSnd();
    const cur = document.querySelector('.stl .cur'); if (cur && cur.getBoundingClientRect().bottom > innerHeight) cur.scrollIntoView({ block: 'center' });
  }

  function gameShell() {
    const [ak, an0, otag] = opp(); const an = S.online ? esc(S.online.oppNick || '朋友') : an0;
    $('#app').innerHTML = `
    <div class="vp" id="vp"><div class="sizer" id="sizer"><div class="content" id="content">
      <div class="bg">${A.board}</div><div id="layer"></div>
    </div></div></div>
    <div class="hud top"><div class="av b">${faceSvg(ak, 1, 46)}</div><div class="nm"><b>${an}</b><span class="tag">${S.online ? '連線對手' : otag}</span><div class="sub2" id="aist">準備中</div></div><div class="cnt" id="aicnt"></div></div>
    <div class="zoom"><button id="zin" aria-label="放大">＋</button><button id="zout" aria-label="縮小">－</button><button id="zfit" aria-label="看整張棋盤" class="sm">全部</button><button id="zme" aria-label="回到我方" class="sm">我方</button><button id="zbig" class="sm${BIG ? ' on' : ''}" aria-label="${BIG ? '大字模式開著，點一下改回一般' : '打開大字模式'}">大字</button>${sndBtn()}</div>
    <div class="toast" id="toast"></div>
    <div class="hud bot"><div class="glog" id="glog"></div><div class="row1"><div class="av r">${faceSvg('連長', 0, 46)}</div><div class="nm"><b>${S.online ? esc(S.online.nick) : NICK ? esc(NICK) : '你'}</b><div class="sub2" id="mest"></div></div><div class="turn" id="turn"></div></div>
      <div class="row2" id="ctl"></div></div>
    <div class="side" id="side"></div>
    <div class="ov" id="ov"></div>`;
    $('#zin').onclick = () => zoom(S.sc * 1.2); $('#zout').onclick = () => zoom(S.sc / 1.2);
    $('#zfit').onclick = () => { const vp = $('#vp'); zoom(Math.max(.5, (vp.clientHeight - 20) / HC), true); vp.scrollTop = 0; };
    $('#zme').onclick = () => { zoom(fitW()); scrollMe(); };
    pinch($('#vp')); bindSnd();
    $('#zbig').onclick = () => {
      setBig(!BIG); const b = $('#zbig'); b.classList.toggle('on', BIG); b.setAttribute('aria-label', BIG ? '大字模式開著，點一下改回一般' : '打開大字模式');
      render(); if (S.phase === 'setup' && S.place === 'manual') setupPanel();
      const h = hudBot(); S.lastHud = h; zoom(S.sc, true);
      toast(BIG ? '大字模式開了' : '改回一般大小');
    };
    $('#layer').onclick = onBoardClick;
  }
  // 底部面板擋住的高度；棋盤最下面一排（我方後排）的位置
  // 電腦版：寬螢幕、橫的，而且在棋盤畫面（選單頁還是用放大的直式）
  // 電腦版只把「有棋子的範圍」塞進畫面高度（上面的城堡、下面的空地可以捲動看），棋子也放大一點
  const DESK_TOP = 87, DESK_H = 860, DESK_PS = 1.15;
  const isDesk = () => document.documentElement.classList.contains('desk');
  const hudBot = () => { if (isDesk()) return 0; const h = document.querySelector('.hud.bot'); return h ? h.offsetHeight - 30 : 150; };
  const myBottom = () => nodePos(J.N ? J.N - 1 : 59)[1] + 34;
  const fitW = () => { const vp = $('#vp'); if (!vp) return 1; if (isDesk()) return Math.max(.5, Math.min(vp.clientWidth / 390, (vp.clientHeight - 16) / DESK_H)); return Math.min(1, vp.clientWidth / 390); };
  function zoom(sc, keep) {
    const vp = $('#vp'); const oldSc = S.sc; sc = Math.max(.5, Math.min(1.9, sc));
    // 以「底部面板上緣」為定點縮放，最下面一排不會跑掉
    const ax = vp.clientWidth / 2, ay = Math.max(80, vp.clientHeight - hudBot() - 10);
    const cx = vp.scrollLeft + ax, cy = vp.scrollTop + ay;
    S.sc = sc; $('#content').style.transform = `scale(${sc})`;
    $('#sizer').style.width = 390 * sc + 'px'; $('#sizer').style.height = (HC * sc + hudBot()) + 'px';
    if (!keep) { vp.scrollLeft = cx * sc / oldSc - ax; vp.scrollTop = Math.min(cy * sc / oldSc - ay, myBottom() * sc - ay); }
  }
  function scrollMe() { const vp = $('#vp'); if (isDesk()) { vp.scrollTop = DESK_TOP * S.sc - 8; vp.scrollLeft = (390 * S.sc - vp.clientWidth) / 2; return; } vp.scrollTop = myBottom() * S.sc - (vp.clientHeight - hudBot()); vp.scrollLeft = (390 * S.sc - vp.clientWidth) / 2; }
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
    S.phase = 'setup'; S.swapSel = null; S.sel = null; S.moves = []; S.marks = {}; S.last = null; S.trayK = null; S.lastHud = 0;
    S.stats = { kill: 0, lost: 0 };
    gameShell();
    if (S.place === 'manual') for (const p of S.g.pieces) if (p.side === 0) { S.g.board[p.at] = null; p.at = -1; }
    zoom(fitW(), true); render(); setTimeout(scrollMe, 0);
    $('#aist').textContent = S.online ? (S.online.oppL ? '對手排好了' : '對手佈陣中…') : '對手已經排好了';
    $('#turn').textContent = '佈陣中';
    setupPanel();
  }
  // 有位置限制的先擺：軍旗、地雷、炸彈，再來大官到小兵
  const TRAY_ORDER = ['軍旗', '地雷', '炸彈', '司令', '軍長', '師長', '旅長', '團長', '營長', '連長', '排長', '工兵'];
  // 佈陣底部：擺法切換、待擺的棋子、按鈕
  function setupPanel() {
    const man = S.place === 'manual';
    const left = S.g.pieces.filter((p) => p.side === 0 && p.at < 0);
    let tray = '';
    if (man) {
      const c = {}; for (const p of left) c[p.kind] = (c[p.kind] || 0) + 1;
      const sel = S.swapSel !== null ? J.pieceAt(S.g, S.swapSel) : null;
      tray = `<div class="tray" id="tray">${sel ? `<button class="tback" data-back="1">放回這裡</button>` : ''}${TRAY_ORDER.filter((k) => c[k]).map((k) =>
        `<button class="tk${S.trayK === k ? ' on' : ''}" data-k="${k}" aria-label="${k}，還有 ${c[k]} 顆">${blockHTML(k, 0, .62).html}${c[k] > 1 ? `<i>×${c[k]}</i>` : ''}</button>`).join('')}${left.length || sel ? '' : '<span class="tdone">全部擺好了，可以開戰！</span>'}</div>`;
    }
    const bar = $('#ctl'); const host = bar.parentNode;
    let pm = $('#pmode'); if (!pm) { pm = document.createElement('div'); pm.id = 'pmode'; host.insertBefore(pm, bar); }
    pm.innerHTML = `<div class="seg pm"><button data-p="auto" class="${man ? '' : 'on'}">自動擺好</button><button data-p="manual" class="${man ? 'on' : ''}">自己擺</button></div>${tray}`;
    bar.innerHTML = `${S.online ? '' : '<button id="back">返回</button>'}${man ? '<button id="fillr">自動補齊</button>' : '<button id="rnd">換陣型</button>'}<button id="rul">規則</button><button class="go${man && left.length ? ' dis' : ''}" id="fight">開戰！</button>`;
    const mest = $('#mest');
    if (mest) mest.textContent = !man ? '點兩顆自己的棋子可以交換' : S.trayK ? `把${S.trayK}放到亮起來的位置` : left.length ? `還有 ${left.length} 顆沒擺，先點下面的棋子` : '點兩顆棋子可以交換';
    if (!S.online) $('#back').onclick = stageScreen;
    if ($('#rnd')) $('#rnd').onclick = () => { const L = J.smartLayout(0, J.rng((Math.random() * 1e9) >>> 0)); applyLayout(L); toast('換好了'); };
    if ($('#fillr')) $('#fillr').onclick = fillRest;
    $('#rul').onclick = showRules;
    $('#fight').onclick = () => {
      const n = S.g.pieces.filter((p) => p.side === 0 && p.at < 0).length;
      if (n) { SND.play('bad'); toast(`還有 ${n} 顆沒擺`); return; }
      (S.online ? netReady : beginBattle)();
    };
    pm.querySelector('.pm').onclick = (e) => { const b = e.target.closest('button'); if (!b || b.dataset.p === S.place) return; setPlace(b.dataset.p); };
    const t = $('#tray'); if (t) t.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.back) { const p = J.pieceAt(S.g, S.swapSel); S.g.board[p.at] = null; p.at = -1; S.swapSel = null; SND.play('pick'); setupPanel(); render(); return; }
      S.swapSel = null; S.trayK = S.trayK === b.dataset.k ? null : b.dataset.k; if (S.trayK) SND.play('pick'); setupPanel(); render();
    };
    // 底部面板變高／變矮時，重算棋盤可捲動的範圍，最下面一排不會被擋住
    const h = hudBot(); if (h !== S.lastHud) { S.lastHud = h; zoom(S.sc, true); scrollMe(); }
  }
  function setPlace(mode) {
    S.place = mode; try { localStorage.setItem('jq-place', mode); } catch (e) {}
    S.swapSel = null; S.trayK = null;
    if (mode === 'manual') { for (const p of S.g.pieces) if (p.side === 0 && p.at >= 0) { S.g.board[p.at] = null; p.at = -1; } toast('棋盤清空了，從下面選棋子擺上去'); }
    else { applyLayout(J.smartLayout(0, J.rng((Math.random() * 1e9) >>> 0))); toast('自動擺好了'); }
    setupPanel(); render(); setTimeout(scrollMe, 0);
  }
  // 可以放的空位：選了待擺的棋子，或選了已擺好的棋子要搬到空位
  function placeSpots() {
    if (S.phase !== 'setup' || S.place !== 'manual') return [];
    const k = S.trayK || (S.swapSel !== null ? J.pieceAt(S.g, S.swapSel).kind : null); if (!k) return [];
    const out = []; for (let n = 0; n < S.g.board.length; n++) if (S.g.board[n] === null && J.canPlace(0, n, k)) out.push(n);
    return out;
  }
  // 剩下的棋子自動擺：照合法位置隨機放，放不下就整盤重排
  function fillRest() {
    const left = S.g.pieces.filter((p) => p.side === 0 && p.at < 0); if (!left.length) return;
    const R = J.rng((Math.random() * 1e9) >>> 0);
    const order = ['軍旗', '地雷', '炸彈']; left.sort((a, b) => (order.indexOf(a.kind) + 1 || 9) - (order.indexOf(b.kind) + 1 || 9));
    for (const p of left) {
      const spots = []; for (let n = 0; n < S.g.board.length; n++) if (S.g.board[n] === null && J.canPlace(0, n, p.kind)) spots.push(n);
      if (!spots.length) { toast('剩下的位置放不下，幫你整盤重排'); applyLayout(J.smartLayout(0, R)); S.trayK = null; setupPanel(); return; }
      const n = spots[Math.floor(R() * spots.length)]; p.at = n; S.g.board[n] = p.id;
    }
    S.trayK = null; S.swapSel = null; SND.play('swap'); setupPanel(); render();
  }
  function applyLayout(L) {
    for (const p of S.g.pieces) if (p.side === 0 && p.at >= 0) S.g.board[p.at] = null;
    const mine = S.g.pieces.filter((p) => p.side === 0); const used = new Set();
    for (const [n, k] of Object.entries(L)) { const p = mine.find((q) => q.kind === k && !used.has(q.id)); used.add(p.id); p.at = +n; S.g.board[+n] = p.id; }
    S.layout = L; S.swapSel = null; render();
  }
  function setupClick(n) {
    const p = J.pieceAt(S.g, n);
    if (S.place === 'manual' && !p) { // 點到空位：放下待擺的棋子，或把選中的棋子搬過來
      if (!placeSpots().includes(n)) return;
      let q = null;
      if (S.trayK) q = S.g.pieces.find((x) => x.side === 0 && x.at < 0 && x.kind === S.trayK);
      else if (S.swapSel !== null) { q = J.pieceAt(S.g, S.swapSel); S.g.board[q.at] = null; S.swapSel = null; }
      if (!q) return;
      q.at = n; S.g.board[n] = q.id; SND.play('move');
      if (S.trayK && !S.g.pieces.some((x) => x.side === 0 && x.at < 0 && x.kind === S.trayK)) S.trayK = null;
      setupPanel(); render(); return;
    }
    if (!p || p.side !== 0) return;
    if (S.trayK) S.trayK = null;
    const hint = () => { const m = $('#mest'); if (m) m.textContent = S.swapSel === null ? '點兩顆自己的棋子可以交換' : '亮起來的棋子可以跟它交換'; };
    const man = S.place === 'manual';
    if (S.swapSel === null) { S.swapSel = n; SND.play('pick'); if (man) setupPanel(); else hint(); render(); return; }
    if (S.swapSel === n) { S.swapSel = null; if (man) setupPanel(); else hint(); render(); return; }
    const a = J.pieceAt(S.g, S.swapSel), b = p;
    if (!J.canPlace(0, n, a.kind) || !J.canPlace(0, S.swapSel, b.kind)) {
      const k = !J.canPlace(0, n, a.kind) ? a.kind : b.kind;
      toast(k === '軍旗' ? '軍旗一定要放在大本營' : k === '地雷' ? '地雷只能放在最後兩排' : '炸彈不能放在第一排');
      S.swapSel = n; render(); return;
    }
    if (a.kind === b.kind) { S.swapSel = null; if (man) setupPanel(); else hint(); render(); return; }
    SND.play('swap'); const na = a.at, nb = b.at; a.at = nb; b.at = na; S.g.board[nb] = a.id; S.g.board[na] = b.id; S.swapSel = null; if (man) setupPanel(); else hint(); render();
  }
  function beginBattle() {
    const L = {}; for (const p of S.g.pieces) if (p.side === 0) L[p.at] = p.kind;
    const errs = J.setupProblems(0, L); if (errs.length) { toast(errs[0]); return; }
    S.brain = S.online ? null : J.newBrain(S.g, 1); S.phase = 'play';
    if (S.brain && S.mode !== 'free' && STAGE_INTEL[S.stage]) J.giveIntel(S.brain, S.g, STAGE_INTEL[S.stage]); S.swapSel = null; S.trayK = null;
    const pm = $('#pmode'); if (pm) { pm.remove(); S.lastHud = 0; zoom(S.sc, true); }
    $('#ctl').innerHTML = `<button id="rul">規則</button><button id="fal">陣亡</button><button id="quit">認輸</button>`;
    $('#rul').onclick = showRules; $('#fal').onclick = showFallen;
    $('#quit').onclick = askQuit;
    SND.play('start');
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
      if (!p.alive || p.at < 0) continue;
      const [x, y, s] = nodePos(p.at);
      const show = p.side === 0 || p.known;
      const { html, W, H } = blockHTML(p.kind, p.side, isDesk() ? s * DESK_PS : s, !show);
      const sel = (S.sel === p.at || S.swapSel === p.at);
      // 自己被踩過一次的地雷：標「再踩就爆」
      const mark = p.kind === '地雷' && p.hits && (p.side === 0 || show) ? `<div class="mhit" style="font-size:${11 * s}px">再踩就爆</div>` : '';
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
    for (const n of placeSpots()) {
      const [x, y, s] = nodePos(n);
      marks += `<div class="tg mv pl" data-n="${n}" style="left:${x - 28 * s}px;top:${y - 18 * s}px;width:${56 * s}px;height:${36 * s}px;z-index:2000"></div>`;
    }
    for (const m of S.moves) {
      const [x, y, s] = nodePos(m.to);
      if (m.attack) marks += `<div class="tg atk" data-n="${m.to}" style="left:${x - 36 * s}px;top:${y - 62 * s}px;width:${72 * s}px;height:${74 * s}px;z-index:2000"><span>進攻</span></div>`;
      else marks += `<div class="tg mv" data-n="${m.to}" style="left:${x - 28 * s}px;top:${y - 18 * s}px;width:${56 * s}px;height:${36 * s}px;z-index:2000"></div>`;
    }
    layer.innerHTML = marks + items.map((i) => i.html).join('');
    const alive = (side) => g.pieces.filter((p) => p.side === side && p.alive).length;
    const ac = $('#aicnt'); if (ac && !S.clashing) ac.innerHTML = `剩 ${alive(1)} 子`;
    const me = $('#mest'); if (me && S.phase === 'play' && !S.clashing) me.textContent = `剩 ${alive(0)} 子・吃掉 ${S.stats.kill} 個`;
    const tn = $('#turn'); if (tn && S.phase === 'play') { tn.textContent = g.over ? '結束' : g.turn === 0 ? '輪到你' : S.online ? '對手想…' : '電腦想…'; tn.className = 'turn' + (g.turn === 0 && !g.over ? ' my' : ''); }
    const ai = $('#aist'); if (ai && S.phase === 'play') ai.textContent = g.turn === 1 ? '思考中…' : '等你走';
    if ($('#ov2.on')) fallenBody();
    // 交鋒動畫播放中不更新側欄（不然結果會先被看到）
    const sd = $('#side'); if (sd && isDesk() && !S.clashing) sd.innerHTML = `<div class="sdh">陣亡名單</div>${fallenLists()}`;
    const gl = $('#glog'); if (gl && isDesk() && !S.clashing) gl.innerHTML = battleLog();
  }

  // ---------- 認輸要再確認一次（很容易誤按） ----------
  function closeQuit() { const o = $('#ov3'); if (o) { o.classList.remove('on', 'dim'); o.innerHTML = ''; } }
  function askQuit() {
    if (!S.g || S.g.over || S.phase !== 'play') return;
    let o = $('#ov3'); if (!o) { o = document.createElement('div'); o.id = 'ov3'; o.className = 'ov ov3'; $('#app').appendChild(o); }
    const what = S.online ? '對手會直接獲勝。' : S.mode === 'free' ? '這局會記一場輸。' : `這局會記一場輸，第 ${S.stage} 關要重新挑戰。`;
    o.innerHTML = `<div class="rules qbox" role="dialog" aria-label="確定要認輸嗎"><div class="rh">確定要認輸嗎？</div>
      <div class="rbody"><p>${what}</p></div>
      <div class="rbtn"><button id="qyes" class="warn">確定認輸</button><button class="go" id="qno">繼續下</button></div></div>`;
    o.classList.add('on', 'dim');
    o.onclick = (e) => { if (e.target === o) closeQuit(); };
    $('#qno').onclick = closeQuit;
    $('#qyes').onclick = () => {
      closeQuit();
      if (!S.g || S.g.over) return;
      if (S.busy) { toast('等這一步走完再認輸'); return; }
      S.g.over = { winner: 1, why: 'quit' }; if (S.online) netPresence({ q: 1 }); endGame();
    };
  }

  // ---------- 陣亡名單 ----------
  // 用另一層（在交鋒動畫底下），電腦走棋時開著也會自動更新
  function showFallen() {
    let o = $('#ov2'); if (!o) { o = document.createElement('div'); o.id = 'ov2'; o.className = 'ov ov2'; $('#app').appendChild(o); }
    o.classList.add('on', 'dim'); fallenBody();
    o.onclick = (e) => { if (e.target === o || e.target.id === 'fclose') { o.classList.remove('on', 'dim'); o.innerHTML = ''; } };
  }
  // 電腦版左側：最近的交鋒（只寫看得到的資訊）
  function battleLog() {
    const g = S.g; if (!g) return '';
    const nm = (id) => { const p = g.pieces[id]; if (p.side === 0) return '你的' + (p.kind === '司令' ? '總司令' : p.kind); return p.known ? '敵方' + (p.kind === '司令' ? '總司令' : p.kind) : '敵方棋子'; };
    const rows = g.log.filter((e) => e.attack).slice(-14).reverse().map((e) => {
      const A = nm(e.attacker), D = nm(e.defender), mine = e.side === 0;
      let t, c = '';
      if (e.result === 'flag') { t = `${A} 拿下軍旗`; c = mine ? 'w' : 'l'; }
      else if (e.mineHit && e.result === 'both') { t = `${A} 第二次踩到地雷，一起炸掉`; }
      else if (e.mineHit) { t = `${A} 踩到地雷陣亡`; c = mine ? 'l' : 'w'; }
      else if (e.result === 'a') { t = `${A} 吃掉 ${D}`; c = mine ? 'w' : 'l'; }
      else if (e.result === 'd') { t = `${A} 撞上 ${D}，陣亡`; c = mine ? 'l' : 'w'; }
      else t = `${A} 和 ${D} 同歸於盡`;
      return `<li class="${c}"><span>第 ${e.ply + 1} 步</span>${t}</li>`;
    });
    return `<div class="sdh">最近的交鋒</div>${rows.length ? `<ol>${rows.join('')}</ol>` : '<p class="fn">還沒有交手</p>'}`;
  }
  function fallenLists() {
    if (!S.g) return '';
    const dead = (side) => S.g.pieces.filter((p) => p.side === side && !p.alive);
    const tiles = (list, side) => {
      const c = {}; for (const p of list) c[p.kind] = (c[p.kind] || 0) + 1;
      return J.KINDS.filter((k) => c[k]).map((k) => `<div class="ft">${blockHTML(k, side, .82).html}${c[k] > 1 ? `<i>×${c[k]}</i>` : ''}</div>`).join('');
    };
    const mine = dead(0), theirs = dead(1), seen = theirs.filter((p) => p.known), unseen = theirs.length - seen.length;
    const opp = S.online ? '對手' : '電腦';
    return `<h4>我方陣亡・${mine.length} 顆</h4>
      <div class="fg">${mine.length ? tiles(mine, 0) : '<p class="fn">還沒有損失</p>'}</div>
      <h4>${opp}陣亡・${theirs.length} 顆</h4>
      <div class="fg">${tiles(seen, 1)}${unseen ? `<div class="ft">${blockHTML('排長', 1, .82, true).html}<i>×${unseen}</i></div>` : ''}${theirs.length ? '' : '<p class="fn">還沒有吃到</p>'}</div>
      ${unseen ? `<p class="fn">${S.g.reveal ? '同歸於盡時不一定看得到對方是什麼棋，' : '裁判模式不公開被吃掉的是什麼棋，'}蓋著的有 ${unseen} 顆。</p>` : ''}`;
  }
  function fallenBody() {
    const o = $('#ov2'); if (!o || !S.g) return;
    o.innerHTML = `<div class="rules fal"><div class="rh">陣亡名單</div><div class="rbody">${fallenLists()}</div><button class="go" id="fclose">知道了</button></div>`;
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
      if (!mv.length) { SND.play('bad'); toast(p.kind === '地雷' || p.kind === '軍旗' ? p.kind + '不能移動' : J.HQ.has(n) ? '大本營裡的棋子不能再動' : '這顆現在沒地方走'); S.sel = null; S.moves = []; render(); return; }
      S.sel = n; S.moves = mv; SND.play('pick'); render(); return;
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
    const m = J.chooseMove(S.g, S.brain, opp()[3]);
    await doMove(m);
    S.busy = false;
    if (S.g.over) return endGame();
    render(); turnBanner();
  }
  // 大字模式：輪到你時畫面中間跳出「輪到你了」
  function turnBanner() {
    if (!BIG || !S.g || S.g.over || S.g.turn !== 0 || S.phase !== 'play') return;
    let b = $('#tban'); if (!b) { b = document.createElement('div'); b.id = 'tban'; b.className = 'tban'; $('#app').appendChild(b); }
    b.textContent = '輪到你了'; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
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
    if (!m.attack) { SND.play('move'); render(); await wait(80); return; }
    // 先把攻擊的棋子滑到對方旁邊
    S.clashing = true; render();
    try { await clashAnim(ev, a, d, before); } finally { S.clashing = false; }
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
    await step(520); C.classList.add('vson'); if (!skip) SND.play('vs');
    await step(520);
    if (showEn) {
      C.querySelector('.fR .f0').innerHTML = fig(en.kind, 1, 'fight', W);
      C.querySelector('.who').innerHTML = `<span>敵人是…${enName(en.kind)}！</span>`; C.classList.add('reveal');
      await step(650);
    }
    C.classList.add('go');
    await step(260);
    SND.play(bombIn || mineHit ? 'boom' : dig ? 'dig' : (en.kind === '軍旗' || my.kind === '軍旗') ? 'flagc' : 'hit');
    if (bombIn) { C.classList.add('boomon'); C.querySelector('.word').textContent = '轟！'; }
    else if (dig) { C.classList.add('cloudon'); C.querySelector('.word').textContent = '挖！挖！'; }
    else if (mineHit) { C.classList.add('boomon'); C.querySelector('.word').textContent = tie ? '地雷爆了！' : '踩到地雷！'; }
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
    if (res !== 'flag') setTimeout(() => SND.play(tie ? 'tie' : myWin ? 'win' : 'lose'), skip ? 0 : 120);
    const myN = enName(my.kind);
    let msg, sub = '';
    if (res === 'flag') msg = a.side === 0 ? '奪下敵方軍旗！' : '你的軍旗被拿走了…';
    else if (bombIn) { msg = '炸彈轟！兩個都沒了'; sub = a.side === 0 && a.kind === '炸彈' ? `換掉了對方的${showEn ? enName(en.kind) : '一顆棋子'}` : `你的${myN}被炸掉了`; }
    else if (dig) msg = a.side === 0 ? '工兵拆掉地雷了！' : '你的地雷被工兵拆掉了';
    else if (mineHit && tie) { msg = '地雷爆炸，同歸於盡'; sub = a.side === 0 ? `你的${myN}把地雷踩爆了（第二次被踩）` : '你的地雷擋了第二次，爆掉了'; }
    else if (mineHit) { msg = a.side === 0 ? `你的${myN}踩到地雷了` : `敵人踩到你的地雷！`; sub = '地雷還在，再被踩一次就會爆'; }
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
    // 一局只結束一次（連線時結束會更新自己的狀態，對方/自己的回音不能再觸發一次）
    if (!S.g || S.g.ended) return; S.g.ended = true; closeQuit();
    render();
    const g = S.g, w = g.over.winner;
    const why = { flag: w === 0 ? '你奪下了敵方軍旗' : '你的軍旗被奪走了', nomove: w === 0 ? '對方已經沒有棋子可以走' : '你已經沒有棋子可以走', quiet: '雙方 80 步都沒有交手', long: '下太久了', stuck: '雙方都不能動', quit: '你認輸了', oquit: '對手認輸了', gone: '對手離開了' }[g.over.why];
    const title = w === 0 ? '勝利！' : w === 1 ? '輸了…' : '和局';
    if (S.online) { netPresence({ done: 1 }); }
    const rec = recGame();
    let recLine = '';
    const canNext = !S.online && S.mode !== 'free' && w === 0 && S.stage < NST;
    const backLab = S.online ? '回首頁' : S.mode === 'free' ? '換對手' : '選關卡';
    if (rec) { const lab = S.online ? '連線對戰' : S.mode === 'free' ? `自由對弈・${freeOf(S.free)[1]}` : `第 ${S.stage} 關`, x = rec.r[rec.mode];
      if (rec.unlocked) recLine += `<div class="unl">解鎖第 ${rec.unlocked} 關：${stName(rec.unlocked)}</div>`;
      if (rec.cleared) recLine += `<div class="unl">全部 ${NST} 關破關！你就是總司令</div>`;
      recLine += `<div class="er">${lab}戰績 <b>${recTxt(x)}</b>${w === 0 && rec.r.streak >= 2 ? `<span class="stk">${rec.r.streak} 連勝${rec.r.streak === rec.r.best && rec.r.streak >= 3 ? '・新紀錄' : ''}</span>` : ''}</div>`; }
    // 結束後把電腦的棋子全部翻開
    for (const p of g.pieces) if (p.side === 1) p.known = true;
    render();
    SND.play(w === 0 ? 'victory' : w === 1 ? 'defeat' : 'draw');
    if (rec && (rec.unlocked || rec.cleared)) setTimeout(() => SND.play('unlock'), 1100 * FAST());
    setTimeout(() => {
      const ov = $('#ov');
      ov.innerHTML = `<div class="end ${w === 0 ? 'win' : w === 1 ? 'lose' : ''}"><div class="et">${title}</div><div class="ew">${why}</div>
        <div class="es"><div><b>${S.stats.kill}</b>吃掉敵人</div><div><b>${S.stats.lost}</b>自己損失</div><div><b>${g.ply}</b>總步數</div></div>${recLine}
        <div class="eb"><button id="again" class="go">${S.online ? '再來一局' : canNext ? '下一關' : w === 0 || S.mode === 'free' ? '再來一局' : '再挑戰'}</button><button id="look">看棋盤</button><button id="home">${backLab}</button></div></div>`;
      ov.classList.add('on', 'dim');
      $('#again').onclick = () => { if (S.online) { askRematch(); return; } ov.classList.remove('on', 'dim'); if (canNext) S.stage++; setupGame(); };
      if (S.online) rematchUi();
      $('#home').onclick = () => { ov.classList.remove('on', 'dim'); if (S.online) { netLeave(); startScreen(); } else stageScreen(); };
      $('#look').onclick = () => { ov.classList.remove('on', 'dim'); ov.innerHTML = '';
        $('#ctl').innerHTML = `<button class="go" id="again2">${S.online ? '再來一局' : canNext ? '下一關' : '再來一局'}</button><button id="home2">${backLab}</button>`; $('#ctl').insertAdjacentHTML('beforeend', '<button id="fal2">陣亡</button>'); $('#fal2').onclick = showFallen; $('#again2').onclick = () => { if (S.online) { askRematch(); return; } if (canNext) S.stage++; setupGame(); }; if (S.online) rematchUi(); $('#home2').onclick = () => { if (S.online) { netLeave(); startScreen(); } else stageScreen(); }; toast(S.online ? '對手的棋子都翻開了' : '電腦的棋子都翻開了', 2500); };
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
  const NICK_ASKED = () => { try { return localStorage.getItem('jq-nick-asked') === '1'; } catch (e) { return false; } };
  // 問名字（跟電腦下第一次會問，連線的暱稱也是同一個）
  function askName(after) {
    let o = $('#ov3'); if (!o) { o = document.createElement('div'); o.id = 'ov3'; o.className = 'ov ov3'; $('#app').appendChild(o); }
    o.innerHTML = `<div class="rules qbox" role="dialog" aria-label="怎麼稱呼你"><div class="rh">怎麼稱呼你？</div>
      <div class="rbody"><input id="nm1" class="inp" maxlength="10" placeholder="例如：小明" value="${esc(NICK)}"><p class="fn">會顯示在棋盤上；跟朋友連線時，對方也會看到這個名字。</p></div>
      <div class="rbtn"><button id="nmskip">先不要</button><button class="go" id="nmok">好了</button></div></div>`;
    o.classList.add('on', 'dim');
    const close = (save) => {
      if (save) { const v = $('#nm1').value.trim().slice(0, 10); if (v) { NICK = v; try { localStorage.setItem('jq-nick', NICK); } catch (e) {} } }
      try { localStorage.setItem('jq-nick-asked', '1'); } catch (e) {}
      o.classList.remove('on', 'dim'); o.innerHTML = ''; if (after) after();
    };
    $('#nmok').onclick = () => close(true); $('#nmskip').onclick = () => close(false);
    $('#nm1').onkeydown = (e) => { if (e.key === 'Enter') close(true); };
    setTimeout(() => { try { $('#nm1').focus(); } catch (e) {} }, 50);
  }
  async function getRoom() { try { const c = window.claude; if (!c || !c.use) return null; return await c.use('room'); } catch (e) { return null; } }
  function lobby(msg) {
    S.phase = 'lobby';
    $('#app').innerHTML = `
    <div class="start">
      <div class="grid"></div>
${sndBtn()}<div class="toast" id="toast"></div>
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
    $('#back').onclick = startScreen; bindSnd();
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
    S.online = { room, r, code, role, nick: NICK, oppPeer: null, oppNick: '', rv: S.reveal, rl: S.rail, fH: Math.random() < 0.5 ? 0 : 1, myL: null, oppL: null, myM: '', oppApplied: 0, oppM: '', pumping: false, started: false, round: 0, wantAg: 0, oppAg: 0, oppGone: false };
    const base = { v: 1, role, nick: NICK, g: 0, ag: 0, L: '', M: '', q: 0, done: 0 };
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
    o.lastCh = ch;
    const others = ch.peers.filter((p) => !p.sameTab && p.presence && p.presence.v === 1 && (p.presence.role === 'host' || p.presence.role === 'guest') && p.presence.role !== o.role);
    let opp = o.oppPeer ? others.find((p) => p.peer === o.oppPeer) : others[0];
    if (!opp && o.oppPeer && ch.left.some((p) => p.peer === o.oppPeer)) {
      if (S.phase === 'play' && !S.g.over) { toast('對手離線了…', 3000); }
      else if (S.g && S.g.over) { o.oppGone = true; rematchUi(); }
      return;
    }
    if (!opp) return;
    const pr = opp.presence;
    if (!o.oppPeer) {
      o.oppPeer = opp.peer; o.oppNick = String(pr.nick || '朋友').slice(0, 10);
      if (o.role === 'guest') { o.rv = pr.rv !== 0; o.rl = pr.rl === 'three' ? 'three' : 'std'; o.fH = pr.fH === 1 ? 1 : 0; }
      o.fH0 = o.fH;
      S.reveal = o.rv; S.rail = o.rl;
      toast(`${o.oppNick} 來了！開始佈陣`, 2200);
      setupGame();
    }
    o.oppGone = false;
    if ((pr.ag | 0) > o.oppAg) { o.oppAg = pr.ag | 0; if (o.oppAg === o.round + 1) { if (o.wantAg === o.round + 1) return startRound(o.round + 1); toast(`${o.oppNick} 想再來一局！`, 2500); rematchUi(); } }
    if ((pr.g | 0) !== o.round) return; // 對方還停在上一局的資料，先不處理
    if (pr.L && !o.oppL) { const L = decL(String(pr.L)); if (okLayout(L)) { o.oppL = L; const a = $('#aist'); if (a && S.phase === 'setup') a.textContent = '對手排好了'; maybeStart(); } }
    if (pr.q && S.phase === 'play' && !S.g.over) { S.g.over = { winner: 0, why: 'oquit' }; if (!S.busy) endGame(); return; } // 動畫中：等這步播完再結束
    if (typeof pr.M === 'string') { o.oppM = pr.M; netPump(); }
  }
  // ---------- 連線：同一個房間再來一局 ----------
  function askRematch() {
    const o = S.online; if (!o || o.oppGone) return;
    o.wantAg = o.round + 1; netPresence({ ag: o.wantAg });
    if (o.oppAg === o.wantAg) return startRound(o.wantAg);
    rematchUi(); toast(`等 ${o.oppNick} 也按「再來一局」…`, 2500);
  }
  function rematchUi() {
    const o = S.online; if (!o) return;
    const lab = o.oppGone ? '對手離開了' : o.wantAg === o.round + 1 ? '等對手…' : o.oppAg === o.round + 1 ? '再來一局！' : '再來一局';
    for (const id of ['again', 'again2']) { const b = $('#' + id); if (!b) continue; b.textContent = lab; b.disabled = o.oppGone || o.wantAg === o.round + 1; b.classList.toggle('pulse', !b.disabled && o.oppAg === o.round + 1); }
  }
  function startRound(n) {
    const o = S.online; if (!o) return;
    Object.assign(o, { round: n, myL: null, oppL: null, myM: '', oppM: '', oppApplied: 0, pumping: false, started: false, fH: (o.fH0 ^ (n & 1)) });
    netPresence({ g: n, L: '', M: '', q: 0, done: 0 });
    closeQuit(); const ov = $('#ov'); if (ov) { ov.classList.remove('on', 'dim'); ov.innerHTML = ''; }
    if (o.lastCh) setTimeout(() => { if (S.online === o) onPeers(o.lastCh); }, 0); // 對手可能已經排好了
    toast(`第 ${n + 1} 局，重新佈陣（${(o.fH === 0) === (o.role === 'host') ? '這局你先走' : '這局對手先走'}）`, 2600);
    setupGame();
  }
  function netReady() {
    const o = S.online; const L = {}; for (const p of S.g.pieces) if (p.side === 0) L[p.at] = p.kind;
    const errs = J.setupProblems(0, L); if (errs.length) { toast(errs[0]); return; }
    o.myL = L; netPresence({ L: encL(L) });
    S.trayK = null; const pm = $('#pmode'); if (pm) { pm.remove(); S.lastHud = 0; zoom(S.sc, true); }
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
        o.oppApplied++; S.busy = true; S.sel = null; S.moves = []; setTimeout(turnBanner, 0);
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
      <h4>特殊棋子</h4><p><b>炸彈</b>：碰到任何棋子都一起消失，也可以炸掉地雷、拿下軍旗。<br><b>地雷</b>：不能動。第一次被踩到，踩的棋子陣亡、地雷留著；第二次再被踩到，地雷就爆炸，跟踩的棋子同歸於盡。工兵可以直接把地雷挖掉。<br><b>軍旗</b>：不能動，被任何棋子碰到就輸了。<br><b>總司令</b>陣亡時，軍旗位置要亮給對方看。</p>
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

  // ---------- 大螢幕等比放大（iPad、電腦）：手機版不變 ----------
  function fitApp() {
    const app = $('#app'); if (!app) return;
    const desk = !!$('#vp') && innerWidth >= 960 && innerWidth / innerHeight >= 1.2 && innerHeight >= 560;
    const was = isDesk();
    document.documentElement.classList.toggle('desk', desk);
    if (desk) {
      document.documentElement.style.setProperty('--k', 1);
      app.style.transform = ''; app.style.height = ''; app.style.width = '';
      if (!was && S.g) { zoom(fitW(), true); render(); scrollMe(); }
      return;
    }
    if (was && S.g && $('#vp')) { setTimeout(() => { zoom(fitW(), true); scrollMe(); render(); }, 0); }
    let k = Math.min(innerWidth / 440, innerHeight / 740);
    if (!(k >= 1.1)) k = 1; k = Math.min(k, 2.2);
    document.documentElement.style.setProperty('--k', k);
    if (k === 1) { app.style.transform = ''; app.style.height = ''; app.style.width = ''; return; }
    app.style.width = '440px'; app.style.height = (innerHeight / k) + 'px';
    app.style.transformOrigin = 'top center'; app.style.transform = `scale(${k})`;
  }
  fitApp(); addEventListener('resize', fitApp);
  new MutationObserver(fitApp).observe($('#app'), { childList: true }); // 換畫面時重新判斷

  // 測試用
  window.__jq = { S, J, render, recCode, recDecode, askRematch, setupPanel, fillRest, showFallen, stageScreen, startScreen, humanMove: (m) => humanMove(m), setupGame, beginBattle, lobby, endGame, showRecord, SND };
  try { if (window.JQ_SITE && new URLSearchParams(location.search).get('r')) lobby(); else startScreen(); } catch (e) { startScreen(); }
})();
