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
const TODAY_TW = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const today = dt(TODAY_TW > ASOF ? TODAY_TW : ASOF);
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
  // 搜尋標題：帶出近期（過去 10 天～未來 60 天）已確定的重要日期，讓搜「成績公布時間」「考試時間」的家長一眼看到答案
  const TL = {result:'成績公布',reg_close:'報名截止',exam:'考試',ticket:'准考證',site:'考場公布',reg_open:'開放報名',final:'決賽',award:'頒獎'};
  const md = e => { const [y,m,dd] = e.d.split('-'); return (+m) + '/' + (+dd); };
  const focus = evs.filter(e => TL[e.t] && !isEst(e) && e.d.length === 10 && (key(e) - today) / 864e5 >= -10 && (key(e) - today) / 864e5 <= 60);
  const RK = {reg_close:0, exam:1, result:2, final:3, reg_open:4, ticket:5, site:6, award:7};
  const past = focus.filter(e => (key(e) - today) / 864e5 < 0 && e.t === 'result').slice(-1);
  const seen = new Set(past.map(e => e.t));
  const up = focus.filter(e => (key(e) - today) / 864e5 >= 0).sort((a, b) => RK[a.t] - RK[b.t] || key(a) - key(b)).filter(e => !seen.has(e.t) && seen.add(e.t));
  const pick = past.concat(up).slice(0, 2).sort((a, b) => key(a) - key(b));
  const title = pick.length ? `${sn} ${c.season}：${pick.map(e => TL[e.t] + ' ' + md(e)).join('、')}｜完整時程｜數競通` : `${sn} ${c.season} 報名時間、考試日期、放榜｜數競通`;
  const lead = pick.length ? pick.map(e => TL[e.t] + ' ' + fmtDY(e) + (e.note ? '（' + e.note + '）' : '')).join('；') + '。' : '';
  const bits = [`${c.gradeText}`, `報名費 ${c.fee}`];
  if (rc) bits.push(`報名截止 ${fmtDY(rc)}`);
  if (ex) bits.push(`考試 ${fmtDY(ex)}`);
  if (rs) bits.push(`放榜 ${fmtDY(rs)}`);
  const desc = `${lead}${sn}（${c.org}）：${bits.join('，')}。完整時程與官方簡章連結一頁看完。`;
  const url = SITE + c.id + '/';
  let nextBox = '';
  if (nx) {
    const d = Math.round((dt(nx.d) - today) / 864e5);
    nextBox = `<div class="nextbox"><small>下一步</small><b>${T[nx.t]}</b> ${fmtDY(nx)}${isEst(nx) ? '<span class="tag est">預估</span>' : (d >= 0 ? `<span class="tag or" data-cd="${nx.d}">${d === 0 ? '今天' : '還有 ' + d + ' 天'}</span>` : '')}${nx.note ? `<div class="nt">${esc(nx.note)}</div>` : ''}</div>`;
  } else nextBox = `<div class="nextbox done"><small>狀態</small><b>本屆已結束</b>，下一屆資訊公布後會更新。</div>`;
  const shUrl = 'https://smartlife1210-ship-it.github.io/math/' + c.id + '/';
  const shText = c.name + (nx ? '｜' + T[nx.t] + ' ' + fmtDY(nx) + (isEst(nx) ? '（預估）' : '') : '｜完整時程');
  const shareRow = `<div class="share"><a class="sh line" href="https://line.me/R/share?text=${encodeURIComponent(shText + '\n' + shUrl)}" target="_blank" rel="noopener" data-shl="${c.id}">傳到 LINE</a><button class="sh" data-shcp="${c.id}" data-t="${esc(shText)}" data-u="${shUrl}">分享／複製連結</button></div><div class="shmsg" data-shm></div>`;
  const rel = related(c);
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title.replace(/｜完整時程｜數競通$/, '｜數競通').replace(' 報名時間、考試日期、放榜｜數競通', ' 完整時程｜數競通'))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og/${c.id}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="數競通">
<meta name="twitter:card" content="summary_large_image">
${FONTS}
<style>${CSS}
.pg{max-width:780px}
.crumb{font-size:13px;margin-bottom:14px}.crumb a{text-decoration:none}
.top1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px}
.top1 .logo{font-size:20px;font-weight:900;color:var(--text);text-decoration:none;letter-spacing:1px}
h1{font-size:26px;line-height:1.35;margin:0 0 8px;font-weight:900}
.sum{font-size:14.5px;line-height:1.8;color:#c9ccd1;margin:10px 0 0}
.nextbox{background:var(--orbg);border:1px solid #4a3b1f;border-radius:14px;padding:12px 16px;margin:16px 0 4px;font-size:15px;line-height:1.6}
.nextbox small{display:block;font-size:11.5px;color:#efcf94;margin-bottom:2px}
.nextbox b{font-size:17px;margin-right:6px}.nextbox .tag{margin-left:8px;vertical-align:2px}
.nextbox .nt{font-size:13px;color:var(--mut);margin-top:4px}
.nextbox.done{background:var(--card);border-color:var(--line)}.nextbox.done small{color:var(--mut)}
.cta{display:block;text-align:center;background:var(--or);color:#1a1008;font-weight:700;font-size:15px;border-radius:14px;padding:14px;margin:22px 0 10px;text-decoration:none}
.cta:hover{background:var(--or2)}
.rel a{display:flex;justify-content:space-between;gap:10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:11px 14px;margin-bottom:8px;text-decoration:none;color:var(--text);font-size:14px}
.rel a span{font-size:12.5px;color:var(--mut);white-space:nowrap}
.rel a:hover{border-color:var(--or)}
.notice{margin-top:18px}
.ck{font-size:12px;color:var(--mut);white-space:nowrap}
.gl{font-size:13px;color:var(--mut);margin:14px 0 0}.gl a{margin:0 4px}
.pn{display:block!important}
@media (max-width:600px){h1{font-size:22px}.facts{grid-template-columns:1fr 1fr}}
</style>
</head>
<body>
<main class="wrap pg">
<nav class="crumb"><a href="../">← 數競通｜全部數學比賽</a></nav>
<div class="top1"><a class="logo" href="../">數競通</a>${BADGE}</div>
<h1>${esc(c.name)} ${esc(c.season)} 完整時程</h1>
<div class="org">${esc(c.org)}　<span class="tag ${st[1]}">${st[0]}${c.statusNote ? '：' + esc(c.statusNote) : ''}</span>　<span class="ck">最後查證 ${(c.checked||ASOF).replace(/-/g,'/')}</span></div>
<p class="sum">${esc(desc.replace('完整時程、比賽關卡與官方簡章連結一頁看完。', ''))}</p>
${nextBox}
${shareRow}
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
<div class="notice pn"><b>這項比賽最後查證：${(c.checked||ASOF).replace(/-/g,'/')}</b><br>本網站盡力整理各主辦單位公開資訊，詳細競賽辦法仍以主辦單位公布為主。如有錯誤或疏漏，歡迎<a href="mailto:${mail}?subject=${encodeURIComponent('數競通回報：' + sn)}">來信回報</a>（恕不個別回覆）。</div>
<a class="cta" href="../">看全部 ${COMPS.length} 個數學比賽，依年級、日期篩選 →</a>
${rel.length ? `<h2 class="h4">同年級接下來的比賽</h2><div class="rel">${rel.map(({x,n})=>`<a href="../${x.id}/">${esc(short(x))}<span>${T[n.t]} ${fmtDY(n)}</span></a>`).join('')}</div>` : ''}
<p class="gl">比賽怎麼選：<a href="../guide/elementary/">國小</a>｜<a href="../guide/junior/">國中</a>｜<a href="../guide/senior/">高中</a></p>
<footer>數競通｜台灣國小到高中數學競賽一覽。資料整理自各主辦單位官方簡章與公告。</footer>
</main>
<script>function gcE(p){try{window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({path:p,title:'分享',event:true})}catch(_){}}
document.addEventListener('click',function(e){var l=e.target.closest('[data-shl]');if(l){gcE('share-line-'+l.dataset.shl);return}
var b=e.target.closest('[data-shcp]');if(!b)return;var t=b.dataset.t,u=b.dataset.u,m=document.querySelector('[data-shm]');gcE('share-'+b.dataset.shcp);
function cp(){if(navigator.clipboard){navigator.clipboard.writeText(t+String.fromCharCode(10)+u).then(function(){m.textContent='已複製連結，可以貼到 LINE 或臉書'},function(){m.textContent='請長按複製：'+u})}else m.textContent='請長按複製：'+u}
if(navigator.share){navigator.share({title:document.title,text:t,url:u}).catch(function(err){if(!err||err.name!=='AbortError')cp()});return}cp()});</script>
<script>(function(){var t=new Date();t.setHours(0,0,0,0);document.querySelectorAll('[data-cd]').forEach(function(el){var p=el.dataset.cd.split('-').map(Number),n=Math.round((new Date(p[0],p[1]-1,p[2])-t)/864e5);if(n<0)el.remove();else el.textContent=n===0?'今天':'還有 '+n+' 天'})})();
if(/github\\.io$/.test(location.hostname)){var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter='https://shujingtong.goatcounter.com/count';document.body.appendChild(s)}</script>
</body>
</html>
`;
}

// ===== 全年一覽表：直的是月份、橫的是比賽 =====
const ABBR={wmi:'WMI',imc:'IMC',kc:'卓越盃',apmops:'APMOPS',olpct:'奧林匹克團體',trmle:'TRML 國小',trmlj:'TRML 國中',amc8:'AMC 8',amc1012:'AMC 10/12',imas:'IMAS',omc:'OMC',ukimc:'UKMT IMC',ukjmc:'UKMT JMC',mwb:'MWB',som:'SoM',mkt:'袋鼠數學',gmec:'GMEC',olpci:'奧林匹克個人',phimo:'PHIMO',tmt46:'TMT 4/6',tmt8:'TMT 8',ausamc:'澳洲 AMC',trmlh:'TRML 高中',egmo:'EGMO',apmo:'APMO',wmtc:'WMTC'};
const abbr = c => c.abbr || ABBR[c.id] || c.name.split(/\s+/)[0];
const GS = ['幼','小1','小2','小3','小4','小5','小6','國1','國2','國3','高1','高2','高3'];
const gshort = c => (c.gmin == null && c.gmax == null) ? '年級待查' : (GS[c.gmin ?? 0] + (c.gmax != null && c.gmax !== c.gmin ? '–' + GS[c.gmax] : ''));
const TT = {reg_open:['開報','op'],reg_close:['截止','rc'],exam:['考試','ex'],result:['放榜','rs'],final:['決賽','fn']};
function tablePage() {
  // 固定表：1–12 月，每個月列出往年大約在這個月「報名截止」的比賽（不分年份、不寫日期）
  const months = [1,2,3,4,5,6,7,8,9,10,11,12];
  const mon = e => Number(e.d.slice(5,7));
  const regM = c => { const e = c.events.find(e => e.t === 'reg_close') || c.events.find(e => e.t === 'reg_open'); return e ? mon(e) : null; };
  const items = m => COMPS.filter(c => regM(c) === m).sort((a, b) => abbr(a).localeCompare(abbr(b), 'zh-Hant'));
  const noReg = COMPS.filter(c => regM(c) === null);
  const chip = c => `<a class="ch" href="../${c.id}/" data-lo="${c.gmin ?? ''}" data-hi="${c.gmax ?? ''}">${esc(abbr(c))}<small>${gshort(c)}</small></a>`;
  const url = SITE + 'table/';
  const title = `數學競賽報名月份一覽表：每個月要報名哪些比賽｜數競通`;
  const desc = `台灣國小到高中 ${COMPS.length} 個數學競賽，依歷屆時程整理每個月要報名哪些比賽，可依年級篩選。`;
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="數學競賽一覽表｜數競通">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og/site.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="數競通">
<meta name="twitter:card" content="summary_large_image">
${FONTS}
<style>${CSS}
.tp{max-width:900px}
.crumb{font-size:13px;margin-bottom:14px}.crumb a{text-decoration:none}
.top1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.top1 .logo{font-size:20px;font-weight:900;color:var(--text);text-decoration:none;letter-spacing:1px}
h1{font-size:24px;line-height:1.35;margin:0 0 6px;font-weight:900}
.sub{color:var(--mut);font-size:13.5px;margin:0 0 12px}
.bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.bar select{height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--text);padding:0 12px;font-size:14px}
.lg{display:flex;gap:6px;flex-wrap:wrap;font-size:12px}
.lg span{border-radius:7px;padding:4px 9px;font-weight:700}
.mo{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:start;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:8px}
.mo>b{font-size:20px;font-weight:900;padding-top:4px;text-align:center}
.mo>b small{display:block;font-size:11px;color:var(--mut);font-weight:400}
.chs{display:flex;flex-wrap:wrap;gap:6px}
.ch{display:inline-flex;align-items:center;gap:6px;border-radius:9px;padding:6px 10px;text-decoration:none;font-size:14px;color:var(--text);background:#1d2533;border:1px solid var(--line)}
.ch small{font-size:11.5px;color:var(--mut)}
.ch:hover{border-color:var(--or)}
.kop b,.lg .kop{background:#251f14;color:#f2d6a0}
.krc b,.lg .krc{background:var(--orbg);color:var(--or2)}
.kex b,.lg .kex{background:#3a1d22;color:#ff9aa2}
.krs b,.lg .krs{background:var(--okbg);color:var(--ok)}
.kfn b,.lg .kfn{background:#14263d;color:var(--blue)}
.none{color:var(--dim);font-size:13px;padding-top:6px}
.hide{display:none}
.cta{display:block;text-align:center;background:var(--or);color:#1a1008;font-weight:700;font-size:15px;border-radius:14px;padding:14px;margin:18px 0 10px;text-decoration:none}
.notice{margin-top:14px}
.pn{display:block!important}
@media (max-width:600px){h1{font-size:20px}.mo{grid-template-columns:48px 1fr;gap:10px;padding:10px}.mo>b{font-size:17px}.ch{font-size:13.5px;padding:5px 9px}}
</style>
</head>
<body>
<main class="wrap tp">
<nav class="crumb"><a href="../">← 數競通｜比賽列表</a></nav>
<div class="top1"><a class="logo" href="../">數競通</a>${BADGE}</div>
<h1>數學競賽報名月份一覽表</h1>
<p class="sub">目前收錄 ${COMPS.length} 個比賽，依歷屆時程整理每個月大約要報名哪些比賽（以報名截止月份為準）。點比賽名稱看本屆確切日期。</p>
<div class="bar">
 <select id="g" aria-label="依年級篩選"><option value="">全部年級</option>${GS.map((g,i)=>`<option value="${i}">${g === '幼' ? '幼兒園' : g}</option>`).join('')}</select>
</div>
${months.map(m => { const it = items(m); return `<section class="mo"><b>${m}<small>月</small></b><div class="chs">${it.length ? it.map(chip).join('') : ''}<span class="none"${it.length ? ' hidden' : ''}>這個月比較少比賽報名</span></div></section>`; }).join('\n')}
${noReg.length ? `<section class="mo"><b style="font-size:13px">其他</b><div class="chs">${noReg.map(chip).join('')}<span class="none" hidden>—</span></div></section>` : ''}
<div class="notice pn"><b>資料最後更新：${ASOF.replace(/-/g,'/')}</b><br>月份依歷屆報名截止時間整理，每年可能前後差一兩個月；「其他」是報名方式以簡章為準的比賽；確切日期請點比賽名稱，或以當屆官方簡章為準。如有錯誤歡迎<a href="mailto:${mail}?subject=${encodeURIComponent('數競通回報：一覽表')}">來信回報</a>。</div>
<a class="cta" href="../">回比賽列表，看報名資格與費用 →</a>
</main>
<script>(function(){var g=document.getElementById('g');function f(){var v=g.value===''?null:+g.value;document.querySelectorAll('.mo').forEach(function(mo){var n=0;mo.querySelectorAll('.ch').forEach(function(a){var lo=a.dataset.lo===''?null:+a.dataset.lo,hi=a.dataset.hi===''?null:+a.dataset.hi;var show=v===null||((lo===null||lo<=v)&&(hi===null||hi>=v));a.classList.toggle('hide',!show);if(show)n++});mo.querySelector('.none').hidden=n>0})}g.addEventListener('change',f)})();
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

// ===== 家長指南：國小／國中／高中 數學比賽怎麼選（內容全部由資料自動產生）=====
const LV = {
  elementary:{name:'國小',lo:1,hi:6,tip:['第一次參加：先選難度「入門／基礎」、可以個人報名、全程在台灣的比賽，熟悉考試流程。','有一點基礎：可以挑「中等」的比賽，或試試團體賽，和同學一起練。','想挑戰或出國：看「進階／選拔級」與「決賽在海外」的比賽，通常有初賽、決賽兩關。']},
  junior:{name:'國中',lo:7,hi:9,tip:['剛上國中：可以從難度「基礎／中等」、全程在台灣的比賽開始。','想往奧林匹亞走：AMC、APMO 初選、TRML 國中這類比賽，是很多學生的下一步。','準備出國或英文命題：留意「國際組織命題」與「決賽在海外」的比賽，考試語言可能是英文。']},
  senior:{name:'高中',lo:10,hi:12,tip:['學校體系：高中數學學科能力競賽由學校初賽選拔，先留意校內公告。','奧林匹亞選訓：APMO、EGMO、AMC 10/12 → AIME 是常見的國際選拔路線。','團隊或研究型：TRML 高中是團體賽；科展數學科則是交研究作品。']}
};
function guidePage(k) {
  const L = LV[k], url = SITE + 'guide/' + k + '/';
  const fit = c => (c.gmin ?? 1) <= L.hi && (c.gmax ?? 12) >= L.lo;
  const nxt = c => c.events.filter(e => !isPast(e)).sort((a,b)=>key(a)-key(b))[0];
  const list = COMPS.filter(fit);
  const yr = ASOF.slice(0,4) === '2026' ? '2026–27' : ASOF.slice(0,4);
  const title = `${L.name}數學比賽怎麼選？${yr}，${list.length} 個比賽整理（難度、費用、時程）｜數競通`;
  const desc = `適合${L.name}生的 ${list.length} 個數學競賽：依難度分組，附報名費、比賽形式、下一個重要日期與是否出國比賽，幫家長快速挑選。`;
  const card = c => { const n = nxt(c); return `<a class="gc" href="../../${c.id}/"><b>${esc(short(c))}</b><span class="gm">${esc(c.gradeText)} · ${esc(c.format)} · ${esc(c.fee)}${c.abroad ? ' · <i>✈ 決賽在' + esc(c.abroad) + '</i>' : ''}</span>${n ? `<span class="gn">${T[n.t]} ${fmtDY(n)}${isEst(n) ? '（預估）' : ''}</span>` : '<span class="gn">本屆已結束</span>'}</a>`; };
  const grp = (t, f) => { const a = list.filter(f).sort((x,y)=>{const nx=nxt(x),ny=nxt(y);return (nx?key(nx):9e15)-(ny?key(ny):9e15)}); return a.length ? `<h2 class="h4">${t}（${a.length}）</h2>${a.map(card).join('')}` : ''; };
  const soon = list.map(c => ({c, e: c.events.find(e => e.t === 'reg_close' && !isPast(e) && !isEst(e) && (key(e) - today) / 864e5 <= 60)})).filter(o => o.e).sort((a,b)=>key(a.e)-key(b.e));
  const fees = list.map(c => +String(c.fee).replace(/,/g,'').match(/\d+/)?.[0]).filter(n => n > 0);
  const other = Object.entries(LV).filter(([kk]) => kk !== k).map(([kk, v]) => `<a href="../${kk}/">${v.name}數學比賽怎麼選</a>`).join('｜');
  const shText = `${L.name}數學比賽怎麼選？${list.length} 個比賽的難度、費用、時程整理`;
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(L.name + '數學比賽怎麼選？｜數競通')}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og/guide-${k}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="數競通">
<meta name="twitter:card" content="summary_large_image">
${FONTS}
<style>${CSS}
.pg{max-width:780px}
.crumb{font-size:13px;margin-bottom:14px}.crumb a{text-decoration:none}
.top1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px}
.top1 .logo{font-size:20px;font-weight:900;color:var(--text);text-decoration:none;letter-spacing:1px}
h1{font-size:26px;line-height:1.35;margin:0 0 8px;font-weight:900}
.sum{font-size:14.5px;line-height:1.8;color:#c9ccd1;margin:10px 0 0}
.tips{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 18px;margin:16px 0}
.tips li{margin:6px 0;font-size:14.5px;line-height:1.7}
.gc{display:block;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:11px 14px;margin-bottom:8px;text-decoration:none;color:var(--text)}
.gc:hover{border-color:var(--or)}.gc b{font-size:15px;display:block}
.gm{display:block;font-size:12.5px;color:var(--mut);margin-top:3px}.gm i{font-style:normal;color:var(--blue)}
.gn{display:inline-block;font-size:12.5px;color:var(--or2);margin-top:4px}
.soon a{color:var(--text)}
.faq b{display:block;margin-top:12px;font-size:14.5px}.faq p{margin:4px 0 0;font-size:14px;color:#c9ccd1;line-height:1.7}
.cta{display:block;text-align:center;background:var(--or);color:#1a1008;font-weight:700;font-size:15px;border-radius:14px;padding:14px;margin:22px 0 10px;text-decoration:none}
.cta:hover{background:var(--or2)}
.gl{font-size:13px;color:var(--mut);margin:14px 0 0}.gl a{margin:0 4px}
@media (max-width:600px){h1{font-size:22px}}
</style>
</head>
<body>
<main class="wrap pg">
<nav class="crumb"><a href="../../">← 數競通｜全部數學比賽</a></nav>
<div class="top1"><a class="logo" href="../../">數競通</a>${BADGE}</div>
<h1>${L.name}數學比賽怎麼選？${yr}，${list.length} 個比賽整理</h1>
<p class="sum">數競通整理了台灣 ${COMPS.length} 個數學競賽，其中 ${list.length} 個適合${L.name}生。下面依難度分組，每項都附報名費、比賽形式和下一個重要日期，點進去可以看完整時程與官方簡章。${fees.length ? `報名費大約 ${Math.min(...fees).toLocaleString()}～${Math.max(...fees).toLocaleString()} 元，部分比賽免費或有清寒減免。` : ''}</p>
<div class="share"><a class="sh line" href="https://line.me/R/share?text=${encodeURIComponent(shText + '\n' + url)}" target="_blank" rel="noopener" data-shl="guide-${k}">傳到 LINE</a><button class="sh" data-shcp="guide-${k}" data-t="${esc(shText)}" data-u="${url}">分享／複製連結</button></div><div class="shmsg" data-shm></div>
<h2 class="h4">先看這三點</h2>
<ul class="tips">${L.tip.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
${soon.length ? `<h2 class="h4">60 天內截止報名</h2><div class="soon">${soon.map(({c,e}) => card(c)).join('')}</div>` : ''}
${grp('入門・基礎', c => c.diff <= 2)}
${grp('中等', c => c.diff === 3)}
${grp('進階・選拔級', c => c.diff >= 4)}
${grp('決賽在海外', c => !!c.abroad)}
<h2 class="h4">常見問題</h2>
<div class="faq">
<b>可以跨年級報名嗎？</b><p>每個比賽規定不同：有的可以往上跳級、不可降級，有的只能考自己的年級。點進各比賽頁的「跨年級」欄位查看。</p>
<b>日期旁邊寫「預估」是什麼意思？</b><p>主辦單位還沒公布本屆簡章時，我們依上一屆的時程推估月份；公布後會換成正式日期，並標示最後查證日。</p>
<b>資料多久更新一次？</b><p>我們每週查證各主辦單位公告，每個比賽頁都會寫「最後查證」日期。一切以主辦單位公布為準。</p>
</div>
<a class="cta" href="../../">看全部 ${COMPS.length} 個數學比賽，依年級、日期篩選 →</a>
<p class="gl">也看看：${other}</p>
<footer>數競通｜台灣國小到高中數學競賽一覽。資料整理自各主辦單位官方簡章與公告，最後整理 ${ASOF.replace(/-/g,'/')}。</footer>
</main>
<script>function gcE(p){try{window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({path:p,title:'分享',event:true})}catch(_){}}
document.addEventListener('click',function(e){var l=e.target.closest('[data-shl]');if(l){gcE('share-line-'+l.dataset.shl);return}
var b=e.target.closest('[data-shcp]');if(!b)return;var t=b.dataset.t,u=b.dataset.u,m=document.querySelector('[data-shm]');gcE('share-'+b.dataset.shcp);
function cp(){if(navigator.clipboard){navigator.clipboard.writeText(t+String.fromCharCode(10)+u).then(function(){m.textContent='已複製連結，可以貼到 LINE 或臉書'},function(){m.textContent='請長按複製：'+u})}else m.textContent='請長按複製：'+u}
if(navigator.share){navigator.share({title:document.title,text:t,url:u}).catch(function(err){if(!err||err.name!=='AbortError')cp()});return}cp()});
if(/github\\.io$/.test(location.hostname)){var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter='https://shujingtong.goatcounter.com/count';document.body.appendChild(s)}</script>
</body>
</html>
`;
}
for (const k of Object.keys(LV)) { const d = path.join(OUT, 'guide', k); fs.mkdirSync(d, {recursive: true}); fs.writeFileSync(path.join(d, 'index.html'), guidePage(k)); }
// sitemap
const urls = [SITE, ...Object.keys(LV).map(k => SITE + 'guide/' + k + '/'), ...COMPS.map(c => SITE + c.id + '/')];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc><lastmod>${ASOF}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('built', COMPS.length, 'pages →', OUT);
