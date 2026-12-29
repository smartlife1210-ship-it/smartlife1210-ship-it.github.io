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

// ===== 行事曆、FAQ、結構化資料 =====
const ymd8 = d => d.getFullYear() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
const addDay = (s, n) => { const p = s.split('-').map(Number); return new Date(p[0], p[1]-1, p[2] + n); };
const calOK = e => !isEst(e) && e.d.length === 10 && !isPast(e);
const gcal = (c, e) => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(short(c) + ' ' + T[e.t]) + '&dates=' + ymd8(addDay(e.d,0)) + '/' + ymd8(addDay(e.end || e.d, 1)) + '&details=' + encodeURIComponent((e.note ? e.note + '\n' : '') + '完整時程：' + SITE + c.id + '/\n（資料來自數競通，請以主辦單位公告為準）');
const icsEsc = s => String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
function ics(c) {
  const evs = c.events.filter(calOK);
  const stamp = ymd8(new Date()) + 'T000000Z';
  const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//數競通//TW','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:' + icsEsc(short(c))];
  evs.forEach((e, i) => L.push('BEGIN:VEVENT','UID:' + c.id + '-' + e.t + '-' + e.d + '-' + i + '@shujingtong','DTSTAMP:' + stamp,'DTSTART;VALUE=DATE:' + ymd8(addDay(e.d,0)),'DTEND;VALUE=DATE:' + ymd8(addDay(e.end || e.d, 1)),'SUMMARY:' + icsEsc(short(c) + ' ' + T[e.t]),'DESCRIPTION:' + icsEsc((e.note ? e.note + '\n' : '') + SITE + c.id + '/'),'URL:' + SITE + c.id + '/','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:' + icsEsc(short(c) + ' ' + T[e.t]),'TRIGGER:-P1D','END:VALARM','END:VEVENT'));
  L.push('END:VCALENDAR');
  const fold = l => { const out = []; let cur = '', b = 0; for (const ch of l) { const n = Buffer.byteLength(ch); if (b + n > (out.length ? 72 : 73)) { out.push(cur); cur = ''; b = 0; } cur += ch; b += n; } out.push(cur); return out.join('\r\n '); };
  return L.map(fold).join('\r\n') + '\r\n';
}
const orgName = c => c.org.split('；')[0].replace(/（.*?）/g,'').trim();
function faqs(c) {
  const sn = short(c), evs = c.events.slice().sort((a,b)=>key(a)-key(b)), Q = [];
  const fx = e => fmtDY(e) + (isEst(e) ? '（依上屆推估）' : '') + (e.note ? '，' + e.note : '');
  if (c.intro) Q.push([`${sn}是什麼比賽？`, c.intro]);
  Q.push([`${sn}報名費多少？`, `${c.fee}${c.feeNote ? '（' + c.feeNote + '）' : ''}。`]);
  Q.push([`哪些年級可以參加${sn}？`, `${c.gradeText}。${c.cross ? '跨年級：' + c.cross + '。' : ''}${c.elig ? c.elig : ''}`]);
  const rc = evs.filter(e => e.t === 'reg_close'); if (rc.length) Q.push([`${sn} ${c.season} 報名到什麼時候？`, rc.map(fx).join('；') + '。']);
  const ex = evs.filter(e => e.t === 'exam' || e.t === 'final'); if (ex.length) Q.push([`${sn} ${c.season} 什麼時候考試？`, ex.map(e => T[e.t] + ' ' + fx(e)).join('；') + '。']);
  const rs = evs.filter(e => e.t === 'result'); if (rs.length) Q.push([`${sn}成績什麼時候公布？`, rs.map(fx).join('；') + '。成績通常在主辦單位網站或報名系統查詢，連結見本頁「官方簡章與網站」。']);
  if (c.lp) Q.push([`${sn}可以登錄學習歷程嗎？`, c.lp.codes.length ? '可以，學習歷程證照代碼：' + c.lp.codes.map(x => x[0] + ' ' + x[1]).join('、') + '。' + (c.lp.note ? c.lp.note + '。' : '') : (c.lp.note || '簡章未列學習歷程代碼') + '。']);
  return Q;
}
function offer(c, url) {
  const o = {'@type':'Offer', url:(c.links[0]||{}).u||url, priceCurrency:'TWD'};
  const f = c.fee || '';
  if (/免/.test(f)) o.price = 0;
  else { const m = f.match(/([\d,]+)\s*元/); if (m && !/上屆/.test(f)) o.price = +m[1].replace(/,/g,''); }
  const ro = c.events.find(e => e.t === 'reg_open' && /^\d{4}-\d{2}-\d{2}$/.test(e.d));
  if (ro) o.validFrom = ro.d;
  return o;
}
function jsonld(c, url) {
  const out = [];
  c.events.filter(e => (e.t === 'exam' || e.t === 'final') && calOK(e)).forEach(e => out.push({'@context':'https://schema.org','@type':'Event',name:`${short(c)} ${c.season} ${T[e.t]}`,startDate:e.d,endDate:e.end||e.d,eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',location:{'@type':'Place',name:(c.stages.find(s=>s.p)||{}).p||'台灣各考區',address:{'@type':'PostalAddress',addressCountry:'TW'}},organizer:{'@type':'Organization',name:orgName(c),url:(c.links[0]||{}).u||url},performer:{'@type':'PerformingGroup',name:`${c.gradeText}參賽學生`},offers:offer(c,url),description:`${c.name}（${c.gradeText}）${T[e.t]}。${e.note||''}`.trim(),url,image:SITE+'og/'+c.id+'.png'}));
  out.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs(c).map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
  out.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'數競通',item:SITE},{'@type':'ListItem',position:2,name:c.name,item:url}]});
  return out.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`).join('\n');
}
const navLinks = (pre) => `<p class="gl">比賽怎麼選：<a href="${pre}guide/elementary/">國小</a>｜<a href="${pre}guide/junior/">國中</a>｜<a href="${pre}guide/senior/">高中</a><br>整理：<a href="${pre}deadlines/">報名截止倒數</a>｜<a href="${pre}results/">近期放榜</a>｜<a href="${pre}lp/">學習歷程代碼</a></p>`;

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
  const al = []; if (/盃/.test(sn)) al.push(sn.replace(/盃/g, '杯').split(/\s/)[0]); const om = c.name.match(/原\s*([A-Za-z0-9]+)/); if (om) al.push(om[1]);
  const desc = `${lead}${sn}${al.length ? '（又稱 ' + al.join('、') + '）' : ''}（${c.org}）：${bits.join('，')}。完整時程與官方簡章連結一頁看完。`;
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
${jsonld(c, url)}
${FONTS}
<style>${CSS}
.pg{max-width:780px}
.crumb{font-size:13px;margin-bottom:14px}.crumb a{text-decoration:none}
.top1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px}
.top1 .logo{font-size:20px;font-weight:900;color:var(--text);text-decoration:none;letter-spacing:1px}
h1{font-size:26px;line-height:1.35;margin:0 0 8px;font-weight:900}
.sum{font-size:14.5px;line-height:1.8;color:#c9ccd1;margin:10px 0 0}
.gc2{display:inline-block;margin-left:8px;font-size:12px;color:var(--or2);text-decoration:none;border:1px solid #4a3b1f;border-radius:8px;padding:1px 7px;white-space:nowrap}
.gc2:hover{border-color:var(--or)}
.calall{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}
.calall a{font-size:13px;color:var(--text);text-decoration:none;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 12px}
.calall a:hover{border-color:var(--or)}
.faq b{display:block;margin-top:12px;font-size:14.5px}.faq p{margin:4px 0 0;font-size:14px;color:#c9ccd1;line-height:1.7}
.intro{margin:6px 0 4px;font-size:15px;line-height:1.8;color:#dfe2e6}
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
${c.intro ? `<h2 class="h4">${esc(short(c))}是什麼比賽？</h2><p class="intro">${esc(c.intro)}</p>` : ''}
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
<h2 class="h4">完整時程（報名、考場、准考證、考試、放榜、頒獎）</h2><div class="tl">${evs.map(e=>`<div class="tli ${isPast(e)?'past':''} ${e===nx?'next':''}"><div class="top"><b>${T[e.t]}</b><span>${fmtDY(e)}</span>${isEst(e)?'<span class="tag est">預估</span>':''}${isPast(e)?'<span class="tag">已過</span>':''}${e===nx?'<span class="tag or">下一步</span>':''}${calOK(e)?`<a class="gc2" href="${gcal(c,e)}" target="_blank" rel="noopener" data-cal="${c.id}">＋行事曆</a>`:''}</div>${e.note?`<div class="nt">${esc(e.note)}</div>`:''}</div>`).join('')}</div>
${c.events.some(calOK)?`<div class="calall"><a href="cal.ics" download="${c.id}.ics" data-cal="${c.id}-ics">全部日期加到行事曆（iPhone／Outlook，前一天提醒）</a></div>`:''}
<h2 class="h4">官方簡章與網站</h2><div class="links">${c.links.map(l=>`<a href="${encodeURI(decodeURI(l.u))}" target="_blank" rel="noopener">${esc(l.t)}<span>↗</span></a>`).join('')}</div>
<div class="notice pn"><b>這項比賽最後查證：${(c.checked||ASOF).replace(/-/g,'/')}</b><br>本網站盡力整理各主辦單位公開資訊，詳細競賽辦法仍以主辦單位公布為主。如有錯誤或疏漏，歡迎<a href="mailto:${mail}?subject=${encodeURIComponent('數競通回報：' + sn)}">來信回報</a>（恕不個別回覆）。</div>
<h2 class="h4">常見問題</h2><div class="faq">${faqs(c).map(([q,a])=>`<b>${esc(q)}</b><p>${esc(a)}</p>`).join('')}</div>
<a class="cta" href="../">看全部 ${COMPS.length} 個數學比賽，依年級、日期篩選 →</a>
${rel.length ? `<h2 class="h4">同年級接下來的比賽</h2><div class="rel">${rel.map(({x,n})=>`<a href="../${x.id}/">${esc(short(x))}<span>${T[n.t]} ${fmtDY(n)}</span></a>`).join('')}</div>` : ''}
${navLinks('../')}
<footer>數競通｜台灣國小到高中數學競賽一覽。資料整理自各主辦單位官方簡章與公告。</footer>
</main>
<script>function gcE(p){try{window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({path:p,title:'分享',event:true})}catch(_){}}
document.addEventListener('click',function(e){var k=e.target.closest('[data-cal]');if(k){gcE('cal-'+k.dataset.cal);return}var l=e.target.closest('[data-shl]');if(l){gcE('share-line-'+l.dataset.shl);return}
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
  if (c.events.some(calOK)) fs.writeFileSync(path.join(d, 'cal.ics'), ics(c)); else { try { fs.unlinkSync(path.join(d, 'cal.ics')); } catch (_) {} }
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
${navLinks('../../')}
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
// ===== 整理頁：報名截止倒數、近期放榜、學習歷程代碼 =====
function shell({slug, title, ogt, desc, h1, sub, body, extraCss = '', ld = ''}) {
  const url = SITE + slug + '/';
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(ogt)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og/site.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="數競通">
<meta name="twitter:card" content="summary_large_image">
${ld}
${FONTS}
<style>${CSS}
.pg{max-width:780px}
.crumb{font-size:13px;margin-bottom:14px}.crumb a{text-decoration:none}
.top1{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px}
.top1 .logo{font-size:20px;font-weight:900;color:var(--text);text-decoration:none;letter-spacing:1px}
h1{font-size:26px;line-height:1.35;margin:0 0 8px;font-weight:900}
.sum{font-size:14.5px;line-height:1.8;color:#c9ccd1;margin:10px 0 0}
.mh{font-size:15px;font-weight:900;margin:22px 0 8px;color:var(--or2)}
.dl{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:8px;text-decoration:none;color:var(--text)}
.dl:hover{border-color:var(--or)}
.dl .d{width:54px;text-align:center;flex-shrink:0}.dl .d b{display:block;font-size:18px;font-weight:900;line-height:1.15}.dl .d small{font-size:11.5px;color:var(--mut)}
.dl .m{flex:1;min-width:0}.dl .m b{font-size:15px;display:block}.dl .m span{display:block;font-size:12.5px;color:var(--mut);margin-top:2px}
.dl .r{font-size:12.5px;color:var(--or2);white-space:nowrap}
.dl.past{opacity:.7}.dl.past .r{color:var(--ok)}
.share{margin-top:14px}
.cta{display:block;text-align:center;background:var(--or);color:#1a1008;font-weight:700;font-size:15px;border-radius:14px;padding:14px;margin:22px 0 10px;text-decoration:none}
.cta:hover{background:var(--or2)}
.gl{font-size:13px;color:var(--mut);margin:14px 0 0;line-height:1.9}.gl a{margin:0 4px}
.notice{margin-top:18px}.pn{display:block!important}
${extraCss}
@media (max-width:600px){h1{font-size:22px}}
</style>
</head>
<body>
<main class="wrap pg">
<nav class="crumb"><a href="../">← 數競通｜全部數學比賽</a></nav>
<div class="top1"><a class="logo" href="../">數競通</a>${BADGE}</div>
<h1>${esc(h1)}</h1>
<p class="sum">${sub}</p>
<div class="share"><a class="sh line" href="https://line.me/R/share?text=${encodeURIComponent(ogt + '\n' + url)}" target="_blank" rel="noopener" data-shl="${slug}">傳到 LINE</a><button class="sh" data-shcp="${slug}" data-t="${esc(ogt)}" data-u="${url}">分享／複製連結</button></div><div class="shmsg" data-shm></div>
${body}
<a class="cta" href="../">看全部 ${COMPS.length} 個數學比賽，依年級、日期篩選 →</a>
${navLinks('../')}
<footer>數競通｜台灣國小到高中數學競賽一覽。資料整理自各主辦單位官方簡章與公告，最後整理 ${ASOF.replace(/-/g,'/')}。</footer>
</main>
<script>function gcE(p){try{window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({path:p,title:'分享',event:true})}catch(_){}}
document.addEventListener('click',function(e){var k=e.target.closest('[data-cal]');if(k){gcE('cal-'+k.dataset.cal);return}var l=e.target.closest('[data-shl]');if(l){gcE('share-line-'+l.dataset.shl);return}
var b=e.target.closest('[data-shcp]');if(!b)return;var t=b.dataset.t,u=b.dataset.u,m=document.querySelector('[data-shm]');gcE('share-'+b.dataset.shcp);
function cp(){if(navigator.clipboard){navigator.clipboard.writeText(t+String.fromCharCode(10)+u).then(function(){m.textContent='已複製連結，可以貼到 LINE 或臉書'},function(){m.textContent='請長按複製：'+u})}else m.textContent='請長按複製：'+u}
if(navigator.share){navigator.share({title:document.title,text:t,url:u}).catch(function(err){if(!err||err.name!=='AbortError')cp()});return}cp()});</script>
<script>(function(){var t=new Date();t.setHours(0,0,0,0);document.querySelectorAll('[data-cd]').forEach(function(el){var p=el.dataset.cd.split('-').map(Number),n=Math.round((new Date(p[0],p[1]-1,p[2])-t)/864e5);var row=el.closest('.dl');if(n<0&&row&&row.dataset.hidepast){row.remove();return}el.textContent=n===0?'今天':n>0?'還有 '+n+' 天':(-n)+' 天前'})})();
if(/github\\.io$/.test(location.hostname)){var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter='https://shujingtong.goatcounter.com/count';document.body.appendChild(s)}</script>
</body>
</html>
`;
}
const WD = '日一二三四五六';
const monthGroups = (items, dateOf) => { const g = {}; items.forEach(o => { const d = dateOf(o); const k = d.getFullYear() + ' 年 ' + (d.getMonth()+1) + ' 月'; (g[k] = g[k] || []).push(o); }); return g; };
const dayN = e => Math.round((dt(e.d) - today) / 864e5);
function rowHTML(c, e, mode) {
  const d = dt(e.d), n = dayN(e), past = n < 0;
  const r = mode === 'res' ? (past ? '已公布' : (n === 0 ? '今天' : '還有 ' + n + ' 天')) : (n === 0 ? '今天' : '還有 ' + n + ' 天');
  return `<a class="dl${past ? ' past' : ''}" href="../${c.id}/"${mode === 'dl' ? ' data-hidepast="1"' : ''}><div class="d"><b>${d.getMonth()+1}/${d.getDate()}</b><small>週${WD[d.getDay()]}</small></div><div class="m"><b>${esc(short(c))}</b><span>${esc(gshort(c))} · ${esc(c.fee)}${e.note ? ' · ' + esc(e.note) : ''}</span></div><span class="r"${past ? '' : ` data-cd="${e.d}"`}>${r}</span></a>`;
}
function estRows(list) { return list.map(({c, e}) => `<a class="dl" href="../${c.id}/"><div class="d"><b>${Number(e.d.slice(5,7))}月</b><small>預估</small></div><div class="m"><b>${esc(short(c))}</b><span>${esc(gshort(c))} · 依上屆時程推估，簡章公布後更新</span></div><span class="r" style="color:var(--mut)">待公布</span></a>`).join(''); }
function deadlinesPage() {
  const lim = 90, fixed = [], est = [];
  COMPS.forEach(c => c.events.filter(e => e.t === 'reg_close').forEach(e => {
    if (!isEst(e) && e.d.length === 10) { const n = dayN(e); if (n >= 0 && n <= lim) fixed.push({c, e}); }
    else if (!isPast(e) && (dt(e.d) - today) / 864e5 <= lim) est.push({c, e});
  }));
  fixed.sort((a, b) => key(a.e) - key(b.e)); est.sort((a, b) => key(a.e) - key(b.e));
  const g = monthGroups(fixed, o => dt(o.e.d));
  const m1 = fixed[0] ? Number(fixed[0].e.d.slice(5,7)) : today.getMonth()+1;
  const lastD = fixed.length ? dt(fixed[fixed.length-1].e.d) : today;
  const rng = m1 === lastD.getMonth()+1 ? m1 + ' 月' : m1 + '–' + (lastD.getMonth()+1) + ' 月';
  const body = (fixed.length ? Object.entries(g).map(([k, a]) => `<div class="mh">${k}</div>${a.map(({c,e}) => rowHTML(c, e, 'dl')).join('')}`).join('') : '<p class="sum">接下來 90 天沒有已公布的報名截止日。</p>') + (est.length ? `<div class="mh">還沒公布確切日期（依上屆推估）</div>${estRows(est)}` : '');
  return shell({slug:'deadlines', title:`數學競賽報名截止倒數：${rng}要報名的 ${fixed.length} 個比賽｜數競通`, ogt:`數學競賽報名截止倒數（${rng}）`,
    desc:`接下來 90 天截止報名的數學競賽：${fixed.slice(0,4).map(o => short(o.c) + ' ' + Number(o.e.d.slice(5,7)) + '/' + Number(o.e.d.slice(8))).join('、')}${fixed.length > 4 ? ' 等' : ''}，依日期排列、附剩餘天數與報名費。`,
    h1:`數學競賽報名截止倒數`, sub:`依截止日排列，接下來 90 天內要截止報名的數學比賽，共 ${fixed.length} 個。點進去看報名方式和官方簡章；每週更新，日期以主辦單位公告為準。`, body});
}
function resultsPage() {
  const items = [], est = [];
  COMPS.forEach(c => c.events.filter(e => e.t === 'result').forEach(e => {
    if (!isEst(e) && e.d.length === 10) { const n = dayN(e); if (n >= -21 && n <= 90) items.push({c, e}); }
    else if (!isPast(e) && (dt(e.d) - today) / 864e5 <= 90) est.push({c, e});
  }));
  items.sort((a, b) => key(a.e) - key(b.e)); est.sort((a, b) => key(a.e) - key(b.e));
  const up = items.filter(o => dayN(o.e) >= 0), past = items.filter(o => dayN(o.e) < 0).reverse();
  const seenT = new Set(), upT = up.filter(o => !seenT.has(o.c.id) && seenT.add(o.c.id));
  const g = monthGroups(up, o => dt(o.e.d));
  const body = (up.length ? Object.entries(g).map(([k, a]) => `<div class="mh">${k}</div>${a.map(({c,e}) => rowHTML(c, e, 'res')).join('')}`).join('') : '') + (est.length ? `<div class="mh">還沒公布確切日期（依上屆推估）</div>${estRows(est)}` : '') + (past.length ? `<div class="mh">最近三週已放榜</div>${past.map(({c,e}) => rowHTML(c, e, 'res')).join('')}` : '');
  return shell({slug:'results', title:`數學競賽放榜時間總整理：${upT.slice(0,3).map(o => short(o.c).split(/\s/)[0] + ' ' + Number(o.e.d.slice(5,7)) + '/' + Number(o.e.d.slice(8))).join('、')}｜數競通`, ogt:'數學競賽近期放榜時間總整理',
    desc:`近期數學競賽成績公布日期：${upT.slice(0,5).map(o => short(o.c) + ' ' + Number(o.e.d.slice(5,7)) + '/' + Number(o.e.d.slice(8))).join('、')}。依日期排列，附成績查詢連結所在頁面。`,
    h1:'數學競賽近期放榜時間', sub:`接下來 90 天要公布成績的數學比賽，以及最近三週剛放榜的比賽。成績查詢方式請點進各比賽頁的「官方簡章與網站」；每週更新。`, body});
}
function lpPage() {
  const L = COMPS.filter(c => c.lp);
  const withCode = L.filter(c => c.lp.codes.length), noCode = L.filter(c => !c.lp.codes.length);
  const body = `<div class="mh">有學習歷程證照代碼的數學檢定</div>
<div class="lpt">${withCode.map(c => `<div class="lpc"><a href="../${c.id}/"><b>${esc(short(c))}</b></a><table>${c.lp.codes.map(([n, k]) => `<tr><td>${esc(n)}</td><td class="k">${esc(k)}</td></tr>`).join('')}</table>${c.lp.note ? `<p>${esc(c.lp.note)}</p>` : ''}<p class="src">來源：<a href="${encodeURI(decodeURI(c.lp.src))}" target="_blank" rel="noopener">${esc(c.lp.srcT)} ↗</a></p></div>`).join('')}</div>
${noCode.length ? `<div class="mh">沒有代碼的</div>${noCode.map(c => `<p class="sum"><a href="../${c.id}/">${esc(short(c))}</a>：${esc(c.lp.note)}。</p>`).join('')}` : ''}
<div class="mh">怎麼登錄？</div>
<p class="sum">高中生把成績單或證書上傳到學習歷程「多元表現」的「檢定證照」，搜尋證照名稱或輸入上面的代碼就能找到。像 TRML、高中數學學科能力競賽這類比賽，屬於「競賽表現」，由學校協助登錄，不需要證照代碼。</p>
<div class="notice pn"><b>代碼以教育部學習歷程平台的證照清單為準。</b><br>這裡只列出我們在官方簡章查得到代碼的檢定，最後整理 ${ASOF.replace(/-/g,'/')}。發現有新代碼或錯誤，歡迎<a href="mailto:${mail}?subject=${encodeURIComponent('數競通回報：學習歷程代碼')}">來信告訴我們</a>。</div>`;
  const css = `.lpt{display:grid;gap:10px}.lpc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}.lpc>a{text-decoration:none;color:var(--text)}.lpc b{font-size:15.5px}
.lpc table{width:100%;border-collapse:collapse;margin-top:8px;font-size:14px}.lpc td{padding:6px 0;border-top:1px solid var(--line)}.lpc td.k{text-align:right;font-weight:900;color:var(--or2);font-family:ui-monospace,Menlo,monospace;letter-spacing:1px}
.lpc p{margin:6px 0 0;font-size:12.5px;color:var(--mut)}.lpc .src a{color:var(--mut)}`;
  const n = withCode.reduce((a, c) => a + c.lp.codes.length, 0);
  return shell({slug:'lp', title:`數學檢定學習歷程代碼整理：AMC、UKMT、澳洲 AMC、TMT（${n} 個代碼）｜數競通`, ogt:'數學檢定學習歷程證照代碼整理',
    desc:`哪些數學檢定可以登錄學習歷程？整理 ${withCode.map(c => short(c).split(/\s/)[0]).join('、')} 的學習歷程證照代碼，附官方簡章來源。`,
    h1:'數學檢定學習歷程證照代碼整理', sub:`高中生常問：數學比賽、檢定的成績可以放進學習歷程嗎？下面整理我們在官方簡章查到的證照代碼，共 ${n} 個，點比賽名稱可以看考試日期和報名方式。`, body, extraCss: css});
}
for (const [slug, fn] of [['deadlines', deadlinesPage], ['results', resultsPage], ['lp', lpPage]]) { const d = path.join(OUT, slug); fs.mkdirSync(d, {recursive: true}); fs.writeFileSync(path.join(d, 'index.html'), fn()); }
// sitemap
const urls = [SITE, SITE + 'deadlines/', SITE + 'results/', SITE + 'lp/', ...Object.keys(LV).map(k => SITE + 'guide/' + k + '/'), ...COMPS.map(c => SITE + c.id + '/')];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc><lastmod>${ASOF}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('built', COMPS.length, 'pages →', OUT);
