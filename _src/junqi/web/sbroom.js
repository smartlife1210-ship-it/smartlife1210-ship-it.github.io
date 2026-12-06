// 工作室網站版：用 Supabase 即時頻道當連線房間（介面和 Claude 房間一樣）
(() => {
  const URL = 'https://ibjhodnnitczzbyzfeop.supabase.co', KEY = 'sb_publishable_BoIBeFIJaT5dOrteEsVweg_MqWw8SRs';
  const me = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  let client = null;
  const ROOM = {
    join: async (name) => {
      if (!window.supabase) throw { code: 'no-lib' };
      client = client || window.supabase.createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      const ch = client.channel('jq:' + name, { config: { presence: { key: me } } });
      let mine = {}; const hs = []; let prev = new Set();
      const snap = () => { const st = ch.presenceState(); return Object.keys(st).map((k) => ({ peer: k, presence: st[k][st[k].length - 1] || {}, sameTab: k === me, isMe: k === me })); };
      const fire = () => { const ps = snap(); const now = new Set(ps.map((p) => p.peer)); const left = [...prev].filter((k) => !now.has(k)).map((peer) => ({ peer })); prev = now; hs.forEach((h) => { try { h({ peers: ps, joined: [], left, updated: [] }); } catch (e) { console.error(e); } }); };
      ch.on('presence', { event: 'sync' }, fire);
      let first = true;
      await new Promise((res, rej) => {
        const t = setTimeout(() => rej({ code: 'timeout' }), 12000);
        ch.subscribe((s) => {
          if (s === 'SUBSCRIBED') { if (first) { first = false; clearTimeout(t); res(); } else if (Object.keys(mine).length) ch.track(mine).catch(() => {}); }
          else if (first && (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT')) { first = false; clearTimeout(t); rej({ code: s }); }
        });
      });
      return {
        name,
        presence: async (p) => { mine = { ...mine, ...p }; for (const k in p) if (p[k] === null) delete mine[k]; await ch.track(mine); },
        onPeers: (h) => { hs.push(h); setTimeout(fire, 0); return () => { const i = hs.indexOf(h); if (i >= 0) hs.splice(i, 1); }; },
        peers: snap, connected: () => true,
        leave: async () => { try { await ch.untrack(); } catch (e) {} try { client.removeChannel(ch); } catch (e) {} },
      };
    },
  };
  window.claude = { use: async (n) => (n === 'room' ? ROOM : null) };
  window.JQ_SITE = true;
})();
