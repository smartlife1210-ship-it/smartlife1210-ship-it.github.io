// 數競通：為每個比賽產生獨立頁面＋sitemap（給 Google 搜尋用）
// 用法：node build_pages.js <首頁 index.html> <輸出資料夾>
//   例（在網站倉庫根目錄）：node _tools/build_pages.js math/index.html math
// 資料、樣式都從首頁 index.html 讀，所以只要先更新首頁的資料區，再跑這支即可。
const fs = require('fs'), path = require('path');
const SRC = process.argv[2] || 'math/index.html';
const OUT = process.argv[3] || 'math';
const SITE = 'https://smartlife1210-ship-it.github.io/math/';
const app = fs.readFileSync(SRC, 'utf8');
{ const i = app.indexOf('const ASOF'), j = app.indexOf('const MISSING'), k = app.indexOf('];', j) + 2;
  if (i < 0 || j < 0) throw new Error('找不到資料區（const ASOF／const MISSING）');
  eval(app.slice(i, k).replace(/^const /gm, 'var ')); } // ASOF, COMPS, MISSING
const CSS = app.match(/<style>([\s\S]*?)<\/style>/)[1];
const BADGE = app.match(/<a class="by"[\s\S]*?<\/a>/)[0];
const FONTS = app.match(/<link rel="preconnect"[\s\S]*?rel="stylesheet">/)[0];

const T = {reg_open:'開放報名',reg_close:'報名截止',verify:'核對資料',site:'公布考場',ticket:'准考證',exam:'考試',result:'放榜',award:'頒獎／寄送',final:'決賽',train:'培訓',other:'公告'};
const DIFF = ['','入門','基礎','中等','進階','選拔級'];
const ST = {verified:['本屆簡章已查證','ok'],partial:['部分查證','or'],reference:['依上屆推估','est']};
const GR = ['幼兒園','小一','小二','小三','小四','小五','小六','國一','國二','國三','高一','高二','高三'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dt = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1]-1, p[2] || 15); };
const today = dt(ASOF);
const isEst = e => e.est || e.d.length === 7;
const isPast = e => { const end = dt(e.end || e.d); if (isEst(e)) return new Date(end.getFullYear(), end.getMonth()+1, 0) < today; return end < today; };
const key = e => dt(e.d).getTime();
const fmtDY = e => { const p = e.d.split('-').map(Number); return isEst(e) ? (p[0]+' 年 '+p[1]+' 月') : (p[0]+'/'+p[1]+'/'+p[2]+(e.end ? ' – '+e.end.split('-').slice(1).map(Number).join('/') : '')); };
const origin = c => c.scope === '國際' ? '國際組織命題' : '台灣自辦';
const mail = ['smartlife1210','gmail.com'].join('@');
const short = c => c.name.replace(/（.*?）/g, '').trim();

function related(c) {
  const lo = c.gmin ?? 1, hi = c.gmax ?? 12;
  return COMPS.filter(x => x.id !== c.id && (x.gmin ?? 1) <= hi && (x.gmax ?? 12) >= lo)
    .map(x => ({x, n: (x.events.filter(e => !isPast(e)).sort((a,b)=>key(a)-key(b))[0])}))
    .filter(o => o.n).sort((a,b) => key(a.n)-key(b.n)).slice(0, 4);
}

function page(c) {
  const st = ST[c.status], evs = c.events.slice().sort((a,b)=>key(a)-key(b));
  const nx = evs.filter(e => !isPast(e))[0];
  const ex = evs.find(e => e.t === 'exam') || evs.find(e => e.t === 'final');
  const rc = evs.filter(e => e.t === 'reg_close').pop();
  const rs = evs.filter(e => e.t === 'result')[0];
  const sn = short(c);
  const title = `${sn} ${c.season} 報名時間、考試日期、放榜｜數競通`;
  const bits = [`${c.gradeText}`, `報名費 ${c.fee}`];
  if (rc) bits.push(`報名截止 ${fmtDY(rc)}`);
  if (ex) bits.push(`考試 ${fmtDY(ex)}`);
  if (rs) bits.push(`放榜 ${fmtDY(rs)}`);
  const desc = `${sn}（${c.org}）：${bits.join('，')}。完整時程、比賽關卡與官方簡章連結一頁看完。`;
  const url = SITE + c.id + '/';
  let nextBox = '';
  if (nx) {
    const d = Math.round((dt(nx.d) - today) / 864e5);
    nextBox = `<div class="nextbox"><small>下一步</small><b>${T[nx.t]}</b> ${fmtDY(nx)}${isEst(nx) ? '<span class="tag est">預估</span>' : (d >= 0 ? `<span class="tag or" data-cd="${nx.d}">${d === 0 ? '今天' : '還有 ' + d + ' 天'}</span>` : '')}${nx.note ? `<div class="nt">${esc(nx.note)}</div>` : ''}</div>`;
  } else nextBox = `<div class="nextbox done"><small>狀態</small><b>本屆已結束</b>，下一屆資訊公布後會更新。</div>`;
  const rel = related(c);
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(sn + ' ' + c.season + ' 完整時程｜數競通')}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
${FONTS}
<style>${CSS}
.pg{max-width:780px}
.crumb{font-size:13px;margin-bottom:14px}.crumb a{text-decoration:none}
.top1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px}
.top1 .logo{font-size:20px;font-weight:900;color:var(--text);text-decoration:none;letter-spacing:1px}
h1{font-size:26px;line-height:1.35;margin:0 0 8px;font-weight:900}
.sum{font-size:14.5px;line-height:1.8;color:#c9ccd1;margin:10px 0 0}
.nextbox{background:var(--orbg);border:1px solid #5a3a1e;border-radius:14px;padding:12px 16px;margin:16px 0 4px;font-size:15px;line-height:1.6}
.nextbox small{display:block;font-size:11.5px;color:#ffb27a;margin-bottom:2px}
.nextbox b{font-size:17px;margin-right:6px}.nextbox .tag{margin-left:8px;vertical-align:2px}
.nextbox .nt{font-size:13px;color:var(--mut);margin-top:4px}
.nextbox.done{background:var(--card);border-color:var(--line)}.nextbox.done small{color:var(--mut)}
.cta{display:block;text-align:center;background:var(--or);color:#1a1008;font-weight:700;font-size:15px;border-radius:14px;padding:14px;margin:22px 0 10px;text-decoration:none}
.cta:hover{background:var(--or2)}
.rel a{display:flex;justify-content:space-between;gap:10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:11px 14px;margin-bottom:8px;text-decoration:none;color:var(--text);font-size:14px}
.rel a span{font-size:12.5px;color:var(--mut);white-space:nowrap}
.rel a:hover{border-color:var(--or)}
.notice{margin-top:18px}
@media (max-width:600px){h1{font-size:22px}.facts{grid-template-columns:1fr 1fr}}
</style>
</head>
<body>
<main class="wrap pg">
<nav class="crumb"><a href="../">← 數競通｜全部數學比賽</a></nav>
<div class="top1"><a class="logo" href="../">數競通</a>${BADGE}</div>
<h1>${esc(c.name)} ${esc(c.season)} 完整時程</h1>
<div class="org">${esc(c.org)}　<span class="tag ${st[1]}">${st[0]}${c.statusNote ? '：' + esc(c.statusNote) : ''}</span></div>
<p class="sum">${esc(desc.replace('完整時程、比賽關卡與官方簡章連結一頁看完。', ''))}</p>
${nextBox}
<div class="facts">
 <div class="fact"><small>適合年級</small><div>${esc(c.gradeText)}</div></div>
 <div class="fact"><small>跨年級</small><div>${esc(c.cross || '以簡章為準')}</div></div>
 <div class="fact"><small>報名費</small><div>${esc(c.fee)}${c.feeNote ? '<br><span style="font-size:12px;color:var(--mut)">' + esc(c.feeNote) + '</span>' : ''}</div></div>
 <div class="fact"><small>形式</small><div>${esc(c.format)} · ${origin(c)}</div></div>
 <div class="fact"><small>比賽地點</small><div>${c.abroad ? '初賽在台灣，決賽在 ' + esc(c.abroad) : '全程在台灣'}</div></div>
 <div class="fact"><small>考試語言</small><div>${esc(c.lang)}</div></div>
 <div class="fact w"><small>難度（參考）</small><div><span class="dots">${'●'.repeat(c.diff)}<i>${'●'.repeat(5 - c.diff)}</i></span> ${DIFF[c.diff]}</div></div>
 ${c.elig ? `<div class="fact w"><small>報名資格與條件</small><div>${esc(c.elig)}</div></div>` : ''}
</div>
<h2 class="h4">比賽關卡</h2><div>${c.stages.map((s,i)=>`<div class="stg"><div class="no"><b>${i+1}</b><s></s></div><div class="c"><b>${esc(s.n)}</b><div>${esc(s.w)} · ${esc(s.p)}</div></div></div>`).join('')}</div>
<h2 class="h4">完整時程（報名、考場、准考證、考試、放榜、頒獎）</h2><div class="tl">${evs.map(e=>`<div class="tli ${isPast(e)?'past':''} ${e===nx?'next':''}"><div class="top"><b>${T[e.t]}</b><span>${fmtDY(e)}</span>${isEst(e)?'<span class="tag est">預估</span>':''}${isPast(e)?'<span class="tag">已過</span>':''}${e===nx?'<span class="tag or">下一步</span>':''}</div>${e.note?`<div class="nt">${esc(e.note)}</div>`:''}</div>`).join('')}</div>
<h2 class="h4">官方簡章與網站</h2><div class="links">${c.links.map(l=>`<a href="${encodeURI(decodeURI(l.u))}" target="_blank" rel="noopener">${esc(l.t)}<span>↗</span></a>`).join('')}</div>
<div class="notice"><b>資料最後更新：${ASOF.replace(/-/g,'/')}</b><br>本網站盡力整理各主辦單位公開資訊，詳細競賽辦法仍以主辦單位公布為主。如有錯誤或疏漏，歡迎<a href="mailto:${mail}?subject=${encodeURIComponent('數競通回報：' + sn)}">來信回報</a>（恕不個別回覆）。</div>
<a class="cta" href="../">看全部 ${COMPS.length} 個數學比賽，依年級、日期篩選 →</a>
${rel.length ? `<h2 class="h4">同年級接下來的比賽</h2><div class="rel">${rel.map(({x,n})=>`<a href="../${x.id}/">${esc(short(x))}<span>${T[n.t]} ${fmtDY(n)}</span></a>`).join('')}</div>` : ''}
<footer>數競通｜台灣國小到高中數學競賽一覽。資料整理自各主辦單位官方簡章與公告。</footer>
</main>
<script>(function(){var t=new Date();t.setHours(0,0,0,0);document.querySelectorAll('[data-cd]').forEach(function(el){var p=el.dataset.cd.split('-').map(Number),n=Math.round((new Date(p[0],p[1]-1,p[2])-t)/864e5);if(n<0)el.remove();else el.textContent=n===0?'今天':'還有 '+n+' 天'})})();
if(/github\\.io$/.test(location.hostname)){var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter='https://shujingtong.goatcounter.com/count';document.body.appendChild(s)}</script>
</body>
</html>
`;
}

for (const c of COMPS) {
  const d = path.join(OUT, c.id);
  fs.mkdirSync(d, {recursive: true});
  fs.writeFileSync(path.join(d, 'index.html'), page(c));
}
// sitemap
const urls = [SITE, ...COMPS.map(c => SITE + c.id + '/')];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc><lastmod>${ASOF}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('built', COMPS.length, 'pages →', OUT);
