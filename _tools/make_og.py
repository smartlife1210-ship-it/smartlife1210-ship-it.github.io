# 數競通：產生社群分享預覽圖（Facebook／LINE 貼連結時顯示的圖片）
# 用法（在網站倉庫根目錄）：python3 _tools/make_og.py math/index.html math
# 輸出：math/og/site.png（首頁）、math/og/<比賽id>.png、math/og/guide-<國小/國中/高中>.png
import json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC = sys.argv[1] if len(sys.argv) > 1 else 'math/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'math'
ROOT = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(ROOT, '..', 'img', 'logo-mark.webp')

# 用 node 讀出資料區（ASOF、COMPS）
app = open(SRC, encoding='utf-8').read()
i, j = app.index('const ASOF'), app.index('const MISSING')
k = app.index('];', j) + 2
js = app[i:k].replace('const ', 'var ') + '\nconsole.log(JSON.stringify({ASOF, COMPS}))'
data = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
COMPS = data['COMPS']

F = '/usr/share/fonts/opentype/noto/NotoSansCJK-{}.ttc'
def font(w, size): return ImageFont.truetype(F.format(w), size, index=3)
W, H = 1200, 630
BG, CARD, LINE = (11, 17, 29), (19, 27, 43), (36, 48, 73)
GOLD, GOLD2, TEXT, MUT = (216, 166, 80), (230, 189, 114), (237, 240, 246), (151, 162, 184)

def base():
    im = Image.new('RGB', (W, H), BG)
    glow = Image.new('RGB', (W // 4, H // 4), BG)
    d = ImageDraw.Draw(glow)
    d.ellipse((W // 4 - 150, -90, W // 4 + 60, 120), fill=(42, 36, 22))
    glow = glow.filter(ImageFilter.GaussianBlur(28)).resize((W, H))
    im = Image.blend(im, glow, 0.9)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 14, H), fill=GOLD)
    try:
        lg = Image.open(LOGO).convert('RGBA').resize((76, 76))
        m = Image.new('L', (76, 76), 0); ImageDraw.Draw(m).ellipse((0, 0, 75, 75), fill=255)
        im.paste(lg, (64, 52), m)
    except Exception:
        pass
    d.text((156, 60), '數競通', font=font('Black', 44), fill=TEXT)
    d.text((158, 112), '台灣中小學數學競賽一覽', font=font('Medium', 22), fill=MUT)
    d.text((64, H - 66), '報名截止・考試・放榜　一次看清楚', font=font('Bold', 26), fill=GOLD2)
    d.text((W - 64, H - 62), '思潮行者工作室', font=font('Medium', 22), fill=MUT, anchor='ra')
    return im, d

def wrap(d, text, f, maxw):
    lines, cur = [], ''
    for ch in text:
        if d.textlength(cur + ch, font=f) > maxw and cur:
            lines.append(cur); cur = ch
        else:
            cur += ch
    if cur: lines.append(cur)
    return lines

def title_block(d, title, y, maxw=1040, sizes=(76, 66, 56)):
    for s in sizes:
        f = font('Black', s); ls = wrap(d, title, f, maxw)
        if len(ls) == 1 or (len(ls) == 2 and len(ls[1]) > 3): break
    for n, l in enumerate(ls[:2]):
        d.text((64, y + n * (s + 18)), l, font=f, fill=TEXT)
    return y + len(ls[:2]) * (s + 18)

def chips(d, items, y):
    x = 64; f = font('Bold', 26)
    for t in items:
        w = d.textlength(t, font=f) + 40
        if x + w > W - 64: break
        d.rounded_rectangle((x, y, x + w, y + 52), 14, fill=CARD, outline=LINE, width=2)
        d.text((x + 20, y + 10), t, font=f, fill=TEXT)
        x += w + 14

short = lambda c: re.sub(r'（.*?）', '', c['name']).strip()
os.makedirs(os.path.join(OUT, 'og'), exist_ok=True)

# 首頁
im, d = base()
y = title_block(d, '國小到高中數學比賽', 190, sizes=(84,))
d.text((64, y + 6), '報名、考試、放榜日期，一頁看完', font=font('Bold', 40), fill=GOLD)
chips(d, [f'{len(COMPS)} 項比賽', '依年級篩選', '每週查證', '免費使用'], y + 80)
im.save(os.path.join(OUT, 'og', 'site.png'))

# 各比賽
for c in COMPS:
    im, d = base()
    y = title_block(d, short(c), 196)
    sub = '完整時程：報名・考試・放榜'
    d.text((64, y + 4), sub, font=font('Bold', 36), fill=GOLD)
    ch = [c.get('gradeText') or '年級待查', c.get('format') or '']
    if c.get('abroad'): ch.append('決賽在' + c['abroad'])
    chips(d, [t for t in ch if t], y + 72)
    im.save(os.path.join(OUT, 'og', c['id'] + '.png'))

# 家長指南
for kk, nm, lo, hi in [('elementary', '國小', 1, 6), ('junior', '國中', 7, 9), ('senior', '高中', 10, 12)]:
    n = sum(1 for c in COMPS if (c.get('gmin') if c.get('gmin') is not None else 1) <= hi and (c.get('gmax') if c.get('gmax') is not None else 12) >= lo)
    im, d = base()
    y = title_block(d, f'{nm}數學比賽怎麼選？', 196, sizes=(84,))
    d.text((64, y + 6), f'{n} 個比賽：難度、費用、時程整理', font=font('Bold', 40), fill=GOLD)
    chips(d, ['家長指南', '依難度分組', '每週更新'], y + 80)
    im.save(os.path.join(OUT, 'og', 'guide-' + kk + '.png'))
print('og images:', len(COMPS) + 4)
