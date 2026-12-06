(() => {
  const me = Math.random().toString(36).slice(2, 10);
  const ROOM = { join: async (name) => {
    const bc = new BroadcastChannel('fake:' + name); const st = {}; let mine = {}; const hs = []; let prev = new Set();
    const snap = () => Object.keys(st).map((k) => ({ peer: k, presence: st[k], sameTab: k === me, isMe: k === me }));
    const fire = () => { const ps = snap(); const now = new Set(ps.map((p) => p.peer)); const left = [...prev].filter((k) => !now.has(k)).map((peer) => ({ peer })); prev = now; hs.forEach((h) => { try { h({ peers: ps, joined: [], left, updated: [] }); } catch (e) { console.error(e); } }); };
    bc.onmessage = (e) => { const d = e.data; if (d.t === 'p') { st[d.peer] = d.p; fire(); } else if (d.t === 'hi') { if (Object.keys(mine).length) bc.postMessage({ t: 'p', peer: me, p: mine }); } else if (d.t === 'bye') { delete st[d.peer]; fire(); } };
    bc.postMessage({ t: 'hi' });
    return { name,
      presence: async (p) => { mine = { ...mine, ...p }; for (const k in p) if (p[k] === null) delete mine[k]; st[me] = mine; bc.postMessage({ t: 'p', peer: me, p: mine }); fire(); },
      onPeers: (h) => { hs.push(h); setTimeout(fire, 0); return () => { const i = hs.indexOf(h); if (i >= 0) hs.splice(i, 1); }; },
      peers: snap, connected: () => true, leave: async () => { bc.postMessage({ t: 'bye', peer: me }); bc.close(); } };
  } };
  window.claude = { use: async (n) => (n === 'room' ? ROOM : null) };
})();
