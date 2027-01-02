#!/usr/bin/env python3
"""產生「韭菜轉珠」網站（給 Google 搜尋用）。
用法：python3 build.py <輸出資料夾> [--preview]
資料 data.json 由 extract.py 從遊戲裡抓（遊戲開新角色、新章節後重抓、重跑，再把 TODAY 換成當天）。
角色圖來自 wafer-factory 的 puzzle-app/assets/chars（CHARS 環境變數可改路徑）。"""
import json,sys,os,re,html
from urllib.parse import quote
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.abspath(sys.argv[1]); PV='--preview' in sys.argv
CHARS=os.environ.get('CHARS','/home/claude/pz11/puzzle-app/assets/chars')
TODAY='2026/12/24'; ISO='2026-12-28'
SITE='https://smartlife1210-ship-it.github.io/leekpuzzle/'
D=json.load(open(f'{HERE}/data.json')); CSS=open(f'{HERE}/style.css').read(); JS=open(f'{HERE}/practice.js').read()
A=D['attr']; NC=len(D['cards']); OPEN=14   # 目前開放到第幾章
e=html.escape
IDX='index.html' if PV else ''
def app(ct): return f'https://apps.apple.com/tw/app/id6838192082?pt=129766516&amp;ct={ct}&amp;mt=8'
ICO={'':'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
'practice':'<circle cx="7" cy="7" r="3.6"/><circle cx="17" cy="7" r="3.6"/><circle cx="7" cy="17" r="3.6"/><path d="M13.5 17h7M17.5 13.5L21 17l-3.500 3.500"/>',
'characters':'<circle cx="12" cy="8" r="4"/><path d="M4 21c.7-5 4-7 8-7s7.300 2 8 7"/>',
'guide':'<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2zM8 8h7M8 12h7"/>',
'taigu-crash':'<path d="M3 5l6 7 4-4 8 10M21 12v6h-6"/>'}
TABS=[('','首頁'),('practice','轉珠練習'),('characters','角色圖鑑'),('guide','攻略'),('taigu-crash','股災史')]
PLAY='https://play.google.com/store/apps/details?id=com.leekpuzzle.game'   # Android 12/27 上架
def play(ct): return PLAY+'&amp;referrer='+quote(f'utm_source={ct}&utm_medium=web')
# 依裝置：Android 只看到 Google Play、iPhone 只看到 App Store、電腦兩個都看到（首頁另外有自己的一份，見 home_head.html、home_tail.html，廣告代碼也在那裡）
DEV="""<script>(function(){var u=navigator.userAgent||'';var A=/Android/i.test(u),I=/iPhone|iPad|iPod/i.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);document.documentElement.classList.add(A?'isA':(I?'isI':'isD'));})();</script>
<style>html.isA .get .ap,html.isI .get .gp{display:none}html:not(.isA):not(.isI) .get .gp{background:#1a1a1a;border-color:#fff;box-shadow:0 6px 0 #000}</style>
"""
DEV_TAIL="""<script>if(document.documentElement.classList.contains('isA')){var d=document.querySelector('a.dl');if(d){d.href='%s';d.setAttribute('data-goatcounter-click','leekpuzzle-download-play-bar')}}</script>"""
def UP(cur): return '../'*len([x for x in cur.split('/') if x])
def link(cur,to):
  up=UP(cur)
  return (up+(to+'/' if to else '')+IDX) or './'
def tabs(cur,ic):
  return ''.join(f'<a href="{link(cur,t)}"{" class=on" if t==cur or (t and cur.startswith(t+"/")) else ""}>'+(f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICO[t]}</svg>' if ic else '')+f'{n}</a>' for t,n in TABS)
GC="<script>if(/github\\.io$/.test(location.hostname)){var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter='https://shujingtong.goatcounter.com/count';document.body.appendChild(s)}</script>"
def page(cur,title,desc,body,css='',js='',og=None,ld=None,typ='website',barcls='',img='og.jpg'):
  up=UP(cur); url=SITE+(cur+'/' if cur else '')
  crumbs=[] if cur=='' else [{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"韭菜轉珠","item":SITE},{"@type":"ListItem","position":2,"name":dict(TABS)[cur.split('/')[0]],"item":SITE+cur.split('/')[0]+'/'}]+([{"@type":"ListItem","position":3,"name":"最大跌點排行","item":url}] if '/' in cur else [])}]
  lds=''.join('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False,separators=(',',':'))+'</script>\n' for x in (ld or [])+crumbs)
  h=f'''<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{typ}">
<meta property="og:site_name" content="韭菜轉珠">
<meta property="og:title" content="{e(og or title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{SITE}{img}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="zh_TW">
<meta name="twitter:card" content="summary_large_image">
<meta name="apple-itunes-app" content="app-id=6838192082">
<meta name="theme-color" content="#160D2A">
<link rel="icon" href="{up}icon.webp">
{lds}<style>
{CSS}{css}</style>
{DEV if cur else open(HERE+'/home_head.html').read()}</head>
<body>
<header class="top {barcls}"><div class="in"><a class="brand" href="{link(cur,'')}"><img src="{up}icon.webp" alt="" width="36" height="36">韭菜轉珠</a><nav aria-label="主選單">{tabs(cur,0)}</nav><a class="dl" data-goatcounter-click="leekpuzzle-download-bar" href="{app('web_bar')}">免費下載</a></div></header>
<script>if(document.documentElement.classList.contains('isD')){{var _d=document.querySelector('a.dl'),_g=_d.cloneNode();_d.textContent='App Store';_g.textContent='Google Play';_g.className='dl gpb';_g.href='{html.unescape(play('web_bar'))}';_g.setAttribute('data-goatcounter-click','leekpuzzle-download-play-bar');_d.after(_g)}}</script>
<main class="in">
{body}
</main>
<footer class="in"><p>韭菜轉珠・思潮行者工作室出品・資料更新 {TODAY}</p>
<p>免費下載，App 內購買為選購。遊戲裡的公司都用暱稱，角色、劇情和數字是遊戲內容，不是投資建議。</p>
{"" if cur else "<p>本頁用 Meta 像素、Google 廣告代碼和 GoatCounter 統計廣告成效（例如有沒有人按下載），不收集姓名、電話、Email 等個人資料。</p>"+chr(10)}<p>📰 <a href="https://smartlife1210-ship-it.github.io/leekking-site/news/">今日財經新聞懶人包</a>（每天早上更新）・姊妹作 <a href="https://smartlife1210-ship-it.github.io/leekking-site/">誰是韭菜王：模擬股市</a></p>
<p><a href="https://claude.ai/artifact/QqEX8sLVh1AVNb51S3Ladf#privacy">隱私權政策</a>・<a href="https://claude.ai/artifact/QqEX8sLVh1AVNb51S3Ladf#support">客服與聯絡</a>・<a href="https://www.facebook.com/share/193R9pFA4n/">臉書粉專</a></p></footer>
<nav class="tabbar {barcls}" aria-label="主選單">{tabs(cur,1)}</nav>
{js}
{GC}
{(DEV_TAIL%html.unescape(play('web_bar'))+chr(10)) if cur else open(HERE+'/home_tail.html').read()}</body>
</html>
'''
  p=os.path.join(OUT,cur); os.makedirs(p,exist_ok=True); open(os.path.join(p,'index.html'),'w').write(h)
def get(cur,t,p,ct):
  up=UP(cur)
  return f'<div class="get"><b class="t">{t}</b><p>{p}</p><a class="cta ap" data-goatcounter-click="leekpuzzle-download-{ct}" href="{app("web_"+ct)}"><img src="{up}icon.webp" alt="" width="34" height="34">App Store 免費下載</a><a class="cta gp" data-goatcounter-click="leekpuzzle-download-play-{ct}" href="{play("web_"+ct)}"><img src="{up}icon.webp" alt="" width="34" height="34">Google Play 免費下載</a><span class="note">iPhone、Android 都能免費玩</span></div>'
def svg(k,s=30): return f'<svg class="orb" viewBox="-48 -48 96 96" width="{s}" height="{s}" aria-hidden="true">{D["runes"][k]}</svg>'
def pic(src,dst,h):
  p=os.path.join(OUT,'img',dst); os.makedirs(os.path.dirname(p),exist_ok=True)
  if os.path.exists(p): return Image.open(p).size   # 已經有就不重做
  im=Image.open(f'{CHARS}/{src}.webp').convert('RGBA'); im=im.crop(im.getbbox()); im.thumbnail((h,h),Image.LANCZOS); im.save(p,'WEBP',quality=84,method=4); return im.size
for c in D['cards']: c['sz']=pic(c['img']+'_6',c['img']+'.webp',360)
BZ=[pic(f'b{i:02d}',f'b{i:02d}.webp',360) for i in range(1,OPEN+1)]
CARD={c['n']:c for c in D['cards']}
ORDER=['semi','elec','comm','trad','fin']
def beats(a): return ORDER[(ORDER.index(a)-1)%5]     # 誰剋 a

# ---------- 首頁 ----------
CR=['神山','卡皇','榮船長','發哥','小電','記憶姊']
home_css='''
.hero{display:grid;grid-template-columns:auto 1fr;gap:48px;align-items:center;padding:28px 0 6px}
.stage video{display:block;height:min(70vh,620px);width:auto;max-width:100%;aspect-ratio:540/1008;object-fit:cover;border-radius:22px;border:3px solid var(--gold);background:#120a24;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.q{font-size:clamp(30px,4.6vw,52px);font-weight:900;line-height:1.2;margin:0 0 12px}.q b{color:var(--gold)}
.hero .cta{margin:20px 0 12px}.tags{display:flex;gap:6px;flex-wrap:wrap}.tags span{font-size:14px;font-weight:700;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:2px 12px;color:#E6DDFB}
.lead{color:var(--lav);font-size:18px;margin:0}
.shots{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.shots figure{margin:0;text-align:center}.shots img{width:100%;height:auto;display:block;border-radius:16px;border:2px solid var(--line)}.shots figcaption{color:var(--lav);font-size:15px;margin-top:4px}
.six{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin:14px 0}.six a{background:radial-gradient(circle at 50% 40%,#4A3489,#231742 72%);border:1px solid var(--line);border-radius:16px;padding:10px 6px 8px;text-align:center;color:#fff;font-weight:800;text-decoration:none}.six img{height:118px;width:100%;object-fit:contain;display:block}.six small{display:block;color:var(--lav);font-weight:500;font-size:13px}
.trust{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.trust div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;font-size:15px;color:var(--lav)}.trust b{display:block;color:#fff;font-size:17px}
.sticky{display:none}
.stage{position:relative}.foe{position:absolute;right:-46px;top:-22px;width:190px;animation:fly 3.6s ease-in-out infinite}.foe img{width:100%;height:auto;display:block;filter:drop-shadow(0 8px 14px rgba(0,0,0,.6))}
.say{position:absolute;right:92%;top:4px;background:#fff;color:#1A1420;font-weight:900;font-size:16px;white-space:nowrap;border-radius:14px;padding:5px 12px;border:3px solid #1A1420}.say:after{content:"";position:absolute;right:12px;bottom:-10px;border:6px solid transparent;border-top-color:#1A1420}
@keyframes fly{50%{transform:translate(-6px,9px) rotate(-3deg)}}@media(prefers-reduced-motion:reduce){.foe{animation:none}}
.vB,.ad .vA,.ad .foe{display:none}.ad .vB{display:inline}
.sub{color:var(--lav);margin:-4px 0 14px}
.want{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}.want a{position:relative;background:linear-gradient(#F6E3B4,#E3C482);color:#3A2412;border:3px solid #5B3A1C;border-radius:8px;padding:8px 6px 10px;text-align:center;text-decoration:none;box-shadow:0 6px 14px rgba(0,0,0,.45)}.want .r0{transform:rotate(-1.4deg)}.want .r1{transform:rotate(1.2deg)}
.want i{display:block;font-style:normal;font-weight:900;font-size:22px;letter-spacing:.3em;text-indent:.3em;color:#B3201E;line-height:1.2}.want img{width:100%;height:120px;object-fit:contain;display:block}.want b{display:block;font-size:17px;line-height:1.3;margin-top:4px}.want small{font-size:14px;color:#6B4522;font-weight:700}
@media(max-width:760px){.top.home,.tabbar.home{display:none}body{padding-bottom:84px}
.hero{display:flex;flex-direction:column;gap:0;padding:10px 0 0;text-align:center}.hero>div{width:100%}.hero .txt{display:contents}.q{order:-1;font-size:clamp(24px,7.2vw,32px);margin:0;line-height:1.25}
.stage{margin:14px auto 0;width:fit-content!important}.stage video{height:min(54vh,600px)}.foe{width:132px;right:-46px;top:-20px}.say{font-size:14px;padding:3px 9px;right:88%}.want{grid-template-columns:1fr 1fr;gap:12px}.want img{height:112px}.hero .cta{margin:14px auto 6px;width:100%;font-size:clamp(18px,5.4vw,22px)}.tags{justify-content:center;order:3;margin-top:4px}.tags span{font-size:13px;padding:2px 10px}.lead{order:4;font-size:16px;text-align:left;margin-top:16px}
.shots{grid-template-columns:1fr 1fr;gap:10px}.six{grid-template-columns:repeat(3,1fr)}.six img{height:96px}.trust{grid-template-columns:1fr 1fr}
.sticky{position:fixed;left:0;right:0;bottom:0;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(16,8,30,.96) 35%);display:flex;justify-content:center;transform:translateY(120%);transition:transform .25s;z-index:10}.sticky.on{transform:none}.sticky .cta{margin:0;width:100%}}
'''
MORE={'practice':('img/p1.webp','轉珠練習','不用下載，網頁上直接轉，還能看電腦示範'),'characters':('img/c20.webp','角色圖鑑',f'{NC} 位角色的技能和龍頭技'),'guide':('img/b06.webp','攻略',f'新手怎麼玩、第 1～{OPEN} 章魔王怎麼打'),'taigu-crash':('img/b05.webp','台股崩盤歷史','12 次股災，跌多少、多久漲回來')}
def more(cur):
  up=UP(cur)
  return '<div class="more">'+''.join(f'<a href="{link(cur,k)}"><img src="{up}{v[0]}" alt="" width="72" height="72" loading="lazy"><span><b>{v[1]}</b><span>{v[2]}</span></span></a>' for k,v in MORE.items() if k!=cur.split('/')[0])+'</div>'
faq=[('要錢嗎？','免費下載，遊戲裡沒有廣告。想買鑽石或通行證可以自己選，不買也能玩。'),
('不懂股票可以玩嗎？','可以。會把三顆同色的珠子排在一起就會玩，劇情會順便用白話講台股發生過什麼事。'),
('有 Android 版嗎？','有！iPhone 和 Android 都能免費下載：iPhone 到 App Store、Android 到 Google Play 搜尋「韭菜轉珠」。'),
('抽卡機率是多少？','一般卡池抽到六星角色的機率是 3%，最多 50 抽一定會有一位。打贏第一關另外送免費十連，保證有一位六星。每個卡池的機率在遊戲裡都看得到。'),
('換手機進度會不見嗎？','不會。在設定裡綁定帳號，或記下引繼碼和密碼，新手機就能接著玩。'),
('是投資建議嗎？','不是。遊戲裡的公司都用暱稱，角色能力和真實股價無關。')]
BOSS={f['ch']+1:f['n'] for f in D['foes']}
WANT=[(2,'1990 萬點崩盤'),(3,'2000 網路泡沫'),(4,'2008 金融海嘯'),(5,'2020 疫情熔斷'),(8,'2025 關稅風暴'),(10,'空軍總部・大頭目')]
# 從臉書廣告（?src=fb…）進來的人看 vB＝原本那版，其他人看 vA＝打空軍版（David 12/25：不要動廣告、公開網頁可以寫空軍）
home=f'''<script>if(/[?&]src=fb/.test(location.search))document.documentElement.classList.add('ad')</script><div class="hero"><div class="stage"><video src="play3.mp4?v=1" poster="play3.webp?v=1" autoplay muted loop playsinline preload="auto" aria-label="遊戲實際畫面：拖珠子消除、連擊、打倒魔王"></video><div class="foe"><span class="say">今天也要跌停！</span><img src="img/b06.webp" alt="韭菜轉珠魔王：開飛機的空軍總司令" width="360" height="330"></div></div>
<div class="txt"><h1 class="q"><span class="vA">空軍又來了，<br><b>把牠們轉下來！</b></span><span class="vB">這盤珠子，你能轉<b>幾連</b>？</span></h1>
<p class="lead">《韭菜轉珠》是台股題材的轉珠 RPG 手遊。拖一顆珠子，三顆同色就消掉，一回合連越多，打得越痛。台灣50 變成一隻隻角色，<span class="vA">陪你打倒一路作空台股的空軍。</span><span class="vB">從 1990 萬點崩盤一路打到 AI 行情。</span></p>
<a class="cta" id="cta1" data-goatcounter-click="leekpuzzle-download-top" href="{app('lp_web')}"><img src="icon.webp" alt="" width="34" height="34">韭菜轉珠・免費下載</a>
<a class="cta gp" id="gp1" data-goatcounter-click="leekpuzzle-download-play-top" href="https://play.google.com/store/apps/details?id=com.leekpuzzle.game"><img src="icon.webp" alt="" width="34" height="34">韭菜轉珠・免費下載</a>
<div class="tags"><span>iPhone・Android 免費</span><span>遊戲裡沒有廣告</span><span>一關 1～2 分鐘</span></div></div></div>
<section class="vA"><h2>空軍通緝榜</h2>
<p class="sub">台股每次大跌，都有牠們在搞鬼。以前只能看著跌，這次換你打回去。</p>
<div class="want">'''+''.join(f'<a href="{link("","guide")}#ch{i}" class="r{i%3}"><i>通緝</i><img src="img/b{i:02d}.webp" alt="韭菜轉珠第 {i} 章魔王 {BOSS[i]}" loading="lazy"><b>{BOSS[i]}</b><small>{t}</small></a>' for i,t in WANT)+f'''</div></section>
<h2>每一章，換一個世界</h2>
<div class="shots">'''+''.join(f'<figure><img src="{f}.webp" alt="韭菜轉珠遊戲畫面：{a}" width="443" height="960" loading="lazy"><figcaption>{a}</figcaption></figure>' for f,a in [('sc1','機房'),('sc2','港口'),('sc3','工廠'),('sc4','每章都有魔王')])+f'''</div>
<h2>{NC} 位角色，你認得出幾位？</h2>
<div class="six">'''+''.join(f'<a href="{link("","characters")}#{CARD[n]["img"]}"><img src="img/{CARD[n]["img"]}.webp" alt="韭菜轉珠角色 {n}" loading="lazy">{n}<small>{CARD[n]["tag"]}</small></a>' for n in CR)+f'''</div>
<h2>先看看、先練練</h2>
{more('')}
<h2>可以放心玩</h2>
<div class="trust"><div><b>遊戲裡沒有廣告</b>專心轉珠，不被打斷</div><div><b>機率全公開</b>角色出現機率和保底寫在遊戲裡</div><div><b>可以換手機</b>引繼碼或帳號綁定，進度不怕不見</div><div><b>未成年保護</b>未滿 18 歲儲值需家長同意</div></div>
<h2>常見問題</h2>
<div class="card">'''+''.join(f'<p><b>{q}</b><br>{a}</p>' for q,a in faq)+f'''</div>
<a class="cta" id="cta2" data-goatcounter-click="leekpuzzle-download-bottom" href="{app('lp_web')}"><img src="icon.webp" alt="" width="34" height="34">韭菜轉珠・免費下載</a>
<a class="cta gp" id="gp2" data-goatcounter-click="leekpuzzle-download-play-bottom" href="https://play.google.com/store/apps/details?id=com.leekpuzzle.game"><img src="icon.webp" alt="" width="34" height="34">韭菜轉珠・免費下載</a>
<div class="sticky" id="sticky"><a class="cta" id="stA" data-goatcounter-click="leekpuzzle-download-sticky" href="{app('lp_web')}">App Store 免費下載</a><a class="cta gp" id="stG" data-goatcounter-click="leekpuzzle-download-play-sticky" href="https://play.google.com/store/apps/details?id=com.leekpuzzle.game">Google Play 免費下載</a></div>'''
home_js='''<script>
(function(){var q=new URLSearchParams(location.search).get('src')||'web';var ct='lp_'+q.replace(/[^a-z0-9]/gi,'').slice(0,20);document.querySelectorAll('a[href*="apps.apple.com"]').forEach(function(a){a.href='https://apps.apple.com/tw/app/id6838192082?pt=129766516&ct='+ct+'&mt=8';});})();
var st=document.getElementById('sticky'),_A=document.documentElement.classList.contains('isA'),c1=document.getElementById(_A?'gp1':'cta1'),c2=document.getElementById(_A?'gp2':'cta2');
setInterval(function(){var v=function(x){var r=x.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};st.classList.toggle('on',!v(c1)&&!v(c2))},400);
</script>'''
page('','韭菜轉珠｜台股題材轉珠 RPG 手遊，iPhone、Android 免費下載','韭菜轉珠是台股題材的轉珠 RPG 手遊：三顆同色就消、連越多打越痛，台灣50 變成角色，從萬點崩盤打到 AI 行情。iPhone、Android 免費下載，遊戲裡沒有廣告。',home,home_css,home_js,og='韭菜轉珠｜這盤珠子，你能轉幾連？',barcls='home',
 ld=[{"@context":"https://schema.org","@type":["VideoGame","MobileApplication"],"name":"韭菜轉珠","url":SITE,"image":SITE+"og.jpg","description":"台股題材的轉珠 RPG 手遊","inLanguage":"zh-Hant-TW","genre":["轉珠","益智","角色扮演"],"gamePlatform":["iOS","Android"],"operatingSystem":"iOS, Android","applicationCategory":"GameApplication","author":{"@type":"Organization","name":"思潮行者工作室","url":"https://smartlife1210-ship-it.github.io/"},"installUrl":"https://apps.apple.com/tw/app/id6838192082","offers":{"@type":"Offer","price":"0","priceCurrency":"TWD"}}])

# ---------- 轉珠練習 ----------
def mini(rows,path=None,hl=()):
  S=44; R=len(rows); C=len(rows[0]); K={'s':'semi','e':'elec','c':'comm','t':'trad','f':'fin','h':'heal'}; o=''
  for r in range(R):
    for c in range(C):
      o+=f'<rect x="{c*S}" y="{r*S}" width="{S}" height="{S}" fill="{"#221746" if (r+c)%2==0 else "#1B1238"}"/>'
      if (r,c) in hl: o+=f'<rect x="{c*S+1.5}" y="{r*S+1.5}" width="{S-3}" height="{S-3}" rx="8" fill="#FFD24A33" stroke="#FFD24A" stroke-width="2.5"/>'
      k=rows[r][c]
      if k in K: o+=f'<g transform="translate({c*S+S/2},{r*S+S/2}) scale(.41)">{D["runes"][K[k]]}</g>'
  if path:
    pts=' '.join(f'{c*S+S/2},{r*S+S/2}' for r,c in path); (r0,c0),(r1,c1)=path[-2:]
    dx,dy=c1-c0,r1-r0; x,y=c1*S+S/2+dx*8,r1*S+S/2+dy*8
    o+=f'<polyline points="{pts}" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><polyline points="{pts}" fill="none" stroke="#E0303A" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"/><path d="M{x},{y}L{x-dx*13-dy*8},{y-dy*13-dx*8}L{x-dx*13+dy*8},{y-dy*13+dx*8}Z" fill="#E0303A" stroke="#fff" stroke-width="2"/>'
  return f'<svg viewBox="0 0 {C*S} {R*S}" role="img" aria-label="轉珠示意圖">{o}</svg>'
pr_css='''
.pt{display:grid;grid-template-columns:minmax(0,560px) 1fr;gap:28px;align-items:start}
.bw{border:3px solid var(--gold);border-radius:18px;overflow:hidden;background:#120a24}
#bd{display:block;width:100%;aspect-ratio:6/5;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#tw{height:8px;background:#0c0618;visibility:hidden}#tb{height:100%;background:var(--red);transform-origin:left}
.ms{text-align:center;padding:10px 8px 0;min-height:66px}.ms b{display:block;font-size:21px;line-height:1.35}.ms span{color:var(--lav);font-size:16px}
.bt{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px}.bt button,.op button{font:inherit;font-weight:800;color:#fff;background:var(--card2);border:2px solid var(--line);border-radius:14px;min-height:50px;padding:6px 8px;cursor:pointer}
.bt #ag{background:var(--gold);border-color:#fff;color:var(--ink)}.bt #dm{background:var(--red);border-color:var(--gold)}
.op{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}.op button{font-weight:500;font-size:15px;min-height:44px;padding:4px 14px;color:var(--lav)}.op b{color:#fff}
.op .best{margin-left:auto;align-self:center;color:var(--lav);font-size:15px}.op .best b{color:var(--gold);font-size:19px}
.side h2{margin-top:0}.side ol{padding-left:1.3em;margin:8px 0}.side li{margin:6px 0}
.tip{display:grid;grid-template-columns:1fr 1fr;gap:14px}.tip .card{margin:0}.pair{display:flex;align-items:center;gap:10px;margin-top:10px}.pair svg{flex:1;max-width:176px;height:auto;border-radius:10px;display:block}.pair i{font-style:normal;color:var(--gold);font-weight:900;font-size:22px}
@media(max-width:760px){h1{font-size:25px;margin-top:14px}h1+p{font-size:16px;margin-bottom:12px}.pt{display:block}.side{margin-top:30px}.tip{grid-template-columns:1fr}.bt button{font-size:16px;padding:6px 2px}}
'''
RJ=json.dumps([f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -48 96 96" width="192" height="192">{D["runes"][k]}</svg>' for k in ['semi','elec','comm','trad','fin','heal']],ensure_ascii=False)
prac=f'''<h1>轉珠練習：網頁直接轉，不用下載</h1>
<p>按住一顆珠子拖著走，放開後三顆同色排成一直線就會消。可以慢慢轉，也可以看電腦示範。</p>
<div class="pt"><div><div class="bw"><canvas id="bd" aria-label="6 乘 5 轉珠盤面"></canvas><div id="tw"><div id="tb"></div></div></div>
<div class="ms" aria-live="polite"><b id="m1"></b><span id="m2"></span></div>
<div class="bt"><button id="dm">看電腦示範</button><button id="ag">同一盤再試</button><button id="nw">換一盤</button></div>
<div class="op"><button id="lim" data-v="0">時間：<b>不限時間</b></button><button id="sky">天上掉珠子：<b>關</b></button><span class="best">最高 <b id="bs">–</b> 連</span></div></div>
<div class="side"><h2>三步練出 5 連</h2><ol><li><b>先不限時間。</b>同一盤一直按「同一盤再試」，轉到滿意為止。</li><li><b>看電腦示範，再照著走。</b>注意它先排哪一邊、在哪裡轉彎。</li><li><b>改成 5 秒。</b>跟遊戲裡一樣的時間，先求穩穩 3 連，再加到 5 連。</li></ol>
<div class="card"><b>這盤最多幾連怎麼算？</b><br>每種顏色的數量除以 3、去掉小數，再全部加起來。盤面是 6×5 共 30 顆，不靠天上掉珠子，最多就是 10 連。</div></div></div>
<h2>轉珠技巧：四個最好用的觀念</h2>
<div class="tip">
<div class="card"><h3>① 你拖過去，旁邊的珠會往回退一格</h3>轉珠其實就是「換位置」。你走到哪一格，那一格的珠就退到你剛剛的位置。想讓一顆珠往上，就從它上面往下走。<div class="pair">{mini(['ssef','fcst'],[(0,2),(1,2)],[(1,2)])}<i>→</i>{mini(['sssf','fcet'],None,[(0,0),(0,1),(0,2)])}</div></div>
<div class="card"><h3>② 找「只差一顆」的地方</h3>中間缺一顆、那顆就在隔壁，走一步就湊成三連。先把這種地方找出來，路線自然就有了。<div class="pair">{mini(['cfte','ecfs','ctsf'],[(1,0),(1,1)],[(0,0),(1,1),(2,0)])}<i>→</i>{mini(['cfte','cefs','ctsf'],None,[(0,0),(1,0),(2,0)])}</div></div>
<div class="card"><h3>③ 直的比橫的好排</h3>直排只佔一欄，六欄可以各排各的，也比較不會弄亂已經排好的珠。兩種顏色上下疊著，一欄就有機會變兩連。<div class="pair">{mini(['sfet','sfet','sfet'],None,[(r,c) for r in range(3) for c in range(4)])}</div></div>
<div class="card"><h3>④ 從角落開始，最後才回中間</h3>先把最邊邊的排好就不要再碰，把空間留在中間轉彎。最怕的是排到最後，手上的珠子經過已經排好的地方。<div class="pair">{mini(['ss.c','s..c','...c'],[(0,2),(1,2),(1,1),(2,1),(2,2)],[(0,0),(0,1),(1,0),(0,3),(1,3),(2,3)])}</div></div>
</div>
<h2>進階：不只比連擊，形狀也有用</h2>
<table><tr><th>怎麼消</th><th>在《韭菜轉珠》裡的效果</th></tr>
<tr><td>一次消 5 顆以上</td><td>從打一隻變成打全部敵人</td></tr>
<tr><td>排成十字</td><td>那個產業的傷害 ×1.5，還能破「黃金交叉盾」</td></tr>
<tr><td>橫的一整排 6 顆</td><td>那個產業接下來 2 回合攻擊 ×1.3</td></tr>
<tr><td>10 連以上</td><td>「漲停」，傷害再 ×2</td></tr></table>
{get('practice','手感有了？拿去打魔王','同樣的盤面，換成真的角色和真的敵人。打贏第一關送免費十連。','practice')}
<h2>接著看</h2>{more('practice')}'''
page('practice','轉珠練習｜網頁版轉珠模擬器，免下載直接玩，可看電腦示範','免下載的網頁轉珠練習：6×5 盤面、同一盤可以一直重試、看電腦示範怎麼轉，還能限時 5 秒。附四個轉珠技巧圖解，新手也能練出 5 連。',prac,pr_css,f'<script>var RUNES={RJ};</script>\n<script>\n{JS}</script>',og='轉珠練習：這盤你能轉幾連？',
 ld=[{"@context":"https://schema.org","@type":"WebApplication","name":"轉珠練習","url":SITE+"practice/","applicationCategory":"GameApplication","operatingSystem":"Any","inLanguage":"zh-Hant-TW","offers":{"@type":"Offer","price":"0","priceCurrency":"TWD"}}])

# ---------- 角色圖鑑 ----------
ch_css='''
.flt{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px}.flt a{display:flex;align-items:center;gap:7px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:6px 14px 6px 8px;color:#fff;font-weight:700;text-decoration:none}.flt small{color:var(--lav);font-weight:500}
h2 .orb{vertical-align:-7px;margin-right:8px}
.gr{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.ch{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--c);border-radius:16px;padding:0 14px 12px;scroll-margin-top:76px}
.ch .im{height:180px;margin:0 -14px;background:radial-gradient(circle at 50% 55%,color-mix(in srgb,var(--c) 45%,#231742),#1B1236 74%);display:flex;align-items:center;justify-content:center}.ch img{max-height:172px;width:auto;height:auto;max-width:92%}
.ch h3{display:flex;align-items:baseline;gap:8px;margin:10px 0 2px;font-size:21px}.ch h3 small{font-size:14px;color:var(--lav);font-weight:500}.ch dl{margin:0;font-size:15px;line-height:1.55}.ch dt{color:var(--gold);font-weight:700;margin-top:6px}.ch dd{margin:0}.ch .ev{color:var(--lav);font-size:14px}
.new{background:#14B8A6;color:#04231F;font-size:13px;font-weight:800;border-radius:6px;padding:1px 7px}
@media(max-width:900px){.gr{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.gr{grid-template-columns:1fr}.ch{display:grid;grid-template-columns:118px 1fr;column-gap:12px;padding:0 12px 12px 0;overflow:hidden}.ch .im{margin:0;height:auto;grid-row:1/span 3;align-items:flex-start;padding-top:14px}.ch .im img{width:112px}.ch dl{grid-column:2}}
'''
def lt(s): return e(s).replace('符石','珠子')
secs=''; 
for k in ORDER:
  L=[c for c in D['cards'] if c['attr']==k]; w=ORDER[(ORDER.index(k)+1)%5]
  secs+=f'<h2 id="{k}">{svg(k,32)}{A[k]["n"]}角色（{len(L)} 位）</h2><p class="note" style="margin:0 0 12px;font-size:16px">消「{A[k]["rune"]}」時出手，打{A[k==k and w]["n"]}敵人傷害 ×2。</p><div class="gr">'
  for c in L:
    secs+=f'<article class="ch" id="{c["img"]}" style="--c:{A[k]["c"]}"><div class="im"><img src="../img/{c["img"]}.webp" alt="韭菜轉珠角色 {c["n"]}（{c["tag"]}）" width="{c["sz"][0]}" height="{c["sz"][1]}" loading="lazy"></div><h3>{c["n"]}<small>{c["tag"]}</small>{"<span class=new>新股上市</span>" if c["np"] else ""}</h3><p class="ev" style="margin:0">進化：{" → ".join(e(v) for v in c["ver"])}</p><dl><dt>當龍頭時</dt><dd>{lt(c["lead"])}</dd><dt>技能「{e(c["act"]["n"])}」・{c["act"]["cd"]} 回合</dt><dd>{lt(c["act"]["d"])}</dd><dt>同隊加成</dt><dd>{lt(c["team"]["d"])}</dd></dl></article>'
  secs+='</div>'
chars=f'''<h1>韭菜轉珠角色圖鑑：{NC} 位角色技能一覽</h1>
<p>台灣50 和幾家國外大公司變成角色，全部用暱稱。每位都有四段進化，下面的圖是最後一段的樣子。</p>
<nav class="flt" aria-label="產業">'''+''.join(f'<a href="#{k}">{svg(k,28)}{A[k]["n"]}<small>{sum(c["attr"]==k for c in D["cards"])} 位</small></a>' for k in ORDER)+f'''</nav>
<div class="card"><b>三個名詞先看懂</b><br><b>龍頭</b>：隊伍第一位，他的「龍頭技」整場都有效。<br><b>技能</b>：每過一回合倒數 1，數到 0 就能按。表裡寫的是還沒縮短前的回合數。<br><b>同隊加成</b>：指定的角色都在隊上時才有。</div>
{secs}
{get('characters','想要哪一位？','打贏第一關送免費十連，保證有一位六星角色。','characters')}
<h2>接著看</h2>{more('characters')}'''
page('characters',f'韭菜轉珠角色圖鑑｜{NC} 位角色的技能、龍頭技、進化一覽',f'韭菜轉珠全部 {NC} 位角色：神山、發哥、海哥、記憶姊、卡皇……依半導體、電子、通訊、傳產、金融分類，龍頭技、技能、同隊加成和進化一頁看完。',chars,ch_css)

# ---------- 攻略 ----------
gd_css='''
.cy{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;font-weight:800;font-size:18px}.cy span{display:flex;align-items:center;gap:6px}.cy i{font-style:normal;color:var(--gold)}
.bs{display:grid;grid-template-columns:170px 1fr;gap:18px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 18px;margin:12px 0;scroll-margin-top:76px}.bs>img{width:170px;height:160px;object-fit:contain}
.bs h3{font-size:21px;margin:0}.bs h3 small{color:var(--lav);font-size:15px;font-weight:500;margin-left:6px}.bs p{margin:6px 0 0}.bs .w{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px;color:var(--lav)}.bs .w b{color:#fff}.bs .w .orb{vertical-align:-6px}
.toc{columns:2;padding-left:1.4em;margin:0}.toc li{margin:3px 0;break-inside:avoid}
@media(max-width:760px){.bs{grid-template-columns:96px 1fr;gap:12px;padding:12px;align-items:start}.bs>img{width:96px;height:96px}.bs p{grid-column:1/-1}.bs .bd{display:contents}.bs .hd{align-self:center}.toc{columns:1}}
'''
G=[ # (機制怎麼玩, 魔王怎麼打)
('量縮護盾：一回合不到 4 連，只打得出兩成傷害。','先練到穩穩 4 連再來。牠在你血量低於 30% 時攻擊會變 3 倍，紅包珠要留著補血，不要拖到殘血。'),
('敵人開始會「恐慌賣壓」，一回合連打兩下。','看到牠快出手，先把血補滿，或放能讓敵人不能動的技能。'),
('「法說會利空」：整場擋住一個產業，打牠只剩一成傷害。這隻擋的是金融。','金融角色先換下來，改帶電子。'),
('敵人會「撐盤」，每回合回 6% 的血。','慢慢磨會一直被補回去。把技能留著，在同一回合一口氣打完。'),
('「熔斷」：全隊技能封住 1 回合。','不要等牠封了才想放技能，倒數到了就先用。被封的時候多消紅包珠撐過去。'),
('前面學過的招式，牠一次全用上。','先練到穩穩 5 連，不到 5 連幾乎打不動。隊伍主力不要放傳產，會被牠整場擋住。'),
('風口新聞：每回合點名一個產業，那個產業攻擊 ×2，其他 ×0.5。','帶 3 種產業最穩，點到誰就多消誰的珠子。通訊本來剋牠，但牠會整場擋住通訊，不要帶。'),
('關稅牆：每隻敵人擋一個產業，傷害剩 3 成，每 2 回合換一次。','血量剩一半會加徵關稅，多擋一個產業。放大絕前先看牆上寫什麼。'),
('指數衝關：連擊越多，指數漲越多，衝過 30,000 點後 2 回合攻擊 ×2。','攻擊技能留到衝關成功那 2 回合一起放。血量剩一半時牠會砸盤，把指數拉下來。'),
('歷史重演：前面的風口新聞、關稅牆、指數衝關輪流出現。','血量剩一半會三個一起上。終章裡「新股上市」角色攻擊 ×1.3，有的話帶一位。'),
('製程微縮：每打倒一波，盤面從 6×5 變 7×6，再變 8×7。','珠子變多，連擊更好湊。魔王血量剩一半時盤面會再變一次，記得重新看盤。'),
('流片：一回合 4 連以上，設計進度 +1；滿 3 格後，下一回合攻擊 ×3。','算好 ×3 那回合再放技能。血量剩一半會「再改一版」，之後要 5 連才算進度。'),
('報價循環：谷底、回升、高峰、下跌輪流，高峰時攻擊 ×2，谷底時回血 ×2。','谷底和下跌時打的連擊會存成庫存，到高峰一次放出來。低檔先補血，高檔再衝。'),
('3D 堆疊：每回合消到指定的顏色就疊一層，每層攻擊 +30%，疊滿 4 層是 ×2.5。','血條分成 4 題，只帶一種產業過不了。牠還會倒數砸大鐵球，疊滿 4 層能擋掉一半。')]
QN={'c':lambda v:f'{v} 連以上','t':lambda v:f'消 {v} 種顏色','x':lambda v:'排出十字','a':lambda v:'只吃'+'、'.join(A[a]['n'] for a in v)}
B={f['ch']:f for f in D['foes']}; bs=''
for i in range(OPEN):
  c=D['chapters'][i]; f=B[i]; w=beats(f['attr']); q=''; r=f.get('resist')
  wk='' if r==w else f'<span>帶 {svg(w,22)} <b>{A[w]["n"]}</b> 傷害 ×2</span>'
  if r: wk+=f'<span>擋住 {svg(r,22)} <b>{A[r]["n"]}</b></span>'
  if '量縮' in f['sk']: wk+=f'<span>要 <b>{f.get("quiet") or 4} 連</b>才打得動</span>'
  if f.get('ph'): q='<p><b>考題依序是：</b>'+' → '.join('＋'.join(QN[k](v) for k,v in p.items()) for p in f['ph'])+'。</p>'
  bs+=f'<div class="bs" id="ch{i+1}"><img src="../img/b{i+1:02d}.webp" alt="第 {i+1} 章魔王 {f["n"]}" loading="lazy" width="{BZ[i][0]}" height="{BZ[i][1]}"><div class="bd"><div class="hd"><h3>第 {i+1} 章 {c["n"]}<small>{c["era"]}</small></h3><div class="w"><span>魔王 <b>{f["n"]}</b></span><span>{svg(f["attr"],22)} {A[f["attr"]]["n"]}</span>{wk}</div></div><p>{G[i][0]}</p><p><b>打法：</b>{G[i][1]}</p>{q}</div></div>'
guide=f'''<h1>韭菜轉珠攻略：新手怎麼玩、每章魔王怎麼打</h1>
<p>先看規則，再看你卡住的那一章。目前開放到第 {OPEN} 章，第 15 章 2027/1/1 中午 12:00 開放。</p>
<div class="card"><ol class="toc"><li><a href="#start">新手前三步</a></li><li><a href="#rule">傷害怎麼算</a></li><li><a href="#cycle">誰剋誰</a></li><li><a href="#skill">敵人招式怎麼破</a></li><li><a href="#ch1">第 1～10 章：台股歷史</a></li><li><a href="#ch11">第 11～{OPEN} 章：產業鏈</a></li></ol></div>
<h2 id="start">新手前三步</h2>
<div class="card"><p style="margin-top:0"><b>1. 先打贏 1-1。</b>馬上送免費十連，保證有一位六星角色，不用一直重抽開局。</p><p><b>2. 把六星角色放第一格。</b>第一格是龍頭，他的龍頭技整場都有效。其他人盡量挑龍頭加成得到的產業。</p><p style="margin-bottom:0"><b>3. 資金先集中升一隊。</b>五個人平均升，比只升一個人好過關。</p></div>
<p>手感還不熟的話，可以先到<a href="{link('guide','practice')}">網頁版轉珠練習</a>慢慢轉。</p>
<h2 id="rule">傷害怎麼算</h2>
<table><tr><th>你做到的</th><th>效果</th></tr>
<tr><td>每多 1 連</td><td>全隊傷害多 25%。5 連是 ×2，9 連是 ×3</td></tr>
<tr><td>10 連以上（漲停）</td><td>傷害再 ×2</td></tr>
<tr><td>一次消 5 顆以上</td><td>打全部敵人</td></tr>
<tr><td>排出十字</td><td>那個產業傷害 ×1.5</td></tr>
<tr><td>橫的一整排 6 顆</td><td>那個產業 2 回合攻擊 ×1.3</td></tr>
<tr><td>一次消 6 顆紅包珠</td><td>大回血，並解除負面狀態</td></tr></table>
<h2 id="cycle">誰剋誰</h2>
<div class="card"><div class="cy">'''+'<i>→</i>'.join(f'<span>{svg(k,32)}{A[k]["n"]}</span>' for k in ORDER+['semi'])+f'''</div><p style="text-align:center;margin:10px 0 0">箭頭前面剋後面，傷害 ×2；反過來打只剩一半。</p></div>
<h2 id="skill">敵人招式怎麼破</h2>
<table><tr><th>招式</th><th>會怎樣</th><th>怎麼辦</th></tr>
<tr><td class="num">量縮</td><td>連擊不夠，傷害只剩兩成</td><td>先求連擊數，不要求大顆</td></tr>
<tr><td class="num">處置股</td><td>下回合轉珠只剩 3 秒</td><td>手指放上去之前先想好路線</td></tr>
<tr><td class="num">跌停鎖死</td><td>幾顆珠子不能拿起來</td><td>從別的珠子開始拖</td></tr>
<tr><td class="num">黃金交叉盾</td><td>一般攻擊只剩四分之一</td><td>排一次十字就破，技能傷害不受影響</td></tr>
<tr><td class="num">零股</td><td>打多痛都只扣 1 滴</td><td>多連擊、打全體，靠次數</td></tr>
<tr><td class="num">漲跌幅</td><td>一回合最多掉一半的血</td><td>不用一次放完技能，分兩回合打</td></tr>
<tr><td class="num">考題</td><td>沒做到題目，幾乎沒傷害</td><td>出戰前看「關卡情報」，照題目換隊伍</td></tr></table>
<h2>第一部：台股歷史（第 1～10 章）</h2>'''+bs.split('<div class="bs" id="ch11">')[0]+f'''<p>想知道當年真的跌了多少？看<a href="{link('guide','taigu-crash')}">台股崩盤歷史</a>。</p><h2>第二部：產業鏈（第 11～{OPEN} 章）</h2><div class="bs" id="ch11">'''+bs.split('<div class="bs" id="ch11">')[1]+f'''
{get('guide','看完了，換你打','一關大約 1～2 分鐘，先從 1-1 開始。','guide')}
<h2>接著看</h2>{more('guide')}'''
page('guide',f'韭菜轉珠攻略｜新手怎麼玩、屬性相剋、第 1～{OPEN} 章魔王打法',f'韭菜轉珠攻略：新手前三步、連擊傷害怎麼算、五個產業誰剋誰、敵人招式怎麼破，第 1～{OPEN} 章每個魔王的弱點和打法。',guide,gd_css)

exec(open(f'{HERE}/crash.py').read())

# 練習頁的小圖：三顆珠子
import cairosvg,io
P1=('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">'+''.join(f'<g transform="translate({x},{y}) scale({s})">{D["runes"][k]}</g>' for k,x,y,s in [('elec',58,60,1.05),('comm',142,60,1.05),('fin',100,135,1.15)])+'</svg>')
Image.open(io.BytesIO(cairosvg.svg2png(bytestring=P1.encode(),output_width=200))).save(os.path.join(OUT,'img','p1.webp'),quality=88)
open(os.path.join(OUT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{SITE}{t+"/" if t else ""}</loc><lastmod>{ISO}</lastmod></url>\n' for t in [x for x,_ in TABS]+['taigu-crash/top10'])+'</urlset>\n')
print('完成',OUT,sum(os.path.getsize(os.path.join(r,f)) for r,_,fs in os.walk(os.path.join(OUT,'img')) for f in fs)//1024,'KB 圖')
