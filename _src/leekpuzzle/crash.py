# ---------- 股災：崩盤歷史＋最大跌點排行（build.py 會讀這個檔）----------
# 數字都是加權指數「收盤」，來源：臺灣證券交易所每日收盤。有新的大跌日，改 DROP／GAIN／PCT 和 2026 那段。
import asyncio
UPD='2026/12/24'; CLOSE='38,040.02'
os.makedirs(os.path.join(OUT,'taigu-crash','top10'),exist_ok=True)
if not os.path.exists(os.path.join(OUT,'taigu-crash','og.jpg')) or '--chart' in sys.argv:
  import subprocess; subprocess.run([sys.executable,'chart.py',os.path.join(OUT,'taigu-crash')],cwd=HERE,check=True)
# id, 年, 名稱, 高點日, 高點, 低點日, 低點, 跌幅, 多久漲回來, 內文, 遊戲章節
X=[('1988','1988','證所稅風暴','1988/9/24','8,789.78','1988/10/21','5,615.33',36.1,'約 9 個月',
 ['財政部宣布隔年元旦起恢復課徵證券交易所得稅。消息一出，大家搶著賣、卻沒有人買，台股連續 19 個交易日幾乎「無量下跌」，也就是想賣都賣不掉。','後來政策鬆動，指數在 1989 年 6 月站上一萬點，再往上就是下一場更大的泡沫。'],0),
('1990','1990','萬點泡沫崩盤','1990/2/10','12,495.34','1990/10/1','2,560.47',79.5,'30 年 5 個月',
 ['台股史上最慘的一次。1985 年還只有六百多點，不到五年漲到 12,682 點（盤中最高），全民瘋股票，連券商營業廳都擠滿人。股價早就跟公司賺多少錢脫節。','接著資金收緊，波斯灣又爆發戰爭，短短 8 個月從 12,682 點跌到 2,485 點（盤中最低）。假設當時有 100 萬，到谷底大約只剩 20 萬。這個高點，要到 2020 年 7 月 27 日才重新站上。'],2),
('1995','1995','台海飛彈危機','1994/10/3','7,183.75','1995/8/14','4,503.37',37.3,'2 年 3 個月',
 ['1995 年 7 月起中國在台灣附近試射飛彈，加上國內接連爆發金融擠兌，指數從七千多點一路跌到 4,503 點。','隔年總統大選前後局勢緊張，但股市已經先落底，1997 年 1 月就漲回原本的高點。'],0),
('1997','1997','亞洲金融風暴','1997/8/26','10,116.84','1999/2/5','5,474.79',45.9,'2 年 6 個月',
 ['從泰國貨幣大貶開始，一路燒到整個亞洲。台股剛重返萬點就反轉，前後跌了一年半。','1999 年 2 月，中央銀行大幅調降存款準備率，政府也推出一連串救市措施，指數才止跌。'],0),
('2000','2000','網路泡沫','2000/2/17','10,202.20','2001/10/3','3,446.26',66.2,'17 年 4 個月',
 ['只要公司名字跟「網路」沾上邊，股價就能飛。泡沫破掉之後，全球科技股一起崩，台股電子股多，傷得特別重。','2000 年也是國安基金第一次進場。這次跌掉三分之二，要到 2017 年 6 月才回到原本的高點，是第二久的一次。'],3),
('2008','2008','金融海嘯','2007/10/29','9,809.88','2008/11/20','4,089.93',58.3,'7 年 6 個月',
 ['美國房貸出問題，2008 年 9 月雷曼兄弟倒閉，全世界的銀行互相不敢借錢。台股一年多跌掉將近六成，盤中最低 3,955 點。','指數 2015 年 4 月才漲回來。2008 年也常被拿來跟現在比，差別在那次是整個金融體系出事。'],4),
('2011','2011','歐債危機','2011/1/28','9,145.35','2011/12/19','6,633.33',27.47,'3 年 4 個月',
 ['希臘等國還不出債，美國的信用評等也第一次被調降。台股慢慢跌了將近一年，沒有特別驚人的單日大跌，卻磨掉很多人的耐心。'],0),
('2015','2015','全球股災','2015/4/27','9,973.12','2015/8/24','7,410.34',25.7,'2 年',
 ['台股剛摸到一萬點就回頭。中國股市泡沫破掉、人民幣又突然貶值，全球一起跌。8 月 24 日盤中一度跌到 7,203 點。'],0),
('2020','2020','新冠疫情','2020/1/14','12,179.81','2020/3/19','8,681.34',28.7,'6 個月',
 ['疫情讓全球停擺，台股兩個月就跌掉將近三成。但這也是漲回來最快的一次。','各國央行接著大量放錢，加上在家上班帶動電子業訂單，7 月 9 日就回到疫情前的高點。'],5),
('2022','2022','升息熊市','2022/1/4','18,526.35','2022/10/25','12,666.12',31.6,'2 年 1 個月',
 ['疫情時放出來的錢變成通膨，美國急速升息；俄烏戰爭又推高油價。台股從一萬八千多點跌到一萬二千多點，跌了大半年。'],0),
('2025','2025','對等關稅','2024/7/11','24,390.03','2025/4/9','17,391.76',28.7,'1 年 1 個月',
 ['這一波其實從 2024 年 7 月就開始。2024 年 8 月 5 日先跌一次 1,807 點；2025 年 4 月 7 日，美國對等關稅公布後的第一個交易日，台股單日跌 2,065.87 點、跌幅 9.70%。<b>這個跌幅到現在還是最大的。</b>','三天後的 4 月 10 日大漲 9.25%，也是史上最大單日漲幅。最慘和最瘋的一天，出現在同一個星期。'],8),
('2026','2026','AI 行情大修正','2026/10/6','49,822.55','2026/11/20','36,033.29',27.7,'還沒漲回來',
 ['2026 年 AI 熱潮把台股從兩萬八千多點推到將近五萬點。10 月 6 日創下收盤最高 49,822.55 點之後，市場開始懷疑 AI 投資賺不賺得回來，外資大賣，11 月連續重挫，國安基金第 10 次出手。','這一年也是紀錄最多的一年：史上最大單日跌點（7/17，跌 2,953.71 點）和最大單日漲點（11/24，漲 3,310.46 點）都在 2026。到 12 月 24 日收在 38,040.02 點，離高點還差 23.6%。'],0)]
BK=sorted(X,key=lambda x:-x[7])
cr_css='''
main{max-width:860px!important}.ans{background:var(--card2);border:2px solid var(--gold);border-radius:18px;padding:16px 20px;margin:4px 0 18px;font-size:18px}.ans b{color:var(--gold)}
figure.ch0{margin:16px 0 6px}figure.ch0 img{display:block;width:100%;height:auto;border-radius:16px;border:1px solid var(--line)}figcaption{color:#B3A6DC;font-size:14px;margin-top:6px}
.br{display:grid;gap:4px;margin:14px 0}.br a{display:grid;grid-template-columns:172px 1fr 116px;gap:10px;align-items:center;color:#fff;text-decoration:none;padding:4px 0;min-height:36px}.br a:hover{background:var(--card)}.br .n b{color:var(--gold);margin-right:6px}.br .bar{background:#0f0920;border-radius:8px;height:26px;overflow:hidden}.br .bar i{display:flex;align-items:center;justify-content:flex-end;height:100%;background:#2DBA66;color:#06210F;border-radius:8px;font-style:normal;font-weight:900;font-size:15px;padding-right:8px}.br .t{text-align:right;font-size:15px;color:var(--lav)}.br .hd{font-size:14px;color:#B3A6DC}
.ev{scroll-margin-top:76px}.ev h2{margin-bottom:8px}.st{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.st span{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 12px;font-size:15px;color:var(--lav);line-height:1.45}.st b{color:#fff;font-size:18px;display:block}.st .r b{color:#5EE397}
.ev p{margin:8px 0}.gm{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 14px;margin-top:12px;color:#fff;text-decoration:none;font-size:15px;line-height:1.5}.gm img{width:56px;height:56px;object-fit:contain;flex:none}.gm b{color:var(--gold)}
.rk td:first-child{font-weight:900;color:var(--gold);text-align:center}.rk .dn{color:#5EE397;font-weight:800;white-space:nowrap}.rk .up{color:#FF8B92;font-weight:800;white-space:nowrap}.rk tr.y td{background:#33215E}.src{font-size:15px;color:#B3A6DC;margin-top:30px;line-height:1.9}.src a{color:var(--lav)}
.fa h3{margin:18px 0 2px}.fa p{margin:0}
@media(max-width:560px){.st{display:grid;grid-template-columns:1fr 1fr}.br a{grid-template-columns:104px 1fr 78px;gap:8px;font-size:15px}.br .n b{display:block;line-height:1.2}.br .n{line-height:1.3;font-size:14px}.br .t{font-size:13px;line-height:1.3}.br .hd{font-size:12px}.ans{font-size:17px;padding:14px 16px}.rk{font-size:14px}.rk th,.rk td{padding:8px 6px}.rk .c4{display:none}}
'''
def ev(x):
  i,y,n,hd,h,ld,l,p,t,tx,g=x
  gm=''
  if g: gm=f'<a class="gm" href="../guide/{IDX}#ch{g}"><img src="../img/b{g:02d}.webp" alt="遊戲裡的魔王 {B[g-1]["n"]}" width="56" height="56" loading="lazy"><span>我把這次股災做成遊戲第 {g} 章，魔王是<b>「{B[g-1]["n"]}」</b>，看怎麼打 ›</span></a>'
  return f'<section class="ev" id="y{i}"><h2>{y} 年：{n}</h2><div class="st"><span>高點 {hd}<b>{h}</b></span><span>低點 {ld}<b>{l}</b></span><span class="r">最多跌<b>{p:.1f}%</b></span><span>漲回高點花了<b>{t}</b></span></div>'+''.join(f'<p>{a}</p>' for a in tx)+gm+'</section>'
bars='<div class="br"><a class="hd" style="pointer-events:none"><span>哪一次</span><span>從高點最多跌多少</span><span class="t">多久漲回來</span></a>'+''.join(f'<a href="#y{x[0]}"><span class="n"><b>{x[1]}</b>{x[2]}</span><span class="bar"><i style="width:{x[7]/79.5*100:.0f}%">{x[7]:.0f}%</i></span><span class="t">{x[8]}</span></a>' for x in BK)+'</div>'
FQ=[('台股史上最大跌點是多少？',f'收盤最大跌點是 2026 年 7 月 17 日的 2,953.71 點，跌幅 6.47%。但跌幅最大的一天是 2025 年 4 月 7 日，跌 9.70%。完整排行看<a href="top10/{IDX}">台股最大跌點排行</a>。'),
('1990 年台股為什麼崩盤？','漲太多、借太多。指數五年漲了將近二十倍，股價和公司獲利早就脫節；資金一收緊、波斯灣又爆發戰爭，想賣的人遠比想買的人多，8 個月就跌掉八成。'),
('台股跌太多會熔斷、停止交易嗎？','大盤不會。台股個股每天最多漲跌 10%，等於已經有煞車。個股盤中瞬間波動超過 3.5% 時，會暫緩撮合 2 分鐘。美股沒有漲跌幅限制，所以才需要大盤熔斷。'),
('國安基金是什麼？進場過幾次？','政府用來穩定股市的基金，2000 年成立，最多可以動用 5,000 億元。到 2026 年 11 月為止，總共決議進場 10 次；已經結束的 9 次裡，有 8 次最後是賺錢的，只有 2000 年 3 月那次虧損。'),
('台股崩盤前有什麼前兆？','沒有一個指標可以準確預測。回頭看，大跌之前常見幾件事：短時間漲很兇、很多人借錢買股票，然後突然來一個大家沒想到的壞消息。但這些事出現時，也不一定馬上會跌。')]
hist=f'''<h1>台股崩盤歷史：12 次股災，跌多少、多久漲回來？</h1>
<p>從 1988 年證所稅到 2026 年 AI 大修正，每次高點、低點、原因和漲回來的時間，一頁看完。資料到 {UPD} 收盤。</p>
<div class="ans">跌最深的是 <b>1990 年，跌掉八成</b>，等了 30 年才回到原本的高點。漲回來最快的是 <b>2020 年疫情，只花半年</b>。單日跌最多點是 <b>2026/7/17，跌 2,953 點</b>。</div>
<figure class="ch0"><picture><source media="(max-width:640px)" srcset="taiex-crash-chart-m.webp" width="780" height="860"><img src="taiex-crash-chart.webp" width="1400" height="700" alt="台股歷年股災圖：1990 到 2026 年加權指數走勢，標出每次崩盤的谷底和跌幅"></picture><figcaption>台股歷年股災圖（1990～2026）。左邊刻度每往上一格是漲一倍，這樣早年和現在的跌幅才能公平比較。</figcaption></figure>
<h2>哪一次跌最慘？多久漲回來？</h2>{bars}
<p class="note">用收盤指數計算，不含股利。1988 年只算到 10 月 21 日那段連續下跌，隔年初還有更低點。點一下可以看那一年的故事。</p>
{''.join(ev(x) for x in X)}
<h2>這幾天也很有名</h2>
<table><tr><th>日期</th><th>跌多少</th><th>發生什麼事</th></tr>
<tr><td class="num">2004/3/22</td><td class="num">455 點<br>6.68%</td><td>319 槍擊案和總統大選後的第一個交易日</td></tr>
<tr><td class="num">2018/10/11</td><td class="num">660 點<br>6.31%</td><td>國慶連假後補跌，美股前一晚大跌、美債殖利率飆高</td></tr>
<tr><td class="num">2024/8/5</td><td class="num">1,807 點<br>8.35%</td><td>擔心美國衰退，加上日圓借錢投資的資金撤退</td></tr>
<tr><td class="num">2026/7/17</td><td class="num">2,953 點<br>6.47%</td><td>台積電展望不如預期，外資和南韓槓桿資金大賣</td></tr></table>
<p>想看完整名次？<a href="top10/{IDX}">台股史上最大跌點排行（前 15 名）›</a></p>
<h2>看完 12 次股災，可以記住三件事</h2>
<div class="card"><p style="margin-top:0"><b>① 前 11 次最後都漲回來了，但等的時間差很多。</b>最快半年，最久 30 年。</p><p><b>② 點數會嚇人，跌幅才看得出嚴重程度。</b>指數四萬點時跌 2,000 點，大約是 5%；一萬點時跌 2,000 點就是 20%。</p><p style="margin-bottom:0"><b>③ 借錢買股票的人最危險。</b>大跌時會被強制賣在低點，等不到漲回來那天。</p></div>
<h2>大家也常問</h2><div class="fa">{''.join(f'<h3>{q}</h3><p>{a}</p>' for q,a in FQ)}</div>
{get('taigu-crash','把這些股災，打回去','我是獨立開發者，也被割過幾次韭菜，所以做了《韭菜轉珠》：台灣50 變成角色，從 1990 萬點崩盤一路打到 AI 行情。轉珠子、拚連擊，不懂股票也能玩。','crash')}
<div class="src"><b>資料來源</b><br><a href="https://www.twse.com.tw/zh/trading/historical/fmtqik.html">臺灣證券交易所：每日市場成交資訊</a>（1990 年起的收盤指數）<br><a href="https://www.moneyweekly.com.tw/_Article?AID=263633">理財周刊：1988、1990 年與這次大跌的比較</a><br><a href="https://money.udn.com/money/story/5607/9951436">經濟日報：2026 年史上最大漲跌點</a><br><a href="https://www.storm.mg/lifestyle/11183957">風傳媒：國安基金歷次護盤紀錄</a><br><a href="https://uanalyze.com.tw/articles/5435352719">優分析：證交所說明為何不設大盤熔斷</a><br><a href="https://www.gvm.com.tw/article/54419">遠見：2018/10/11 台股大跌</a><br>這頁只是整理歷史，不是投資建議。</div>
<h2>接著看</h2>{more('taigu-crash')}'''
def art(t,d,u,im): return {"@context":"https://schema.org","@type":"Article","headline":t,"description":d,"image":[SITE+im],"datePublished":"2026-12-22","dateModified":ISO,"inLanguage":"zh-Hant-TW","author":{"@type":"Organization","name":"思潮行者工作室"},"mainEntityOfPage":SITE+u}
def fld(F): return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub('<[^>]+>','',a)}} for q,a in F]}
t1='台股崩盤歷史：12 次股災跌多少、多久漲回來？（1988～2026）'
d1='台股歷年股災一次看：1990 年跌八成等了 30 年、2000 網路泡沫、2008 金融海嘯、2020 疫情、2025 關稅、2026 AI 大修正。每次高點、低點、原因、多久漲回來，附走勢圖。'
page('taigu-crash',t1,d1,hist,cr_css,typ='article',og='台股崩盤歷史：12 次股災，跌多少、多久漲回來？',ld=[art(t1,d1,'taigu-crash/','taigu-crash/og.jpg'),fld(FQ)],img='taigu-crash/og.jpg')

DROP=[('2026/7/17','42,671.27','2,953.71','6.47','台積電展望不如預期，外資和南韓槓桿資金大賣'),('2026/11/16','41,040.08','2,635.04','6.03','輝達高層人事風波，半導體股重挫'),('2026/11/20','36,033.29','2,393.60','6.23','擔心 AI 投資賺不回來，限制放空也擋不住'),('2026/12/7','38,886.28','2,077.18','5.07','AI 股利空不斷，成交量縮還是大跌'),('2025/4/7','19,232.35','2,065.87','9.70','美國對等關稅，史上最大跌幅'),('2026/12/11','36,814.39','2,065.73','5.31','美國升息，AI 資料中心傳出籌不到錢'),('2026/7/28','41,603.36','2,030.83','4.65','AI 股被認為太貴，亞洲股市接連大跌'),('2026/11/25','38,195.43','1,926.92','4.80','前一天才漲史上最多的 3,310 點，隔天就拉回'),('2026/11/6','39,701.64','1,873.08','4.51','外資大賣，國安基金當天決議進場'),('2024/8/5','19,830.88','1,807.21','8.35','擔心美國衰退，日圓借錢投資的資金撤退'),('2026/11/19','38,426.89','1,768.02','4.40','美國態度偏向升息，加上 AI 監管消息'),('2026/6/26','44,571.76','1,683.50','3.64','蘋果重挫拖累科技股，韓股觸發熔斷'),('2026/10/15','46,969.87','1,655.96','3.41','創歷史新高一週多後的急跌'),('2026/11/3','43,307.54','1,612.60','3.59','11 月連續重挫的開端'),('2026/6/8','43,502.78','1,568.16','3.48','擔心 AI 股太貴，費城半導體指數大跌')]
PCT=[('2025/4/7','9.70','2,065.87','對等關稅'),('2024/8/5','8.35','1,807.21','日圓資金撤退'),('2004/3/22','6.68','455.17','319 槍擊案、大選後'),('2000/3/13','6.55','617.65','總統大選前'),('2008/1/22','6.51','528.24','美國次貸風暴'),('2026/7/17','6.47','2,953.71','台積電展望不如預期'),('2000/10/19','6.46','350.95','網路泡沫'),('1999/7/16','6.40','506.46','兩岸關係緊張'),('2018/10/11','6.31','660.72','美股大跌'),('2000/11/20','6.23','322.14','網路泡沫')]
GAIN=[('2026/11/24','40,122.35','3,310.46','8.99','輝達創辦人回任執行長'),('2026/7/31','43,119.75','3,186.45','7.98','連跌之後的大反彈'),('2026/11/9','41,661.70','1,960.06','4.94','國安基金可以進場的第一天'),('2026/11/30','41,119.55','1,811.47','4.61','11 月最後一天'),('2026/7/21','44,232.87','1,783.17','4.20','7/17 大跌後的反彈')]
F2=[('台股史上跌最多點是哪一天？','2026 年 7 月 17 日，收盤跌 2,953.71 點，跌幅 6.47%，收在 42,671.27 點。'),
('台股史上跌幅最大是哪一天？','2025 年 4 月 7 日，跌 9.70%，已經很接近個股一天最多跌 10% 的上限。1999 年以來沒有哪一天比它大。'),
('為什麼最大跌點幾乎都在 2026 年？','因為指數變高了。同樣跌 5%，指數一萬點時是 500 點，四萬點時就是 2,000 點。所以比嚴重程度要看跌幅，不能只看點數。'),
('台股史上漲最多點是哪一天？','2026 年 11 月 24 日，漲 3,310.46 點；漲幅最大的則是 2025 年 4 月 10 日，漲 9.25%。')]
rank=f'''<h1>台股史上最大跌點排行：前 15 名一次看</h1>
<p>收盤跌點、跌幅、漲點三張排行，資料到 {UPD} 收盤（加權指數 {CLOSE} 點）。</p>
<div class="ans">第 1 名是 <b>2026/7/17，跌 2,953.71 點（6.47%）</b>。前 15 名裡有 13 名都在 2026 年。但如果看跌幅，最慘的是 <b>2025/4/7 的 9.70%</b>。</div>
<h2>台股最大跌點排行（看點數）</h2>
<table class="rk"><tr><th>名次</th><th>日期</th><th>跌點／跌幅</th><th class="c4">收盤</th><th>當天發生什麼事</th></tr>{''.join(f'<tr><td>{i+1}</td><td class="num">{d}</td><td class="dn">{p}<br><small>{r}%</small></td><td class="num c4">{c}</td><td>{w}</td></tr>' for i,(d,c,p,r,w) in enumerate(DROP))}</table>
<h2>台股最大跌幅排行（看百分比）</h2>
<p>這張比較能看出「當天有多慘」。2026 年 7 月那次跌點第一名，換算跌幅只排第 6。</p>
<table class="rk"><tr><th>名次</th><th>日期</th><th>跌幅</th><th>跌點</th><th>背景</th></tr>{''.join(f'<tr><td>{i+1}</td><td class="num">{d}</td><td class="dn">{r}%</td><td class="num">{p}</td><td>{w}</td></tr>' for i,(d,r,p,w) in enumerate(PCT))}</table>
<p class="note">從 1999 年開始算。1990 年崩盤時，個股一天最多只能跌 7%，但也有好幾天整個大盤跌超過 6.6%，例如 8 月 17 日跌 6.80%。</p>
<h2>台股最大漲點排行</h2>
<p>大漲常常緊跟在大跌後面。這 5 天全部都在 2026 年，而且都在大跌的那幾週裡。</p>
<table class="rk"><tr><th>名次</th><th>日期</th><th>漲點／漲幅</th><th class="c4">收盤</th><th>背景</th></tr>{''.join(f'<tr><td>{i+1}</td><td class="num">{d}</td><td class="up">{p}<br><small>{r}%</small></td><td class="num c4">{c}</td><td>{w}</td></tr>' for i,(d,c,p,r,w) in enumerate(GAIN))}</table>
<h2>大家也常問</h2><div class="fa">{''.join(f'<h3>{q}</h3><p>{a}</p>' for q,a in F2)}</div>
<h2>這些大跌之後，多久漲回來？</h2>
<p>單日大跌只是一天，真正難熬的是後面那段。1990 年等了 30 年，2020 年只等了半年。</p>
<a class="gm" href="../{IDX}"><img src="../../img/b02.webp" alt="" width="56" height="56" loading="lazy"><span><b>台股崩盤歷史：12 次股災</b><br>每次跌多少、為什麼跌、多久漲回來，附走勢圖 ›</span></a>
{get('taigu-crash/top10','跌到心累？來打空軍','我做了一款轉珠遊戲《韭菜轉珠》，敵人就是「台股空軍」。一關 1～2 分鐘，把跌掉的氣討回來。','top10')}
<div class="src"><b>資料來源</b><br><a href="https://www.twse.com.tw/zh/trading/historical/fmtqik.html">臺灣證券交易所：每日市場成交資訊</a><br><a href="https://news.ebc.net.tw/news/business/585106">東森新聞：大跌排行榜</a><br><a href="https://www.cna.com.tw/news/afe/202611240131.aspx">中央社：2026/11/24 史上最大漲點</a><br><a href="https://99loan.tw/taiwan-stock-top-drops">99 財經網：十大跌點原因</a><br>這頁只是整理紀錄，不是投資建議。</div>
<h2>接著看</h2>{more('taigu-crash/top10')}'''
t2='台股史上最大跌點排行 2026：前 15 名、最大跌幅、最大漲點一次看'
d2=f'台股史上最大跌點是 2026/7/17 的 2,953.71 點，第 2 名 11/16 跌 2,635 點，第 3 名 11/20 跌 2,393 點。前 15 名跌點、跌幅排行、最大漲點和原因，更新到 {UPD}。'
page('taigu-crash/top10',t2,d2,rank,cr_css,typ='article',og='台股史上最大跌點排行：前 15 名一次看',ld=[art(t2,d2,'taigu-crash/top10/','taigu-crash/og.jpg'),fld(F2)],img='taigu-crash/og.jpg')
