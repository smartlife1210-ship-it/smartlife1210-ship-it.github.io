import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from chars import *

OUT = '/home/claude/junqi/project'
os.makedirs(OUT, exist_ok=True)
FONT = ('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900'
        '&family=Baloo+2:wght@700;800&display=swap">')
BG = '#FFF6E3'
GREEN, GREEN_D = '#3E8E41', '#2A6B2E'
GOLD = '#FFC21A'
MUTED = '#8A7F6A'


def page(title, body, w=390, h=844, css='', keep=False):
    css = 'body{margin:0}button{font-family:inherit;cursor:pointer}' + css
    html = ('<!doctype html>\n<html lang="zh-Hant">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n'
            '<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n%s\n<style>\n%s\n</style>\n</helmet>\n'
            '<div style="width:%dpx;height:%dpx;box-sizing:border-box;background:%s;font-family:\'Noto Sans TC\',sans-serif;color:#2B2B2B;position:relative;overflow:hidden">\n%s\n</div>\n'
            '</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{"$preview":{"width":%d,"height":%d}}\'>\n'
            'class Component extends DCLogic {\nrenderVals() { return {}; }\n}\n</script>\n</body>\n</html>\n') % (
        title, FONT, css, w, h, BG, body, w, h)
    # 避免和範本的大括號語法衝突
    body_start = html.index('<x-dc>')
    body_end = html.index('</x-dc>')
    mid = html[body_start:body_end]
    if not keep:
        mid = mid.replace('{{', '{ {').replace('}}', '} }')
    else:
        import re as _re
        mid = _re.sub(r'\{\{(?! )', '{ {', mid)
        mid = _re.sub(r'(?<! )\}\}', '} }', mid)
    return html[:body_start] + mid + html[body_end:]


def num(t, size=16, color='inherit', w=800):
    return '<span style="font-family:\'Baloo 2\',sans-serif;font-weight:%d;font-size:%dpx;color:%s">%s</span>' % (w, size, color, t)


def statusbar(color='#2B2B2B'):
    return ''
    return ('<div style="position:absolute;top:0;left:0;right:0;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 26px;font-size:14px;font-weight:700;color:%s;z-index:5">'
            '<span style="font-family:\'Baloo 2\',sans-serif">20:21</span><span style="display:flex;gap:5px;align-items:center">'
            '<span style="width:17px;height:10px;border-radius:2px;border:1.5px solid %s;position:relative;display:inline-block"><span style="position:absolute;inset:1.5px;right:4px;background:%s;border-radius:1px"></span></span></span></div>') % (color, color, color)


def btn(text, bg, fg='#fff', h=52, fs=18, shadow=None, extra=''):
    shadow = shadow or 'rgba(0,0,0,.25)'
    return ('<button style="height:%dpx;border:none;border-radius:16px;background:%s;color:%s;font-size:%dpx;font-weight:900;'
            'box-shadow:0 5px 0 %s;%s">%s</button>') % (h, bg, fg, fs, shadow, extra, text)


def navbar(active):
    items = [('首頁', 'M4 11 L12 4 L20 11 V20 H4 Z'), ('闖關', 'M5 21 V4 M5 4 H17 L14 8 L17 12 H5'),
             ('兵團', 'M8 9 a4 4 0 1 0 0.01 0 M3 20 Q8 13 13 20 M16 8 a3 3 0 1 0 0.01 0 M14 13 Q19 12 21 19'),
             ('排行', 'M4 20 V12 H9 V20 M10 20 V6 H15 V20 M16 20 V10 H21 V20'), ('我的', 'M12 11 a4 4 0 1 0 0.01 0 M4 21 Q12 12 20 21')]
    s = '<div style="position:absolute;left:0;right:0;bottom:0;height:78px;background:#fff;border-top:1px solid #EFE4CB;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding-top:8px;box-sizing:border-box">'
    for name, d in items:
        on = name == active
        c = GREEN if on else '#A79C86'
        s += ('<div style="display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12px;font-weight:%d;color:%s">'
              '<svg width="24" height="24" viewBox="0 0 24 24"><path d="%s" fill="none" stroke="%s" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>%s</div>') % (
            900 if on else 500, c, d, c, name)
    return s + '</div>'


# ---------------- 棋盤 ----------------
COLS = [51, 123, 195, 267, 339]
CAMPS = {(1, 1), (3, 1), (2, 2), (1, 3), (3, 3)}
HQ = {(1, 5), (3, 5)}


def board_rows(top, step, gap):
    # 敵方 r5..r0，在上；我方 r0..r5，在下
    ys = {}
    for i, r in enumerate([5, 4, 3, 2, 1, 0]):
        ys[('E', r)] = top + i * step
    base = top + 5 * step + gap
    for i, r in enumerate([0, 1, 2, 3, 4, 5]):
        ys[('M', r)] = base + i * step
    return ys


def board(top=118, step=45, gap=64, mine=None, enemy=None, sides=('E', 'M'), dots=(), sel=None, marks=None,
          attack=None, last=None, pw=64, ph=38, bg=True, river=True):
    mine = mine or {}
    enemy = enemy or {}
    marks = marks or {}
    ys = board_rows(top, step, gap)
    if sides == ('M',):
        ys = {('M', r): top + r * step for r in range(6)}
    nodes = [(s, c, r) for s in sides for c in range(5) for r in range(6)]
    P = lambda s, c, r: (COLS[c], ys[(s, r)])
    lines = []

    def ln(a, b, kind):
        (x1, y1), (x2, y2) = P(*a), P(*b)
        if kind == 'rail':
            lines.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#6F88B8" stroke-width="7" stroke-linecap="round"/>' % (x1, y1, x2, y2))
            lines.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#DDE6F7" stroke-width="2" stroke-dasharray="5 5"/>' % (x1, y1, x2, y2))
        else:
            lines.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#E2B46B" stroke-width="2.6" stroke-dasharray="1 4.5" stroke-linecap="round"/>' % (x1, y1, x2, y2))

    for s in sides:
        for c in range(5):
            for r in range(6):
                if c < 4:
                    rail = r in (0, 4)
                    ln((s, c, r), (s, c + 1, r), 'rail' if rail else 'road')
                if r < 5:
                    rail = c in (0, 4) and r < 4
                    ln((s, c, r), (s, c, r + 1), 'rail' if rail else 'road')
        for (c, r) in CAMPS:
            for dc in (-1, 1):
                for dr in (-1, 1):
                    ln((s, c, r), (s, c + dc, r + dr), 'road')
    if sides == ('E', 'M'):
        for c in (0, 2, 4):
            ln(('E', c, 0), ('M', c, 0), 'rail')
    s_bg = ''
    if bg:
        y0 = min(ys.values()) - 30
        y1 = max(ys.values()) + 30
        s_bg = ('<div style="position:absolute;left:8px;right:8px;top:%dpx;height:%dpx;border-radius:22px;background:#F7E8C4;'
                'box-shadow:inset 0 0 0 3px #EAD3A0;"></div>') % (y0, y1 - y0)
        if river and sides == ('E', 'M'):
            ym = (ys[('E', 0)] + ys[('M', 0)]) / 2
            s_bg += ('<div style="position:absolute;left:8px;right:8px;top:%dpx;height:30px;background:linear-gradient(#7CC2E8,#5BA9DA);'
                     'display:flex;align-items:center;justify-content:center;gap:120px;color:#fff;font-weight:900;font-size:15px;letter-spacing:6px">'
                     '<span>山 界</span><span>山 界</span></div>') % (ym - 15)
    svgl = '<svg width="390" height="844" style="position:absolute;left:0;top:0;pointer-events:none">%s</svg>' % ''.join(lines)
    out = [s_bg, svgl]
    if river and sides == ('E', 'M') and bg:
        ym = (ys[('E', 0)] + ys[('M', 0)]) / 2
        for c in (0, 2, 4):
            out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:26px;height:34px;background:#C8955A;border-radius:4px;'
                       'box-shadow:inset 0 0 0 2px #A97A43"></div>' % (COLS[c] - 13, ym - 17))
    for (s, c, r) in nodes:
        x, y = P(s, c, r)
        occ = (enemy if s == 'E' else mine).get((c, r))
        if occ is None:
            if (c, r) in CAMPS:
                out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:40px;height:40px;border-radius:50%%;background:#FFF5DD;border:2.5px solid #C9A86A;'
                           'display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M3 20 L12 5 L21 20 Z" fill="#9CBF6B" stroke="#5E8A3A" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 12 L9 20 H15 Z" fill="#5E8A3A"/></svg></div>' % (x - 20, y - 20))
            elif (c, r) in HQ:
                out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:56px;height:34px;border-radius:9px;background:#FFE9E0;border:2.5px solid #D9735E;'
                           'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#B34A35">大本營</div>' % (x - 28, y - 17))
            else:
                out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:34px;height:20px;border-radius:999px;background:#E7F1D2;border:2px solid #A8C277"></div>' % (x - 17, y - 10))
        else:
            if (c, r) in CAMPS:
                out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:52px;height:52px;border-radius:50%%;background:#FFF5DD;border:2.5px solid #C9A86A"></div>' % (x - 26, y - 26))
            if (c, r) in HQ:
                out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:72px;height:48px;border-radius:12px;background:#FFE9E0;border:2.5px solid #D9735E"></div>' % (x - 36, y - 24))
            team = BLUE if s == 'E' else RED
            isel = sel == (s, c, r)
            out.append('<div style="position:absolute;left:%dpx;top:%dpx">%s</div>' % (
                x - pw / 2, y - ph / 2, piece(occ, team, pw, ph, hidden=(s == 'E' and occ != 'OPEN'), sel=isel)))
    for (s, c, r) in dots:
        x, y = P(s, c, r)
        out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:18px;height:18px;border-radius:50%%;background:%s;box-shadow:0 0 0 5px rgba(255,194,26,.35)" class="dotp"></div>' % (x - 9, y - 9, GOLD))
    if attack:
        s, c, r = attack
        x, y = P(s, c, r)
        out.append('<div style="position:absolute;left:%dpx;top:%dpx;width:%dpx;height:%dpx;border-radius:12px;border:3px solid #FF3B3B;box-shadow:0 0 12px rgba(255,59,59,.7)" class="atk"></div>' % (
            x - pw / 2 - 5, y - ph / 2 - 5, pw + 10, ph + 10))
        out.append('<div style="position:absolute;left:%dpx;top:%dpx;background:#FF3B3B;color:#fff;font-size:11px;font-weight:900;padding:2px 7px;border-radius:999px">進攻</div>' % (x + 14, y - ph / 2 - 15))
    for (s, c, r), txt in marks.items():
        x, y = P(s, c, r)
        out.append('<div style="position:absolute;left:%dpx;top:%dpx;background:#FFF;border:2px solid #2B2B2B;color:#2B2B2B;font-size:11px;font-weight:900;padding:1px 6px;border-radius:8px;transform:rotate(-6deg);box-shadow:2px 2px 0 #2B2B2B">%s</div>' % (x - 6, y - 30, txt))
    if last:
        (a, b) = last
        (x1, y1), (x2, y2) = P(*a), P(*b)
        out.append('<svg width="390" height="844" style="position:absolute;left:0;top:0;pointer-events:none"><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#1F4FA8"/></marker></defs>'
                   '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#1F4FA8" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#ah)" opacity=".7"/></svg>' % (x1, y1 + 10, x2, y2 - 22))
    return ''.join(out)


# 對戰中的盤面
ENEMY = {(0, 0): 'X', (1, 0): 'X', (3, 0): 'X', (4, 0): 'X', (0, 1): 'X', (2, 1): 'X', (4, 1): 'X', (1, 2): 'X', (3, 2): 'X',
         (0, 3): 'X', (2, 3): 'X', (4, 3): 'X', (0, 4): 'X', (2, 4): 'X', (3, 4): 'X', (0, 5): 'X', (1, 5): 'X', (2, 5): 'X', (4, 5): 'X'}
MINE = {(1, 0): '師長', (3, 0): '旅長', (2, 0): '炸彈', (0, 1): '工兵', (4, 1): '營長', (1, 1): '連長', (2, 2): '團長',
        (0, 2): '排長', (4, 2): '連長', (1, 3): '工兵', (0, 3): '排長', (2, 3): '軍長', (4, 3): '炸彈', (0, 4): '地雷', (1, 4): '營長', (3, 4): '團長',
        (0, 5): '地雷', (1, 5): '軍旗', (2, 5): '地雷', (3, 5): '司令', (4, 5): '旅長'}


def player_bar(kind, name, rank, lv, color, right='', y=0, timer=None, dark=False):
    fg = '#fff' if dark else '#2B2B2B'
    return ('<div style="position:absolute;left:14px;right:14px;top:%dpx;height:58px;display:flex;align-items:center;gap:10px">'
            '<div style="width:50px;height:50px;border-radius:16px;background:%s;border:3px solid #fff;box-shadow:0 3px 0 rgba(0,0,0,.15);overflow:hidden;flex:none">%s</div>'
            '<div style="flex:1;min-width:0;color:%s"><div style="font-size:16px;font-weight:900">%s</div>'
            '<div style="font-size:12px;font-weight:700;opacity:.75">%s・Lv.%s</div></div>%s</div>') % (
        y, color, head(kind, 50, face='normal'), fg, name, rank, lv, right)


# ---------------- 1 角色一覽 ----------------
def b_chars():
    W, H = 1060, 760
    cards = ''
    desc = {'司令': '最大的官。被打倒時，你的軍旗會被翻開', '軍長': '第二大，衝鋒主力', '師長': '戴墨鏡的狠角色',
            '旅長': '中堅幹部', '團長': '可靠的前線指揮', '營長': '愛戴紅色貝雷帽', '連長': '人多好用', '排長': '最早上前線',
            '工兵': '最小，但唯一能挖地雷', '炸彈': '碰到誰都一起炸掉', '地雷': '不會動，只怕工兵', '軍旗': '被吃掉就輸了'}
    for i, k in enumerate(KINDS):
        x = 30 + (i % 6) * 168
        y = 140 + (i // 6) * 290
        cards += '<div style="position:absolute;left:%dpx;top:%dpx;width:150px">%s' % (x, y, card(k))
        cards += ('<div style="margin-top:14px;display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:13px;font-weight:900;color:%s">%s</span>'
                  '<span style="font-size:12px;color:%s;font-weight:700">× %d</span></div>'
                  '<div style="font-size:12.5px;color:#5E5545;line-height:1.5;margin-top:2px">%s</div></div>') % (
            GREEN_D, ('第 %d 大' % (i + 1)) if i < 9 else '特殊棋', MUTED, COUNT[k], desc[k])
    body = ('<div style="position:absolute;left:30px;top:34px;font-size:30px;font-weight:900">軍棋小兵團・角色一覽</div>'
            '<div style="position:absolute;left:30px;top:80px;font-size:15px;color:%s">從大到小：越後面的官越小。軍階越高，帽子越華麗（鋼盔 → 貝雷帽 → 船形帽 → 大盤帽 → 金邊大盤帽）。</div>'
            '%s') % (MUTED, cards)
    return page('角色一覽', body, W, H)


# ---------------- 2 首頁 ----------------
def b_home():
    peek = ('<div style="position:absolute;right:10px;top:150px;display:flex;align-items:flex-end">'
            '<div style="transform:rotate(-8deg);margin-right:-30px">%s</div><div style="z-index:2">%s</div><div style="transform:rotate(10deg);margin-left:-26px">%s</div></div>') % (
        svg('工兵', 92), svg('司令', 120), svg('炸彈', 86))
    body = statusbar()
    body += ('<div style="position:absolute;left:16px;right:16px;top:52px;display:flex;align-items:center;gap:10px">'
             '<div style="width:56px;height:56px;border-radius:18px;background:#FFE0A3;border:3px solid #fff;box-shadow:0 3px 0 #E9C77E;overflow:hidden;flex:none">%s</div>'
             '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:17px;font-weight:900">思潮小兵</span>'
             '<span style="background:%s;color:#fff;font-size:11.5px;font-weight:900;padding:2px 8px;border-radius:999px">連長</span></div>'
             '<div style="margin-top:5px;height:10px;border-radius:999px;background:#EFE2C4;overflow:hidden"><div style="width:68%%;height:100%%;background:linear-gradient(90deg,#FFC21A,#FF9F1A)"></div></div>'
             '<div style="font-size:11.5px;color:%s;margin-top:3px;font-weight:700">Lv.7・再 160 經驗晉升「營長」</div></div>'
             '<div style="display:flex;align-items:center;gap:4px;background:#fff;border-radius:999px;padding:4px 10px 4px 6px;box-shadow:0 2px 0 #EFE2C4">%s%s</div></div>') % (
        head('連長', 56), GREEN, MUTED, star_badge(), num('128', 15))
    body += ('<div style="position:absolute;left:22px;top:150px;width:230px">'
             '<div style="font-size:38px;font-weight:900;line-height:1.05;color:%s;text-shadow:0 3px 0 #fff,0 5px 0 #E9C77E">軍棋<br>小兵團</div>'
             '<div style="margin-top:10px;font-size:14px;font-weight:700;color:%s">翻開棋子，才知道誰大！</div></div>') % (GREEN_D, MUTED)
    body += peek
    # 闖關大卡
    body += ('<div style="position:absolute;left:16px;right:16px;top:296px;height:176px;border-radius:24px;background:linear-gradient(135deg,#4FAE53,#2E7D32);box-shadow:0 6px 0 #1F5E24;overflow:hidden;color:#fff">'
             '<div style="position:absolute;inset:0;background:radial-gradient(circle at 85%% 30%%,rgba(255,255,255,.2),transparent 45%%)"></div>'
             '<div style="position:absolute;right:-6px;bottom:-14px">%s</div>'
             '<div style="position:absolute;left:20px;top:18px"><div style="font-size:13px;font-weight:700;opacity:.85">闖關模式</div>'
             '<div style="font-size:25px;font-weight:900;margin-top:2px">第 2 章 叢林地雷區</div>'
             '<div style="font-size:13px;margin-top:4px;opacity:.9">下一關 2-4「地雷陣」・%s 11 / 18</div></div>'
             '<div style="position:absolute;left:20px;bottom:18px">%s</div></div>') % (
        old_mine(132), star_inline(), btn('繼續闖關 ›', GOLD, '#4A3500', 46, 17, '#C98A00', 'padding:0 22px'))
    # 線上對戰
    body += ('<div style="position:absolute;left:16px;right:16px;top:490px;height:124px;border-radius:24px;background:linear-gradient(135deg,#F0646A,#D33A40);box-shadow:0 6px 0 #9E2328;color:#fff;overflow:hidden">'
             '<div style="position:absolute;right:14px;top:10px;display:flex;align-items:center;gap:6px">%s<span style="font-family:\'Baloo 2\';font-size:22px;font-weight:800;opacity:.9">VS</span>%s</div>'
             '<div style="position:absolute;left:20px;top:16px"><div style="font-size:13px;font-weight:700;opacity:.85">線上對戰</div><div style="font-size:23px;font-weight:900">真人 1 對 1</div>'
             '<div style="font-size:12.5px;opacity:.9;margin-top:2px">目前 1,284 人在線</div></div>'
             '<div style="position:absolute;left:16px;right:16px;bottom:14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">%s%s</div></div>') % (
        head('營長', 44), head('師長', 44, ),
        btn('排位配對', '#fff', '#C62E34', 42, 15, '#F4B8BA'), btn('好友房間', 'rgba(255,255,255,.18)', '#fff', 42, 15, 'rgba(0,0,0,.15)', 'border:2px solid rgba(255,255,255,.6)'))
    # 小卡
    small = lambda t, s, k, c: ('<div style="height:96px;border-radius:20px;background:#fff;box-shadow:0 5px 0 #EFE2C4;padding:14px;box-sizing:border-box;position:relative;overflow:hidden">'
                                '<div style="font-size:17px;font-weight:900;color:%s">%s</div><div style="font-size:12px;color:%s;margin-top:4px;line-height:1.45;width:100px">%s</div>'
                                '<div style="position:absolute;right:-8px;bottom:-10px">%s</div></div>') % (c, t, MUTED, s, svg(k, 74))
    body += ('<div style="position:absolute;left:16px;right:16px;top:632px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">%s%s</div>') % (
        small('跟電腦練習', '簡單・普通・困難', '工兵', GREEN_D), small('同一支手機', '兩人輪流，換人自動蓋牌', '軍旗', '#B3262C'))
    body += navbar('首頁')
    return page('首頁', body)


def star_inline(size=14):
    return '<svg width="%d" height="%d" viewBox="0 0 100 100" style="vertical-align:-2px">%s</svg>' % (size, size, star(50, 52, 46, GOLD, '#fff'))


def star_badge():
    return '<svg width="22" height="22" viewBox="0 0 100 100">%s</svg>' % (
        '<circle cx="50" cy="50" r="46" fill="#FFC21A" stroke="#C98A00" stroke-width="6"/>' + star(50, 53, 30, '#fff', '#fff'))


def old_mine(size):
    extra = ('<path d="M35 55 Q41 51 46 55 M54 55 Q59 51 65 55" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
             '<path d="M30 74 Q38 98 50 96 Q62 98 70 74 Q60 82 50 78 Q40 82 30 74 Z" fill="#F4F4F4" stroke="#C9CDD2" stroke-width="1.2"/>'
             '<path d="M8 30 Q30 14 44 34" fill="none"/>'
             '<path d="M84 60 L94 98" stroke="#8B5E3C" stroke-width="4" stroke-linecap="round"/><path d="M84 60 Q86 52 94 56" stroke="#8B5E3C" stroke-width="4" fill="none" stroke-linecap="round"/>'
             '<path d="M30 46 Q50 30 70 46" fill="none"/>'
             '<path d="M33 42 Q50 22 67 42 Q50 38 33 42 Z" fill="#7A5A3A"/><rect x="28" y="40" width="44" height="5" rx="2.5" fill="#5E4329"/>')
    return '<svg width="%d" height="%d" viewBox="0 0 100 100" style="display:block;overflow:visible">%s%s</svg>' % (size, size, mine(), extra)


# ---------------- 3 闖關地圖 ----------------
def b_map():
    body = '<div style="position:absolute;inset:0;background:linear-gradient(#BFE3A0,#8CCB6A)"></div>'
    # 背景樹
    trees = ''
    for x, y, s in [(250, 130, 46), (320, 160, 54), (330, 380, 40), (14, 430, 46), (180, 520, 40), (14, 300, 40), (200, 300, 34)]:
        trees += ('<svg width="%d" height="%d" viewBox="0 0 40 50" style="position:absolute;left:%dpx;top:%dpx"><rect x="17" y="34" width="6" height="14" rx="2" fill="#8B5E3C"/>'
                  '<circle cx="20" cy="22" r="16" fill="#4E9F3D"/><circle cx="12" cy="28" r="10" fill="#3F8E31"/><circle cx="28" cy="28" r="10" fill="#3F8E31"/></svg>') % (s, s * 1.25, x, y)
    body += trees
    body += statusbar()
    body += ('<div style="position:absolute;left:14px;right:14px;top:48px;height:56px;border-radius:18px;background:rgba(255,255,255,.92);display:flex;align-items:center;padding:0 14px;gap:10px;box-shadow:0 4px 0 rgba(0,0,0,.08)">'
             '<div style="font-size:22px;font-weight:900;color:%s">‹</div><div style="flex:1"><div style="font-size:12px;color:%s;font-weight:700">第 2 章</div><div style="font-size:18px;font-weight:900">叢林地雷區</div></div>'
             '<div style="display:flex;align-items:center;gap:4px;font-weight:900">%s%s</div></div>') % (GREEN_D, MUTED, star_inline(18), num('11/18', 16))
    # 路徑
    nodes = [(300, 598, '2-1', 3), (100, 530, '2-2', 3), (270, 455, '2-3', 2), (110, 372, '2-4', -1), (280, 300, '2-5', 0)]
    pathd = 'M300 640 L300 598 C300 560 100 575 100 530 C100 485 270 500 270 455 C270 410 110 420 110 372 C110 325 280 345 280 300 C280 250 200 230 150 210'
    body += '<svg width="390" height="844" style="position:absolute;left:0;top:0"><path d="%s" fill="none" stroke="#F7E3B0" stroke-width="22" stroke-linecap="round"/><path d="%s" fill="none" stroke="#E4C584" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/></svg>' % (pathd, pathd)
    for x, y, t, st in nodes:
        if st >= 0 and t != '2-5':
            stars = ''.join(star_inline(15) if i < st else '<svg width="15" height="15" viewBox="0 0 100 100" style="vertical-align:-2px">%s</svg>' % star(50, 52, 46, '#D9CFB8', '#fff') for i in range(3))
            body += ('<div style="position:absolute;left:%dpx;top:%dpx;width:64px;height:64px;border-radius:50%%;background:#FFC21A;border:4px solid #fff;box-shadow:0 5px 0 #C98A00;display:flex;align-items:center;justify-content:center">%s</div>'
                     '<div style="position:absolute;left:%dpx;top:%dpx;width:80px;text-align:center">%s</div>') % (x - 32, y - 32, num(t, 20, '#5A3E00'), x - 40, y + 36, stars)
        elif st == -1:
            body += ('<div class="pulse" style="position:absolute;left:%dpx;top:%dpx;width:84px;height:84px;border-radius:50%%;background:rgba(255,255,255,.55)"></div>'
                     '<div style="position:absolute;left:%dpx;top:%dpx;width:70px;height:70px;border-radius:50%%;background:#E5484D;border:4px solid #fff;box-shadow:0 5px 0 #9E2328;display:flex;align-items:center;justify-content:center">%s</div>'
                     '<div class="bob" style="position:absolute;left:%dpx;top:%dpx;width:44px;height:44px;border-radius:14px;background:#FFE0A3;border:3px solid #fff;overflow:hidden;box-shadow:0 3px 0 rgba(0,0,0,.15)">%s</div>') % (
                x - 42, y - 42, x - 35, y - 35, num(t, 21, '#fff'), x + 22, y - 62, head('連長', 44))
        else:
            body += ('<div style="position:absolute;left:%dpx;top:%dpx;width:60px;height:60px;border-radius:50%%;background:#E8E1CF;border:4px solid #fff;display:flex;align-items:center;justify-content:center">'
                     '<svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="#A79C86"/><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" fill="none" stroke="#A79C86" stroke-width="2.4"/></svg></div>') % (x - 30, y - 30)
    # 魔王
    body += ('<div style="position:absolute;left:66px;top:130px;width:126px;height:126px;border-radius:50%%;background:radial-gradient(#FFF1C7,#FFD36A);border:5px solid #fff;box-shadow:0 6px 0 #C98A00;display:flex;align-items:center;justify-content:center;overflow:visible">%s</div>'
             '<div style="position:absolute;left:46px;top:258px;width:166px;text-align:center"><span style="background:#2B2B2B;color:#FFC21A;font-size:12.5px;font-weight:900;padding:4px 10px;border-radius:999px">2-6 魔王・地雷阿伯</span></div>') % old_mine(100)
    # 下方關卡卡
    body += ('<div style="position:absolute;left:12px;right:12px;bottom:14px;border-radius:26px;background:#fff;box-shadow:0 -2px 0 rgba(0,0,0,.04),0 8px 30px rgba(0,0,0,.18);padding:16px 18px 16px">'
             '<div style="display:flex;align-items:center;gap:8px"><span style="background:#E5484D;color:#fff;font-size:12px;font-weight:900;padding:3px 9px;border-radius:999px">2-4</span>'
             '<span style="font-size:20px;font-weight:900">地雷陣</span><span style="margin-left:auto;font-size:12px;color:%s;font-weight:700">對手：阿伯的徒弟</span></div>'
             '<div style="font-size:13.5px;color:#5E5545;margin-top:8px;line-height:1.55">這關敵人有 <b style="color:#E5484D">5 顆地雷</b>（平常 3 顆），工兵要省著用！</div>'
             '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">%s</div>'
             '<div style="display:flex;align-items:center;gap:10px;margin-top:12px"><div style="font-size:12px;color:%s;line-height:1.4;flex:1">過關獎勵<br><b style="color:#2B2B2B">經驗 +80・新陣型「鐵桶陣」</b></div>%s</div></div>') % (
        MUTED, ''.join('<span style="font-size:12px;background:#F6EEDC;border-radius:8px;padding:4px 8px;font-weight:700">%s %s</span>' % (star_inline(12), t) for t in ['獲勝', '工兵沒全倒', '40 步內奪旗']),
        MUTED, btn('開始挑戰', GREEN, '#fff', 50, 18, GREEN_D, 'padding:0 26px'))
    css = ('@keyframes pulse{0%{transform:scale(.8);opacity:.9}100%{transform:scale(1.35);opacity:0}}.pulse{animation:pulse 1.6s ease-out infinite}'
           '@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}.bob{animation:bob 1.4s ease-in-out infinite}')
    return page('闖關地圖', body, css=css)


# ---------------- 4 佈陣 ----------------
def b_deploy():
    body = statusbar()
    body += ('<div style="position:absolute;left:16px;right:16px;top:50px;display:flex;align-items:center;gap:10px">'
             '<div style="flex:1"><div style="font-size:12px;color:%s;font-weight:700">2-4 地雷陣・開戰前</div><div style="font-size:22px;font-weight:900">佈陣：把軍旗藏好</div></div>'
             '<div style="width:54px;height:54px;border-radius:50%%;background:conic-gradient(%s 0 72%%,#EFE2C4 0);display:flex;align-items:center;justify-content:center"><div style="width:42px;height:42px;border-radius:50%%;background:%s;display:flex;align-items:center;justify-content:center">%s</div></div></div>') % (
        MUTED, GREEN, BG, num('43', 18, GREEN_D))
    # 敵方區只畫一條蓋起來的帶
    body += ('<div style="position:absolute;left:8px;right:8px;top:118px;height:44px;border-radius:14px;background:repeating-linear-gradient(135deg,#DCE8FB 0 10px,#CFDFF8 10px 20px);'
             'display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:%s">對手正在佈陣…（看不到）</div>') % BLUE_D
    dep = dict(MINE)
    dep.update({(2, 1): None})
    dep = {k: v for k, v in MINE.items()}
    dep[(1, 1)] = '連長'
    body += board(top=196, step=56, mine=dep, sides=('M',), sel=('M', 4, 5), dots=(), pw=64, ph=42)
    body += ('<div style="position:absolute;left:%dpx;top:%dpx;background:#2B2B2B;color:#fff;font-size:12px;font-weight:700;padding:5px 9px;border-radius:10px;white-space:nowrap">點另一顆就交換位置</div>') % (262, 196 + 5 * 56 - 46)
    # 教練提示
    body += ('<div style="position:absolute;left:14px;right:14px;top:560px;border-radius:18px;background:#fff;box-shadow:0 4px 0 #EFE2C4;display:flex;gap:10px;padding:10px 12px;align-items:center">'
             '<div style="width:46px;height:46px;border-radius:14px;background:#E7F1D2;overflow:hidden;flex:none">%s</div>'
             '<div style="font-size:13px;line-height:1.5;color:#3F3A30"><b>教官提示：</b>軍旗兩邊放地雷，敵人要先派工兵挖，你就有時間反擊。</div></div>') % head('軍長', 46)
    body += ('<div style="position:absolute;left:14px;right:14px;top:640px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">%s%s%s</div>') % (
        btn('隨機排', '#fff', '#2B2B2B', 46, 15, '#EFE2C4'), btn('推薦陣型', '#fff', '#2B2B2B', 46, 15, '#EFE2C4'), btn('我的陣型', '#fff', '#2B2B2B', 46, 15, '#EFE2C4'))
    body += '<div style="position:absolute;left:14px;right:14px;top:712px;display:flex">%s</div>' % btn('佈好了，開戰！', GREEN, '#fff', 58, 20, GREEN_D, 'flex:1')
    body += '<div style="position:absolute;left:0;right:0;top:784px;text-align:center;font-size:12px;color:%s">陣型可以存起來，下次一鍵擺好</div>' % MUTED
    return page('佈陣', body)


# ---------------- 5 對戰中 ----------------
def battle_body(dim=False):
    body = statusbar()
    right = ('<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px"><div style="font-size:12px;color:%s;font-weight:700">剩 19 子</div>'
             '<div style="background:#E9EEF8;color:%s;font-weight:900;font-size:13px;padding:3px 9px;border-radius:999px">等待中</div></div>') % (MUTED, BLUE_D)
    body += player_bar('營長', '阿杰', '營長', 11, '#CFE0FB', right, 44)
    body += ('<div style="position:absolute;left:150px;top:54px;background:#fff;border:2px solid #2B2B2B;border-radius:14px;padding:5px 10px;font-size:13px;font-weight:900;box-shadow:2px 2px 0 #2B2B2B">嚇到了吧？</div>')
    last = (('E', 2, 2), ('E', 2, 1))
    body += board(top=128, step=45, gap=56, mine=MINE, enemy=ENEMY, sel=('M', 0, 1), dots=[('M', 0, 0)],
                  attack=('E', 0, 0), marks={('E', 2, 3): '猜：炸彈？', ('E', 4, 0): '大'}, last=None)
    right = ('<div style="display:flex;align-items:center;gap:8px"><div style="text-align:right"><div style="font-size:15px;font-weight:900;color:#E5484D">輪到你</div>'
             '<div style="font-size:12px;color:%s;font-weight:700">剩 21 子</div></div>'
             '<div style="width:46px;height:46px;border-radius:50%%;background:conic-gradient(#E5484D 0 60%%,#F3D9D9 0);display:flex;align-items:center;justify-content:center"><div style="width:36px;height:36px;border-radius:50%%;background:%s;display:flex;align-items:center;justify-content:center">%s</div></div></div>') % (
        MUTED, BG, num('18', 16, '#E5484D'))
    body += player_bar('連長', '思潮小兵（我）', '連長', 7, '#FFE0A3', right, 706)
    tools = [('標記', 'M5 4 H19 V20 L12 15 L5 20 Z'), ('表情', 'M12 3 a9 9 0 1 0 0.01 0 M8 14 Q12 18 16 14 M9 9.5 h.01 M15 9.5 h.01'),
             ('提示', 'M9 18 h6 M10 21 h4 M12 3 a6 6 0 0 1 3.5 10.8 V16 h-7 V13.8 A6 6 0 0 1 12 3'), ('選單', 'M4 7 H20 M4 12 H20 M4 17 H20')]
    body += '<div style="position:absolute;left:14px;right:14px;top:772px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">'
    for t, d in tools:
        body += ('<div style="height:48px;border-radius:14px;background:#fff;box-shadow:0 3px 0 #EFE2C4;display:flex;align-items:center;justify-content:center;gap:5px;font-size:13.5px;font-weight:900;color:#5E5545">'
                 '<svg width="20" height="20" viewBox="0 0 24 24"><path d="%s" fill="none" stroke="#5E5545" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>%s</div>') % (d, t)
    body += '</div>'
    return body


def b_battle():
    css = '@keyframes dp{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}.dotp{animation:dp 1s infinite}@keyframes atk{0%,100%{opacity:1}50%{opacity:.35}}.atk{animation:atk .9s infinite}'
    return page('對戰中', battle_body(), css=css)


# ---------------- 6 碰撞動畫 ----------------
def b_clash():
    body = '<div style="position:absolute;inset:0;filter:blur(2px);opacity:.55">%s</div>' % battle_body()
    body += '<div style="position:absolute;inset:0;background:rgba(20,24,40,.72)"></div>'
    body += '<div class="flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>'
    # 放射線
    rays = ''.join('<path d="M195 400 L%d %d L%d %d Z" fill="rgba(255,194,26,.18)"/>' % (
        195 + 600 * __import__('math').cos(a), 400 + 600 * __import__('math').sin(a),
        195 + 600 * __import__('math').cos(a + .12), 400 + 600 * __import__('math').sin(a + .12)) for a in [i * .5236 for i in range(12)])
    body += '<svg class="rays" width="390" height="844" style="position:absolute;left:0;top:0;opacity:0">%s</svg>' % rays
    body += ('<div class="ttl" style="position:absolute;left:0;right:0;top:150px;text-align:center;color:#fff;font-size:15px;font-weight:700;opacity:.85">你的棋子撞上了敵人！</div>')
    # 左卡（我方師長）
    body += ('<div class="L" style="position:absolute;left:24px;top:300px;width:150px;height:196px">'
             '<div class="Lb" style="position:absolute;inset:0">%s</div><div class="Lf" style="position:absolute;inset:0;opacity:0">%s</div></div>') % (
        card('師長', RED, hidden=True), card('師長', RED, mood='grin'))
    # 右卡（敵方團長）
    body += ('<div class="R" style="position:absolute;left:216px;top:300px;width:150px;height:196px">'
             '<div class="Rb" style="position:absolute;inset:0">%s</div><div class="Rf" style="position:absolute;inset:0;opacity:0">%s</div><div class="Rk" style="position:absolute;inset:0;opacity:0">%s</div></div>') % (
        card('團長', BLUE, hidden=True), card('團長', BLUE, mood='o'), card('團長', BLUE, face='ko', mood='o'))
    body += ('<div class="vs" style="position:absolute;left:145px;top:345px;width:100px;height:100px;display:flex;align-items:center;justify-content:center;opacity:0">'
             '<span style="font-family:\'Baloo 2\';font-weight:800;font-size:64px;color:#FFC21A;-webkit-text-stroke:4px #2B2B2B;text-shadow:0 6px 0 #2B2B2B">VS</span></div>')
    body += ('<div class="pow" style="position:absolute;left:200px;top:270px;opacity:0;font-size:54px;font-weight:900;color:#fff;-webkit-text-stroke:3px #E5484D;transform:rotate(12deg);text-shadow:0 5px 0 #E5484D">碰！</div>')
    # 星星繞
    body += '<div class="stars" style="position:absolute;left:252px;top:270px;opacity:0;display:flex;gap:4px">%s%s%s</div>' % (star_inline(22), star_inline(16), star_inline(22))
    body += ('<div class="ban" style="position:absolute;left:24px;right:24px;top:560px;opacity:0;border-radius:20px;background:#fff;padding:14px 16px;display:flex;align-items:center;gap:12px;box-shadow:0 6px 0 #C98A00">'
             '<div style="width:52px;height:52px;border-radius:16px;background:#FFE0A3;overflow:hidden;flex:none">%s</div>'
             '<div><div style="font-size:20px;font-weight:900"><span style="color:#E5484D">師長</span> 打倒了 <span style="color:%s">團長</span>！</div>'
             '<div style="font-size:13px;color:%s;margin-top:2px">師長 &gt; 團長・你的師長還站著</div></div></div>') % (head('師長', 52, mood='grin'), BLUE_D, MUTED)
    body += '<div style="position:absolute;left:0;right:0;bottom:36px;text-align:center;color:rgba(255,255,255,.6);font-size:12.5px">（動畫約 3 秒，點一下可略過）</div>'
    T = '6s'
    css = ('.L{animation:L %s infinite}.R{animation:R %s infinite}.Lb{animation:hideB %s infinite}.Lf{animation:showF %s infinite}'
           '.Rb{animation:hideB %s infinite}.Rf{animation:showRf %s infinite}.Rk{animation:showRk %s infinite}'
           '.vs{animation:vs %s infinite}.flash{animation:flash %s infinite}.rays{animation:rays %s infinite;transform-origin:195px 400px}'
           '.pow{animation:pow %s infinite}.ban{animation:ban %s infinite}.stars{animation:stars %s infinite}.ttl{animation:ttl %s infinite}'
           '@keyframes L{0%%{transform:translateX(-260px) rotate(-14deg)}12%%{transform:translateX(18px) rotate(4deg)}16%%{transform:translateX(0) rotate(0)}'
           '50%%{transform:translateX(0)}56%%{transform:translateX(40px) rotate(8deg)}62%%{transform:translateX(0) rotate(0)}68%%{transform:translateY(-16px)}72%%{transform:translateY(0)}76%%{transform:translateY(-8px)}80%%,100%%{transform:translate(0,0)}}'
           '@keyframes R{0%%{transform:translateX(260px) rotate(14deg)}12%%{transform:translateX(-18px) rotate(-4deg)}16%%{transform:translateX(0) rotate(0)}'
           '56%%{transform:translateX(0)}58%%{transform:translateX(10px) rotate(6deg)}60%%{transform:translateX(-8px) rotate(-6deg)}62%%{transform:translateX(0)}'
           '66%%{transform:translate(30px,-40px) rotate(30deg);opacity:1}78%%{transform:translate(260px,-520px) rotate(540deg);opacity:1}79%%,100%%{transform:translate(260px,-520px);opacity:0}}'
           '@keyframes hideB{0%%,24%%{opacity:1;transform:scaleX(1)}30%%{opacity:0;transform:scaleX(0)}96%%{opacity:0}100%%{opacity:1}}'
           '@keyframes showF{0%%,30%%{opacity:0;transform:scaleX(0)}36%%{opacity:1;transform:scaleX(1)}96%%{opacity:1}100%%{opacity:0}}'
           '@keyframes showRf{0%%,30%%{opacity:0;transform:scaleX(0)}36%%{opacity:1;transform:scaleX(1)}58%%{opacity:1}59%%,100%%{opacity:0}}'
           '@keyframes showRk{0%%,58%%{opacity:0}59%%,96%%{opacity:1}100%%{opacity:0}}'
           '@keyframes vs{0%%,13%%{opacity:0;transform:scale(0)}17%%{opacity:1;transform:scale(1.5)}21%%{transform:scale(1)}28%%{opacity:1}32%%,100%%{opacity:0;transform:scale(.6)}}'
           '@keyframes flash{0%%,14%%{opacity:0}15%%{opacity:.9}20%%{opacity:0}57%%{opacity:0}58%%{opacity:.55}62%%,100%%{opacity:0}}'
           '@keyframes rays{0%%,14%%{opacity:0;transform:rotate(0)}18%%{opacity:1}40%%{opacity:1;transform:rotate(30deg)}48%%,100%%{opacity:0;transform:rotate(40deg)}}'
           '@keyframes pow{0%%,56%%{opacity:0;transform:rotate(12deg) scale(0)}60%%{opacity:1;transform:rotate(12deg) scale(1.3)}64%%{transform:rotate(12deg) scale(1)}72%%{opacity:1}76%%,100%%{opacity:0}}'
           '@keyframes stars{0%%,60%%{opacity:0;transform:translateY(0)}64%%{opacity:1}76%%{opacity:1;transform:translate(60px,-120px) rotate(120deg)}80%%,100%%{opacity:0}}'
           '@keyframes ban{0%%,78%%{opacity:0;transform:translateY(40px)}84%%,96%%{opacity:1;transform:translateY(0)}100%%{opacity:0}}'
           '@keyframes ttl{0%%,30%%{opacity:.85}36%%,100%%{opacity:0}}') % ((T,) * 14)
    return page('碰撞動畫', body, css=css)


# ---------------- 7 其他碰撞 ----------------
def mini_panel(i, title, sub, left, right, kind):
    st = 'position:absolute;top:58px;width:96px;height:126px'
    if kind == 'boom':
        fx = ('<div class="bm%d" style="position:absolute;left:115px;top:40px;width:120px;height:120px;opacity:0">'
              '<svg width="120" height="120" viewBox="0 0 100 100">%s<circle cx="50" cy="50" r="22" fill="#FFE27A"/></svg></div>'
              '<div class="bt%d" style="position:absolute;left:0;right:0;top:78px;text-align:center;opacity:0;font-size:40px;font-weight:900;color:#fff;-webkit-text-stroke:3px #E5484D;text-shadow:0 4px 0 #E5484D">轟！</div>') % (
            i, star(50, 50, 48, '#FF7A1A', '#E5484D') + star(50, 50, 34, '#FFC21A', '#FFC21A'), i)
    elif kind == 'dig':
        fx = ('<div class="bt%d" style="position:absolute;left:0;right:0;top:20px;text-align:center;opacity:0;font-size:22px;font-weight:900;color:%s">叮！拆除成功</div>') % (i, GREEN_D)
    else:
        fx = ('<div class="bt%d" style="position:absolute;left:0;right:0;top:82px;text-align:center;opacity:0;font-size:30px;font-weight:900;color:#fff;-webkit-text-stroke:2.5px #2B2B2B;text-shadow:0 4px 0 #2B2B2B">叩！</div>') % i
    lk, rk = left, right
    def fig(k, team, face='normal', mood='smile', pose='stand', flip=False):
        if k in ('炸彈', '地雷', '軍旗'):
            return '<div style="padding-top:24px;display:flex;justify-content:center">%s</div>' % svg(k, 96, team, face, mood)
        return '<div style="display:flex;justify-content:center">%s</div>' % fullsvg(k, 74, team, pose, face, mood, flip=flip)
    lc = fig(lk, RED, pose='fight'); rc = fig(rk, BLUE, pose='fight', flip=True)
    lko = fig(lk, RED, face='ko', mood='o', flip=False)
    rko = fig(rk, BLUE, face='ko', mood='o', flip=True)
    if kind == 'dig':
        lko = fig(lk, RED, mood='grin', pose='win')
    return ('<div style="position:relative;height:214px;border-radius:24px;background:#fff;box-shadow:0 5px 0 #EFE2C4;overflow:hidden;margin-bottom:16px">'
            '<div style="position:absolute;left:18px;top:14px"><div style="font-size:17px;font-weight:900">%s</div><div style="font-size:12.5px;color:%s">%s</div></div>'
            '<div class="ml%d" style="%s;left:40px"><div style="position:absolute;inset:0" class="mla%d">%s</div><div style="position:absolute;inset:0;opacity:0" class="mlb%d">%s</div></div>'
            '<div class="mr%d" style="%s;left:218px"><div style="position:absolute;inset:0" class="mra%d">%s</div><div style="position:absolute;inset:0;opacity:0" class="mrb%d">%s</div></div>'
            '%s</div>') % (title, MUTED, sub, i, st, i, lc, i, lko, i, st, i, rc, i, rko, fx)


def b_clash2():
    body = statusbar()
    body += '<div style="position:absolute;left:18px;top:52px;font-size:23px;font-weight:900">每種碰撞都有自己的動畫</div>'
    body += '<div style="position:absolute;left:18px;top:86px;font-size:13px;color:%s">第一次碰到時會順便教規則</div>' % MUTED
    body += '<div style="position:absolute;left:16px;right:16px;top:118px">'
    body += mini_panel(1, '炸彈：碰到誰都一起炸', '炸彈 vs 軍長 → 兩個都沒了', '炸彈', '軍長', 'boom')
    body += mini_panel(2, '工兵挖地雷', '只有工兵能拆地雷', '工兵', '地雷', 'dig')
    body += mini_panel(3, '一樣大：同歸於盡', '連長 vs 連長 → 兩個一起倒', '連長', '連長', 'tie')
    body += '</div>'
    T = '4s'
    css = ''
    # 1 炸彈
    css += ('.ml1{animation:ml1 %s infinite}.mr1{animation:mr1 %s infinite}.mla1,.mra1{animation:a1 %s infinite}.mlb1,.mrb1{animation:b1 %s infinite}.bm1{animation:bm1 %s infinite}.bt1{animation:bt1 %s infinite}'
            '@keyframes ml1{0%%{transform:translateX(-60px)}25%%,100%%{transform:translateX(30px)}}@keyframes mr1{0%%{transform:translateX(60px)}25%%,100%%{transform:translateX(-30px)}}'
            '@keyframes a1{0%%,30%%{opacity:1}34%%,100%%{opacity:0}}@keyframes b1{0%%,30%%{opacity:0}34%%{opacity:1;transform:translateY(0) rotate(0)}70%%{opacity:1;transform:translateY(30px) rotate(-20deg);filter:brightness(.4)}80%%,100%%{opacity:0;transform:translateY(60px) rotate(-30deg);filter:brightness(.4)}}'
            '@keyframes bm1{0%%,26%%{opacity:0;transform:scale(0)}32%%{opacity:1;transform:scale(1.6) rotate(20deg)}55%%{opacity:.9;transform:scale(1.3) rotate(60deg)}65%%,100%%{opacity:0;transform:scale(2)}}'
            '@keyframes bt1{0%%,28%%{opacity:0;transform:scale(.4)}34%%{opacity:1;transform:scale(1.3)}40%%{transform:scale(1)}70%%{opacity:1}78%%,100%%{opacity:0}}') % ((T,) * 6)
    # 2 工兵挖雷
    css += ('.ml2{animation:ml2 %s infinite}.mla2{animation:a2 %s infinite}.mlb2{animation:b2 %s infinite}.mr2{animation:mr2 %s infinite}.mra2{animation:a2r %s infinite}.mrb2{animation:b2r %s infinite}.bt2{animation:bt2 %s infinite}'
            '@keyframes ml2{0%%{transform:translateX(-50px)}22%%{transform:translateX(56px)}28%%{transform:translateX(56px) rotate(-8deg)}34%%{transform:translateX(56px) rotate(6deg)}40%%{transform:translateX(56px) rotate(-8deg)}46%%,64%%{transform:translateX(56px) rotate(0)}74%%,100%%{transform:translateX(90px)}}'
            '@keyframes a2{0%%,46%%{opacity:1}50%%,100%%{opacity:0}}@keyframes b2{0%%,46%%{opacity:0}50%%,100%%{opacity:1}}'
            '@keyframes mr2{0%%,44%%{transform:translate(0,0) rotate(0)}52%%{transform:translate(20px,-60px) rotate(40deg)}70%%,100%%{transform:translate(70px,-260px) rotate(200deg);opacity:0}}'
            '@keyframes a2r{0%%,44%%{opacity:1}46%%,100%%{opacity:0}}@keyframes b2r{0%%,44%%{opacity:0}46%%,100%%{opacity:1}}'
            '@keyframes bt2{0%%,50%%{opacity:0;transform:translateY(10px)}56%%,90%%{opacity:1;transform:translateY(0)}100%%{opacity:0}}') % ((T,) * 7)
    # 3 平手
    css += ('.ml3{animation:ml3 %s infinite;transform-origin:50%% 100%%}.mr3{animation:mr3 %s infinite;transform-origin:50%% 100%%}.mla3,.mra3{animation:a1 %s infinite}.mlb3,.mrb3{animation:b3 %s infinite}.bt3{animation:bt3 %s infinite}'
            '@keyframes ml3{0%%{transform:translateX(-60px)}25%%{transform:translateX(28px)}32%%{transform:translateX(28px)}60%%,100%%{transform:translateX(10px) rotate(-82deg)}}'
            '@keyframes mr3{0%%{transform:translateX(60px)}25%%{transform:translateX(-28px)}32%%{transform:translateX(-28px)}60%%,100%%{transform:translateX(-10px) rotate(82deg)}}'
            '@keyframes b3{0%%,30%%{opacity:0}34%%,92%%{opacity:1}100%%{opacity:0}}'
            '@keyframes bt3{0%%,24%%{opacity:0;transform:scale(.4)}30%%{opacity:1;transform:scale(1.3)}36%%{transform:scale(1)}60%%{opacity:1}68%%,100%%{opacity:0}}') % ((T,) * 5)
    return page('其他碰撞', body, css=css)


# ---------------- 8 線上配對 ----------------
def b_match():
    body = '<div style="position:absolute;inset:0;background:linear-gradient(#F0646A,#B92D33)"></div>'
    body += statusbar('#fff')
    body += '<div style="position:absolute;left:0;right:0;top:64px;text-align:center;color:#fff"><div style="font-size:14px;font-weight:700;opacity:.85">排位賽・連長組</div><div style="margin-top:6px">' + logo3d('找到對手了！', 34, '#FFFFFF', '#FFE08A', '#7A1015') + '</div></div>'
    rings = ''.join('<div class="rg" style="position:absolute;left:%dpx;top:%dpx;width:%dpx;height:%dpx;border-radius:50%%;border:2px solid rgba(255,255,255,.35);animation-delay:%ss"></div>' % (
        195 - r, 410 - r, 2 * r, 2 * r, d) for r, d in [(120, 0), (120, .7), (120, 1.4)])
    body += rings
    body += ('<div class="sun" style="position:absolute;left:-210px;top:-60px;width:810px;height:810px;background:repeating-conic-gradient(rgba(255,255,255,.12) 0 6deg,transparent 6deg 16deg);'
             '-webkit-mask:radial-gradient(circle,#000 0 25%,transparent 60%);mask:radial-gradient(circle,#000 0 25%,transparent 60%)"></div>')

    def pc(kind, name, rank, lv, rate, x, color, cls):
        return ('<div class="%s" style="position:absolute;left:%dpx;top:200px;width:160px;border-radius:24px;background:#fff;box-shadow:0 7px 0 rgba(0,0,0,.2);padding:14px 0 16px;text-align:center">'
                '<div style="width:100px;height:100px;border-radius:30px;background:%s;margin:0 auto;overflow:hidden">%s</div>'
                '<div style="font-size:18px;font-weight:900;margin-top:10px">%s</div>'
                '<div style="display:inline-block;margin-top:5px;background:#2B2B2B;color:#FFC21A;font-size:12px;font-weight:900;padding:3px 10px;border-radius:999px">%s Lv.%d</div>'
                '<div style="font-size:12.5px;color:%s;margin-top:8px">勝率 %s</div></div>') % (cls, x, color, head(kind, 100), name, rank, lv, MUTED, rate)
    body += pc('連長', '思潮小兵', '連長', 7, '58%', 22, '#FFE0A3', 'pl')
    body += pc('營長', '阿杰', '營長', 11, '54%', 208, '#CFE0FB', 'pr')
    body += '<div class="vs2" style="position:absolute;left:140px;top:250px;width:110px;text-align:center">%s</div>' % vs3d(60)
    body += ('<div style="position:absolute;left:24px;right:24px;top:470px;border-radius:20px;background:rgba(255,255,255,.14);color:#fff;padding:14px 16px;font-size:13.5px;line-height:1.7">'
             '<b>本局規則</b><br>・每步 30 秒，超時自動跳過<br>・裁判模式：碰撞只說誰贏，不公開棋子<br>・贏了 +25 排位分，輸了 −15</div>')
    body += ('<div style="position:absolute;left:0;right:0;top:640px;text-align:center"><div style="color:#fff;font-size:13px;opacity:.85">開始佈陣倒數</div>'
             '<div class="cd" style="font-family:\'Baloo 2\';font-weight:800;font-size:72px;color:#fff;line-height:1.1">3</div></div>')
    body += ('<div style="position:absolute;left:24px;right:24px;bottom:34px;display:flex;justify-content:center;gap:10px">'
             '%s</div>') % ''.join('<span style="background:rgba(255,255,255,.95);color:#2B2B2B;font-size:13px;font-weight:900;padding:7px 12px;border-radius:999px">%s</span>' % t for t in ['請多指教', '手下留情', '我很強喔'])
    css = ('@keyframes rg{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.6);opacity:0}}.rg{animation:rg 2.1s ease-out infinite}'
           '@keyframes pl{0%{transform:translateX(-220px)}100%{transform:translateX(0)}}.pl{animation:pl .6s cubic-bezier(.2,1.4,.5,1) both}'
           '@keyframes pr{0%{transform:translateX(220px)}100%{transform:translateX(0)}}.pr{animation:pr .6s cubic-bezier(.2,1.4,.5,1) both}'
           '@keyframes v2{0%,100%{transform:scale(1)}50%{transform:scale(1.15) rotate(-5deg)}}.vs2{animation:v2 1s ease-in-out infinite}'
           '@keyframes sun{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}.sun{animation:sun 30s linear infinite}')
    return page('線上配對', body, css=css)


# ---------------- 9 結算 + 晉升 ----------------
def b_result():
    body = '<div style="position:absolute;inset:0;background:linear-gradient(#FFE7A6,#FFF6E3 55%)"></div>'
    conf = ''
    import random
    random.seed(4)
    for i in range(36):
        conf += '<div class="cf" style="position:absolute;left:%dpx;top:-20px;width:%dpx;height:%dpx;background:%s;border-radius:2px;animation-delay:-%.2fs;animation-duration:%.1fs"></div>' % (
            random.randint(0, 380), random.choice([6, 8]), random.choice([10, 14]), random.choice(['#E5484D', '#3B7BE8', '#FFC21A', '#4FAE53']), random.random() * 3, 2.6 + random.random() * 1.6)
    body += ('<div class="sun" style="position:absolute;left:-210px;top:-280px;width:810px;height:810px;background:repeating-conic-gradient(rgba(255,255,255,.55) 0 7deg,transparent 7deg 18deg);'
             '-webkit-mask:radial-gradient(circle,#000 0 20%,transparent 55%);mask:radial-gradient(circle,#000 0 20%,transparent 55%)"></div>')
    body += conf + statusbar()
    body += ('<div style="position:absolute;left:0;right:0;top:56px;text-align:center"><div style="font-size:15px;font-weight:900;color:%s">2-4 地雷陣</div>'
             '<div style="margin:4px 0 2px">%s</div>'
             '<div style="margin-top:4px">%s%s%s</div></div>') % (MUTED, logo3d('奪旗成功！', 46, '#FF9CA0', '#D9262E', '#6E0E13'), star_inline(40), '<span style="display:inline-block;transform:translateY(-10px)">' + star_inline(52) + '</span>', star_inline(40))
    # MVP
    body += ('<div style="position:absolute;left:18px;right:18px;top:214px;border-radius:24px;background:#fff;box-shadow:0 6px 0 #EFE2C4;padding:16px;display:flex;gap:14px;align-items:center">'
             '<div style="position:relative;width:110px;height:128px;flex:none"><div style="position:absolute;left:0;right:0;bottom:4px;height:30px;border-radius:50%%;background:radial-gradient(rgba(255,200,60,.7),transparent 70%%)"></div><div style="position:absolute;left:11px;top:0">%s</div><div style="position:absolute;left:8px;bottom:6px">%s</div><div style="position:absolute;top:-6px;left:-8px;background:#2B2B2B;color:#FFC21A;font-family:\'Baloo 2\';font-weight:800;font-size:14px;padding:2px 9px;border-radius:999px;transform:rotate(-10deg)">MVP</div></div>'
             '<div style="flex:1"><div style="font-size:18px;font-weight:900">本場最佳：師長</div><div style="font-size:13px;color:%s;margin-top:4px;line-height:1.6">一個人打倒 4 個敵人<br>還挖出了對方的炸彈</div></div></div>') % (
        svg('師長', 88, mood='grin'), block('師長', RED, 1.3, mood='grin')[0], MUTED)
    stat = lambda n, t: '<div style="text-align:center"><div>%s</div><div style="font-size:12px;color:%s;font-weight:700">%s</div></div>' % (num(n, 26), MUTED, t)
    body += ('<div style="position:absolute;left:18px;right:18px;top:390px;border-radius:20px;background:#fff;box-shadow:0 5px 0 #EFE2C4;padding:12px 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))">%s%s%s</div>') % (
        stat('9', '吃掉敵人'), stat('5', '自己損失'), stat('34', '總步數'))
    # 經驗 + 晉升
    body += ('<div style="position:absolute;left:18px;right:18px;top:486px;border-radius:24px;background:linear-gradient(135deg,#2F3E55,#1E2738);color:#fff;padding:16px;box-shadow:0 6px 0 #11182A;overflow:hidden">'
             '<div class="shine" style="position:absolute;top:0;bottom:0;width:60px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.25),transparent)"></div>'
             '<div style="display:flex;align-items:center;gap:12px">'
             '<div style="width:62px;height:62px;border-radius:18px;background:#FFE0A3;overflow:hidden;opacity:.55">%s</div>'
             '<svg width="26" height="20" viewBox="0 0 26 20"><path d="M2 10 H20 M14 3 L21 10 L14 17" stroke="#FFC21A" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
             '<div class="pop" style="width:76px;height:76px;border-radius:22px;background:#FFE0A3;overflow:hidden;box-shadow:0 0 0 3px #FFC21A,0 0 24px rgba(255,194,26,.7)">%s</div>'
             '<div style="flex:1"><div style="font-size:13px;color:#FFC21A;font-weight:900">晉升！</div><div style="font-size:19px;font-weight:900;white-space:nowrap">連長 → 營長</div><div style="font-size:12px;opacity:.75">換上紅色貝雷帽了</div></div></div>'
             '<div style="margin-top:12px;display:flex;justify-content:space-between;font-size:12.5px;font-weight:700"><span>經驗 +80</span><span>Lv.8・40 / 600</span></div>'
             '<div style="margin-top:5px;height:10px;border-radius:999px;background:rgba(255,255,255,.15);overflow:hidden"><div class="xp" style="height:100%%;background:linear-gradient(90deg,#FFC21A,#FF9F1A)"></div></div></div>') % (
        head('連長', 62), head('營長', 76, mood='grin'))
    body += ('<div style="position:absolute;left:18px;right:18px;top:690px;border-radius:16px;background:#E7F1D2;padding:10px 14px;font-size:13px;font-weight:700;color:%s">解鎖新陣型「鐵桶陣」・可以在佈陣時使用</div>') % GREEN_D
    body += ('<div style="position:absolute;left:18px;right:18px;top:752px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">%s%s</div>') % (
        btn('分享戰報', '#fff', '#2B2B2B', 54, 17, '#EFE2C4'), btn('下一關 ›', GREEN, '#fff', 54, 18, GREEN_D))
    css = ('@keyframes cf{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(880px) rotate(720deg)}}.cf{animation:cf 3s linear infinite}'
           '@keyframes pop{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}.pop{animation:pop 1.2s ease-in-out infinite}'
           '@keyframes xp{0%{width:0}60%,100%{width:7%}}.xp{animation:xp 3s ease-out infinite}'
           '@keyframes sh{0%{left:-80px}60%,100%{left:420px}}.shine{animation:sh 2.6s ease-in-out infinite}'
           '@keyframes sun{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}.sun{animation:sun 40s linear infinite}')
    return page('結算晉升', body, css=css)


# =================== 第二版：立體 ===================
from board3d import Cam, scene, block, tpos


def tree(x, y, s, kind=0):
    w = 54 * s
    if kind == 0:
        g = ('<ellipse cx="27" cy="62" rx="20" ry="6" fill="rgba(0,0,0,.25)"/><rect x="23" y="40" width="8" height="22" rx="3" fill="#7A4E2A"/>'
             '<circle cx="27" cy="26" r="20" fill="#3E8E31"/><circle cx="16" cy="34" r="13" fill="#3A8530"/><circle cx="38" cy="34" r="13" fill="#2F7426"/>'
             '<circle cx="21" cy="18" r="8" fill="#6BBE4E"/>')
    else:
        g = ('<ellipse cx="27" cy="62" rx="16" ry="5" fill="rgba(0,0,0,.25)"/><rect x="24" y="46" width="6" height="16" rx="2" fill="#7A4E2A"/>'
             '<path d="M27 2 L46 50 H8 Z" fill="#2F7A3A"/><path d="M27 2 L46 50 H27 Z" fill="#225E2C"/><path d="M27 2 L18 26" stroke="#6BBE4E" stroke-width="3" stroke-linecap="round"/>')
    return '<svg width="%.1f" height="%.1f" viewBox="0 0 54 66" style="position:absolute;left:%.1fpx;top:%.1fpx" aria-hidden="true">%s</svg>' % (w, w * 66 / 54, x - w / 2, y - w * 62 / 54, g)


def field_bg(cam, horizon=250, fort=True):
    s = ('<div style="position:absolute;left:0;right:0;top:0;height:%dpx;background:linear-gradient(#6EC3F0,#BFE8FB)"></div>'
         '<svg width="390" height="%d" style="position:absolute;left:0;top:0" aria-hidden="true">'
         '<ellipse cx="70" cy="70" rx="46" ry="14" fill="#fff" opacity=".85"/><ellipse cx="96" cy="62" rx="26" ry="14" fill="#fff" opacity=".9"/>'
         '<ellipse cx="300" cy="96" rx="40" ry="11" fill="#fff" opacity=".8"/><ellipse cx="322" cy="88" rx="22" ry="12" fill="#fff" opacity=".85"/>'
         '<path d="M0 %d L50 %d L95 %d L150 %d L210 %d L260 %d L320 %d L390 %d V%d H0 Z" fill="#8FB7D6"/>'
         '<path d="M0 %d L70 %d L130 %d L200 %d L270 %d L340 %d L390 %d V%d H0 Z" fill="#6E9F6A"/>'
         '</svg>') % (horizon + 2, horizon + 2,
                      horizon - 40, horizon - 78, horizon - 50, horizon - 92, horizon - 46, horizon - 70, horizon - 38, horizon - 60, horizon + 2,
                      horizon - 10, horizon - 34, horizon - 16, horizon - 40, horizon - 12, horizon - 30, horizon - 14, horizon + 2)
    s += '<div style="position:absolute;left:0;right:0;top:%dpx;bottom:0;background:linear-gradient(#78B85A,#5DA343 30%%,#4C8F37)"></div>' % horizon
    # 草地小點
    import random
    random.seed(7)
    dots = ''
    for i in range(70):
        x = random.randint(0, 390); y = random.randint(horizon + 4, 844)
        dots += '<ellipse cx="%d" cy="%d" rx="%.1f" ry="%.1f" fill="#8BCB63" opacity=".55"/>' % (x, y, 3 + (y - horizon) / 90, 1 + (y - horizon) / 300)
    s += '<svg width="390" height="844" style="position:absolute;left:0;top:0" aria-hidden="true">%s</svg>' % dots
    return s


def fortress(x, y, s, team=BLUE):
    w = 120 * s
    d = tdark(team)
    g = ('<ellipse cx="60" cy="74" rx="56" ry="8" fill="rgba(0,0,0,.25)"/>'
         '<rect x="14" y="30" width="92" height="42" fill="#A9A08F"/><rect x="14" y="62" width="92" height="10" fill="#857C6B"/>'
         '<rect x="8" y="18" width="24" height="54" fill="#BDB4A2"/><rect x="88" y="18" width="24" height="54" fill="#BDB4A2"/>'
         + ''.join('<rect x="%d" y="12" width="6" height="7" fill="#BDB4A2"/>' % xx for xx in (8, 17, 26, 88, 97, 106))
         + ''.join('<rect x="%d" y="24" width="6" height="7" fill="#A9A08F"/>' % xx for xx in range(36, 86, 10))
         + '<path d="M48 72 V52 Q60 40 72 52 V72 Z" fill="#4A3A2A"/>'
         '<rect x="58" y="-10" width="3" height="40" fill="#5A4A3A"/><path d="M61 -9 Q72 -13 82 -7 V8 Q72 3 61 7 Z" fill="%s"/>' % team)
    return '<svg width="%.1f" height="%.1f" viewBox="0 -12 120 92" style="position:absolute;left:%.1fpx;top:%.1fpx;overflow:visible" aria-hidden="true">%s</svg>' % (w, w * 92 / 120, x - w / 2, y - w * 80 / 120, g)


def hud_top(kind, name, rank, lv, left_txt, timer_pct, color, bubble=None):
    h = ('<div style="position:absolute;left:12px;right:12px;top:14px;height:64px;border-radius:20px;background:rgba(18,28,48,.62);'
         'backdrop-filter:blur(8px);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 6px 16px rgba(0,0,0,.25);display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff">'
         '<div style="width:46px;height:46px;border-radius:14px;background:%s;border:2.5px solid #fff;overflow:hidden;flex:none">%s</div>'
         '<div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:900">%s <span style="font-size:11px;font-weight:700;background:#FFC21A;color:#4A3500;padding:1px 6px;border-radius:999px;margin-left:2px">%s Lv.%d</span></div>'
         '<div style="margin-top:6px;height:6px;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden"><div style="width:%d%%;height:100%%;background:linear-gradient(90deg,#7FB2FF,#3B7BE8)"></div></div></div>'
         '<div style="text-align:right;font-size:12px;font-weight:700;opacity:.85;white-space:nowrap">%s</div></div>') % (color, head(kind, 46), name, rank, lv, timer_pct, left_txt)
    if bubble:
        h += ('<div style="position:absolute;left:118px;top:76px;background:#fff;border:2.5px solid #2B2B2B;border-radius:14px;padding:5px 10px;font-size:13px;font-weight:900;'
              'box-shadow:3px 3px 0 #2B2B2B" class="bub">%s</div>') % bubble
    return h


def gloss(bg1, bg2, edge):
    return 'background:linear-gradient(%s,%s);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 5px 0 %s,0 8px 14px rgba(0,0,0,.2);' % (bg1, bg2, edge)


def hud_bottom():
    h = ('<div style="position:absolute;left:0;right:0;bottom:0;height:132px;background:linear-gradient(rgba(255,246,227,0),rgba(255,246,227,.96) 26%%,#FFF6E3)"></div>'
         '<div style="position:absolute;left:12px;right:12px;bottom:76px;height:58px;display:flex;align-items:center;gap:10px">'
         '<div style="width:50px;height:50px;border-radius:16px;background:#FFE0A3;border:3px solid #fff;box-shadow:0 3px 0 #E9C77E;overflow:hidden;flex:none">%s</div>'
         '<div style="flex:1"><div style="font-size:15px;font-weight:900">思潮小兵（我）</div><div style="font-size:12px;color:%s;font-weight:700">連長 Lv.7・剩 21 子</div></div>'
         '<div style="padding:8px 14px;border-radius:999px;%scolor:#fff;font-weight:900;font-size:15px;display:flex;align-items:center;gap:6px" class="turn">輪到你 %s</div></div>') % (
        head('連長', 50), MUTED, gloss('#F26A6F', '#D63A40', '#9E2328'), num('0:18', 16, '#fff'))
    tools = [('標記', 'M5 4 H19 V20 L12 15 L5 20 Z'), ('表情', 'M12 3 a9 9 0 1 0 0.01 0 M8 14 Q12 18 16 14 M9 9.5 h.01 M15 9.5 h.01'),
             ('提示', 'M9 18 h6 M10 21 h4 M12 3 a6 6 0 0 1 3.5 10.8 V16 h-7 V13.8 A6 6 0 0 1 12 3'), ('選單', 'M4 7 H20 M4 12 H20 M4 17 H20')]
    h += '<div style="position:absolute;left:12px;right:12px;bottom:16px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">'
    for t, d in tools:
        h += ('<button style="height:48px;border:none;border-radius:14px;%sdisplay:flex;align-items:center;justify-content:center;gap:5px;font-size:13.5px;font-weight:900;color:#5E5545">'
              '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="%s" fill="none" stroke="#5E5545" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>%s</button>') % (
            gloss('#FFFFFF', '#F3E8CF', '#D9C69C'), d, t)
    return h + '</div>'


CAM_B = Cam(near_y=652, near_col=78, near_row=56, zfar=1.6)


def battle3_body(bubble='嚇到了吧？'):
    cam = CAM_B
    body = field_bg(cam, 206)
    fx, fy, fs = cam.p(0, -1.6)
    body += fortress(fx, fy, fs * 1.3)
    for x, t, k in [(-3.4, 0.5, 1), (3.5, 1.5, 0), (-3.6, 3.5, 0), (3.3, 4.6, 1), (-3.5, 8.2, 1), (3.6, 9.6, 0), (-3.1, -1.2, 0), (3.1, -1.4, 1), (-2.4, -1.8, 1), (2.3, -2.0, 0)]:
        x0, y0, s0 = cam.p(x, t)
        body += tree(x0, y0, s0 * 1.25, k)
    body += scene(cam, MINE, ENEMY, sel=('M', 0, 1), dots=[('M', 0, 0)], attack=('E', 0, 0), marks={('E', 2, 3): '猜：炸彈？', ('E', 4, 0): '大官？'})
    body += hud_top('營長', '阿杰', '營長', 11, '剩 19 子<br>對手思考中', 40, '#CFE0FB', bubble)
    body += hud_bottom()
    return body


def b_battle3():
    css = ('@keyframes mv{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.25);opacity:.7}}.mv{animation:mv 1s ease-in-out infinite}'
           '@keyframes atk{0%,100%{opacity:1}50%{opacity:.4}}.atk{animation:atk .8s infinite}'
           '@keyframes sg{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.15)}}.selglow{animation:sg 1.2s infinite}'
           '@keyframes tn{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}.turn{animation:tn 1s infinite}'
           '@keyframes bub{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4px) rotate(2deg)}}.bub{animation:bub 1.6s ease-in-out infinite}')
    return page('對戰中', battle3_body(), css=css)


def vs3d(size=96, txt='VS'):
    sh = ','.join('0 %dpx 0 %s' % (i, '#B86E00' if i < 7 else '#7A4500') for i in range(1, 9)) + ',0 12px 18px rgba(0,0,0,.5)'
    return ('<span style="font-family:\'Baloo 2\',sans-serif;font-weight:800;font-size:%dpx;line-height:1;color:#FFD54A;'
            '-webkit-text-stroke:3px #5A2E00;text-shadow:%s;letter-spacing:-2px">%s</span>') % (size, sh, txt)


def b_clash3():
    import math
    body = '<div class="cam" style="position:absolute;inset:0">'
    body += '<div style="position:absolute;inset:-20px;filter:blur(3px) brightness(.55) saturate(1.2)">%s</div>' % battle3_body(bubble=None)
    body += '<div style="position:absolute;inset:0;background:linear-gradient(118deg,rgba(200,30,40,.82) 0 49.6%,rgba(255,255,255,.9) 49.6% 50.4%,rgba(25,70,190,.82) 50.4% 100%)"></div>'
    body += ('<div class="spd" style="position:absolute;left:-250px;top:-50px;width:890px;height:890px;'
             'background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.22) 0 2deg,transparent 2deg 9deg);'
             '-webkit-mask:radial-gradient(circle,transparent 0 120px,#000 300px);mask:radial-gradient(circle,transparent 0 120px,#000 300px)"></div>')
    body += '<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,rgba(255,240,180,.55),transparent 40%)"></div>'
    body += '<div style="position:absolute;left:0;right:0;top:70px;text-align:center;color:#fff;font-size:16px;font-weight:900;letter-spacing:4px;text-shadow:0 2px 0 rgba(0,0,0,.4)" class="ttl">遭遇戰！</div>'
    # 地面光圈
    body += '<div style="position:absolute;left:0;right:0;top:488px;height:70px;border-radius:50%;background:radial-gradient(rgba(255,255,255,.5),transparent 70%)"></div>'
    def hero(kind, team, hidden=False, ko=False, mood='smile'):
        bh, bw, bH = block(kind, team, 1.75, hidden=hidden, ko=ko, mood=mood)
        if hidden:
            top = ('<div style="position:absolute;left:15px;top:6px;width:150px;height:150px;border-radius:50%;'
                   'background:radial-gradient(circle at 50% 45%,rgba(40,50,90,.95),rgba(20,24,50,.85) 55%,rgba(20,24,50,0) 72%)"></div>'
                   '<div style="position:absolute;left:0;right:0;top:20px;text-align:center">' + vs3d(110, '?').replace('#FFD54A', '#9CC0FF').replace('#B86E00', '#1F4FA8').replace('#7A4500', '#0E2A66').replace('#5A2E00', '#0E2A66') + '</div>')
        else:
            top = '<div style="position:absolute;left:5px;top:0">%s</div>' % svg(kind, 170, team, 'ko' if ko else 'normal', mood)
        return ('<div style="position:relative;width:180px;height:270px">%s<div style="position:absolute;left:%.1fpx;bottom:0">%s</div></div>') % (top, 90 - bw / 2, bh)
    ly = ry = 250
    # 殘影
    for i, op in enumerate([.25, .12]):
        body += '<div class="ghL%d" style="position:absolute;left:10px;top:%dpx;opacity:%.2f;filter:blur(2px)">%s</div>' % (i, ly, op, hero('師長', RED, mood='grin'))
    body += '<div class="L" style="position:absolute;left:10px;top:%dpx"><div class="aura" style="position:absolute;left:-30px;right:-30px;top:-20px;bottom:30px;border-radius:50%%;background:radial-gradient(rgba(255,214,80,.8),transparent 65%%);opacity:0"></div>%s</div>' % (ly, hero('師長', RED, mood='grin'))
    RW, RH = 180, 270
    body += ('<div class="R" style="position:absolute;left:200px;top:%dpx;width:%dpx;height:%dpx;perspective:600px">'
             '<div class="Rb" style="position:absolute;inset:0">%s</div><div class="Rf" style="position:absolute;inset:0;opacity:0">%s</div><div class="Rk" style="position:absolute;inset:0;opacity:0">%s'
             '<svg class="crack" width="%d" height="%d" viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;left:0;top:0" aria-hidden="true">'
             '<path d="M52 10 L44 34 L58 50 L46 70 L54 96 M44 34 L26 42 M58 50 L78 46 M46 70 L28 80" fill="none" stroke="#1A1A1A" stroke-width="1.6" stroke-linejoin="round"/></svg></div></div>') % (
        ry, RW, RH, hero('團長', BLUE, hidden=True), hero('團長', BLUE, mood='o'), hero('團長', BLUE, ko=True, mood='o'), RW, RH)
    # 碎片
    for i, (dx, dy, rot) in enumerate([(160, -260, 260), (220, -60, 420), (120, 160, -300), (40, -320, -200), (200, 120, 500)]):
        body += ('<div class="fr" style="position:absolute;left:%dpx;top:%dpx;width:%dpx;height:%dpx;border-radius:8px;background:linear-gradient(#5C95F0,#1F4FA8);'
                 'box-shadow:inset 0 2px 0 rgba(255,255,255,.4);--dx:%dpx;--dy:%dpx;--r:%ddeg;opacity:0"></div>') % (
            260 + (i % 3) * 16, 420 + (i % 2) * 30, 26 + (i % 3) * 8, 20 + (i % 2) * 10, dx, dy, rot)
    # 火花
    for i in range(16):
        a = i * 22.5
        body += ('<div class="sp" style="position:absolute;left:192px;top:400px;width:%dpx;height:5px;border-radius:3px;background:linear-gradient(90deg,#FFF6C8,#FFB020);'
                 'transform-origin:0 50%%;--a:%ddeg;opacity:0"></div>') % (22 + (i % 3) * 10, a)
    body += '<div class="ring" style="position:absolute;left:115px;top:320px;width:160px;height:160px;border-radius:50%;border:8px solid #fff;opacity:0;box-shadow:0 0 30px #FFE27A"></div>'
    body += ('<svg class="bolt" width="120" height="200" viewBox="0 0 60 100" style="position:absolute;left:135px;top:300px;opacity:0" aria-hidden="true">'
             '<path d="M34 0 L14 46 L30 46 L18 100 L50 36 L32 36 L44 0 Z" fill="#FFF3A0" stroke="#FFB020" stroke-width="3" stroke-linejoin="round"/></svg>')
    body += '<div class="vs" style="position:absolute;left:0;right:0;top:150px;text-align:center;opacity:0">%s</div>' % vs3d(104)
    body += ('<div class="who" style="position:absolute;left:210px;top:196px;width:160px;text-align:center;opacity:0">'
             '<div style="display:inline-block;background:#fff;color:%s;font-size:17px;font-weight:900;padding:6px 14px;border-radius:12px;box-shadow:0 4px 0 %s">敵方是…團長！</div></div>') % (BLUE_D, BLUE_D)
    body += ('<div class="cmp" style="position:absolute;left:0;right:0;top:572px;text-align:center;opacity:0">'
             '<span style="display:inline-flex;align-items:center;gap:10px;background:rgba(0,0,0,.55);color:#fff;font-size:22px;font-weight:900;padding:8px 18px;border-radius:999px">'
             '<span style="color:#FF9C9F">師長</span>%s<span style="color:#9CC0FF">團長</span></span></div>') % vs3d(40, '&gt;')
    body += '<div class="pow" style="position:absolute;left:190px;top:180px;opacity:0;transform:rotate(-12deg)">%s</div>' % vs3d(80, 'KO!')
    body += ('<div class="ban" style="position:absolute;left:18px;right:18px;top:640px;opacity:0;border-radius:22px;padding:14px 16px;display:flex;align-items:center;gap:12px;%s">'
             '<div style="width:56px;height:56px;border-radius:16px;background:#FFE0A3;overflow:hidden;flex:none;border:3px solid #fff">%s</div>'
             '<div style="flex:1"><div style="font-size:21px;font-weight:900;color:#2B2B2B"><span style="color:#E5484D">師長</span> 打倒了 <span style="color:%s">團長</span>！</div>'
             '<div style="font-size:13px;color:%s;margin-top:2px;font-weight:700">你的師長還站著・經驗 +15</div></div></div>') % (
        gloss('#FFFFFF', '#FFF1D2', '#C98A00'), head('師長', 56, mood='grin'), BLUE_D, MUTED)
    body += '<div class="flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>'
    body += '</div>'
    body += '<div style="position:absolute;left:0;right:0;bottom:22px;text-align:center;color:rgba(255,255,255,.75);font-size:12.5px;font-weight:700">（實際約 3 秒・點一下可略過）</div>'
    T = '6.5s'
    css = ('.cam,.L,.ghL0,.ghL1,.R,.Rb,.Rf,.Rk,.vs,.flash,.spd,.ring,.bolt,.sp,.who,.cmp,.pow,.ban,.fr,.aura,.ttl,.crack{animation-duration:@T@;animation-iteration-count:infinite}'
           '.cam{animation-name:cam}.L{animation-name:L}.ghL0{animation-name:g0}.ghL1{animation-name:g1}.R{animation-name:R}.Rb{animation-name:Rb}.Rf{animation-name:Rf}.Rk{animation-name:Rk}'
           '.vs{animation-name:vs}.flash{animation-name:fl}.spd{animation-name:spd;animation-timing-function:linear}.ring{animation-name:ring}.bolt{animation-name:bolt}.sp{animation-name:sp}'
           '.who{animation-name:who}.cmp{animation-name:cmp}.pow{animation-name:pow}.ban{animation-name:ban}.fr{animation-name:fr}.aura{animation-name:aura}.ttl{animation-name:ttl}.crack{animation-name:crk}'
           '@keyframes cam{0%,11%{transform:scale(1)}12%{transform:scale(1.08) translate(6px,-4px)}13%{transform:scale(1.08) translate(-7px,5px)}14%{transform:scale(1.08) translate(5px,3px)}16%{transform:scale(1.05)}'
           '57%{transform:scale(1.05)}59%{transform:scale(1.12) translate(-8px,4px)}60%{transform:scale(1.12) translate(8px,-5px)}61%{transform:scale(1.12) translate(-4px,2px)}66%,100%{transform:scale(1)}}'
           '@keyframes L{0%{transform:translateX(-300px) rotate(-8deg)}10%{transform:translateX(30px) rotate(3deg)}12%{transform:translateX(16px)}16%{transform:translateX(0)}'
           '52%{transform:translateX(0)}56%{transform:translateX(-24px) rotate(-6deg)}59%{transform:translateX(56px) rotate(6deg)}64%{transform:translateX(10px) rotate(0)}'
           '72%{transform:translateX(40px) translateY(0)}76%{transform:translateX(40px) translateY(-34px)}80%{transform:translateX(40px) translateY(0)}83%{transform:translateX(40px) translateY(-14px)}86%,100%{transform:translateX(40px) translateY(0)}}'
           '@keyframes g0{0%{transform:translateX(-360px);opacity:.25}10%{transform:translateX(-30px);opacity:.25}14%,100%{transform:translateX(0);opacity:0}}'
           '@keyframes g1{0%{transform:translateX(-420px);opacity:.12}10%{transform:translateX(-70px);opacity:.12}14%,100%{transform:translateX(0);opacity:0}}'
           '@keyframes R{0%{transform:translateX(300px) rotate(8deg)}10%{transform:translateX(-30px) rotate(-3deg)}12%{transform:translateX(-16px)}16%{transform:translateX(0)}59%{transform:translateX(0)}61%{transform:translateX(20px) rotate(8deg)}64%,100%{transform:translateX(22px) rotate(4deg)}}'
           '@keyframes Rb{0%,30%{opacity:1;transform:rotateY(0)}35%{opacity:1;transform:rotateY(90deg)}35.1%,100%{opacity:0}}'
           '@keyframes Rf{0%,35%{opacity:0;transform:rotateY(-90deg)}35.1%{opacity:1;transform:rotateY(-90deg)}40%{opacity:1;transform:rotateY(0)}59%{opacity:1}59.1%,100%{opacity:0}}'
           '@keyframes Rk{0%,59%{opacity:0}59.1%{opacity:1;transform:none}64%{opacity:1;transform:none}66%{opacity:0;transform:scale(1.1)}100%{opacity:0}}'
           '@keyframes crk{0%,60%{opacity:0}61%,100%{opacity:1}}'
           '@keyframes fr{0%,64%{opacity:0;transform:translate(0,0) rotate(0)}65%{opacity:1}82%{opacity:1;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}86%,100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}}'
           '@keyframes vs{0%,11%{opacity:0;transform:scale(3)}14%{opacity:1;transform:scale(.9)}16%{transform:scale(1.05)}18%{transform:scale(1)}28%{opacity:1;transform:scale(1)}32%,100%{opacity:0;transform:scale(.4)}}'
           '@keyframes fl{0%,11%{opacity:0}12%{opacity:.95}17%{opacity:0}58%{opacity:0}59%{opacity:.8}63%,100%{opacity:0}}'
           '@keyframes spd{0%{transform:rotate(0)}100%{transform:rotate(40deg)}}'
           '@keyframes ring{0%,11%{opacity:0;transform:scale(.2)}12%{opacity:1;transform:scale(.4)}22%{opacity:0;transform:scale(2.6)}58%{opacity:0;transform:scale(.2)}59%{opacity:1;transform:scale(.4)}68%,100%{opacity:0;transform:scale(2.6)}}'
           '@keyframes bolt{0%,11%{opacity:0;transform:scale(.6)}12%{opacity:1;transform:scale(1.1)}14%{opacity:.3}15%{opacity:1}18%{opacity:0}100%{opacity:0}}'
           '@keyframes sp{0%,11%{opacity:0;transform:rotate(var(--a)) translateX(0) scaleX(.3)}12%{opacity:1;transform:rotate(var(--a)) translateX(20px) scaleX(1)}24%{opacity:0;transform:rotate(var(--a)) translateX(170px) scaleX(.4)}'
           '58%{opacity:0;transform:rotate(var(--a)) translateX(0) scaleX(.3)}59%{opacity:1;transform:rotate(var(--a)) translateX(20px) scaleX(1)}70%,100%{opacity:0;transform:rotate(var(--a)) translateX(170px) scaleX(.4)}}'
           '@keyframes who{0%,36%{opacity:0;transform:translateY(16px)}40%,52%{opacity:1;transform:translateY(0)}56%,100%{opacity:0}}'
           '@keyframes cmp{0%,42%{opacity:0;transform:scale(.6)}46%,56%{opacity:1;transform:scale(1)}60%,100%{opacity:0}}'
           '@keyframes pow{0%,59%{opacity:0;transform:rotate(-12deg) scale(3)}62%{opacity:1;transform:rotate(-12deg) scale(.9)}64%{transform:rotate(-12deg) scale(1.05)}74%{opacity:1}78%,100%{opacity:0}}'
           '@keyframes ban{0%,74%{opacity:0;transform:translateY(60px)}79%,96%{opacity:1;transform:translateY(0)}100%{opacity:0}}'
           '@keyframes aura{0%,72%{opacity:0;transform:scale(.6)}76%,96%{opacity:1;transform:scale(1.15)}100%{opacity:0}}'
           '@keyframes ttl{0%,10%{opacity:1}14%,100%{opacity:0}}').replace('@T@', T)
    return page('碰撞動畫', body, css=css)


def logo3d(text, size=44, c1='#FFE680', c2='#FFB300', edge='#7A3E00'):
    sh = ','.join('0 %dpx 0 %s' % (i, edge) for i in range(1, 7)) + ',0 10px 14px rgba(0,0,0,.35)'
    return ('<span style="font-family:\'Noto Sans TC\',sans-serif;font-weight:900;font-size:%dpx;line-height:1.05;'
            'background:linear-gradient(%s 20%%,%s 80%%);-webkit-background-clip:text;background-clip:text;color:transparent;'
            'filter:drop-shadow(0 -2px 0 %s) drop-shadow(2px 0 0 %s) drop-shadow(-2px 0 0 %s) drop-shadow(0 6px 0 %s) drop-shadow(0 8px 10px rgba(0,0,0,.35));letter-spacing:2px">%s</span>') % (
        size, c1, c2, edge, edge, edge, edge, text)


def island(x, y, w, h, depth=40, top='#7CC456', top2='#58A63C'):
    # 一塊漂浮的小島：上面草地、下面土崖
    rx, ry = w / 2, h / 2
    return ('<svg width="%d" height="%d" viewBox="0 0 %d %d" style="position:absolute;left:%dpx;top:%dpx;overflow:visible" aria-hidden="true">'
            '<defs><linearGradient id="cl%d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B07A44"/><stop offset="1" stop-color="#6B4325"/></linearGradient>'
            '<radialGradient id="tp%d" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient></defs>'
            '<path d="M0 %.1f A%.1f %.1f 0 0 0 %.1f %.1f L%.1f %.1f Q%.1f %.1f %.1f %.1f Q%.1f %.1f 0 %.1f Z" fill="url(#cl%d)"/>'
            '<path d="M%.1f %.1f Q%.1f %.1f %.1f %.1f" fill="none" stroke="#5A371C" stroke-width="2" opacity=".5"/>'
            '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="url(#tp%d)"/>'
            '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="#A6DD7A" stroke-width="3" opacity=".7"/></svg>') % (
        w, h + depth * 2, w, h + depth * 2, x, y, int(x + w), int(x + w), top, top2,
        ry, rx, ry, w, ry, w, ry + depth * .6, w * .75, ry * 2 + depth * 1.8, w * .5, ry * 2 + depth * 2, w * .2, ry * 2 + depth * 1.7, ry + depth * .5, int(x + w),
        w * .12, ry + depth * .55, w * .5, ry * 2 + depth * .9, w * .88, ry + depth * .55,
        rx, ry, rx, ry, int(x + w), rx, ry - 2, rx - 4, ry - 4)


def clouds(items):
    s = ''
    for x, y, sc in items:
        s += ('<svg width="%d" height="%d" viewBox="0 0 100 40" style="position:absolute;left:%dpx;top:%dpx" aria-hidden="true">'
              '<ellipse cx="50" cy="30" rx="48" ry="10" fill="#fff" opacity=".9"/><circle cx="34" cy="22" r="14" fill="#fff"/><circle cx="56" cy="16" r="16" fill="#fff"/><circle cx="74" cy="25" r="10" fill="#fff"/>'
              '<ellipse cx="50" cy="34" rx="44" ry="5" fill="#D6ECF8"/></svg>') % (100 * sc, 40 * sc, x, y)
    return s


def b_home3():
    body = '<div style="position:absolute;inset:0;background:linear-gradient(#5FB8EE 0,#A9DEFA 300px,#FFF6E3 360px)"></div>'
    body += '<div class="sun" style="position:absolute;left:-210px;top:-260px;width:810px;height:810px;background:repeating-conic-gradient(rgba(255,255,255,.16) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 0 30%,transparent 60%);mask:radial-gradient(circle,#000 0 30%,transparent 60%)"></div>'
    body += clouds([(-14, 150, .9), (290, 120, .8), (250, 250, .55)])
    # 玩家列
    body += ('<div style="position:absolute;left:12px;right:12px;top:14px;height:62px;border-radius:20px;background:rgba(255,255,255,.82);backdrop-filter:blur(8px);'
             'box-shadow:0 6px 16px rgba(30,60,100,.18),inset 0 1px 0 #fff;display:flex;align-items:center;gap:10px;padding:0 12px">'
             '<div style="width:46px;height:46px;border-radius:14px;background:#FFE0A3;border:2.5px solid #fff;box-shadow:0 2px 0 #E9C77E;overflow:hidden;flex:none">%s</div>'
             '<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:15px;font-weight:900">思潮小兵</span>'
             '<span style="background:%s;color:#fff;font-size:11px;font-weight:900;padding:1px 7px;border-radius:999px">連長 Lv.7</span></div>'
             '<div style="margin-top:6px;height:8px;border-radius:999px;background:#E9E2D0;overflow:hidden"><div style="width:68%%;height:100%%;background:linear-gradient(90deg,#FFC21A,#FF8A00)"></div></div></div>'
             '<div style="display:flex;align-items:center;gap:4px;background:#fff;border-radius:999px;padding:3px 10px 3px 4px;box-shadow:inset 0 0 0 1.5px #F0E2BE">%s%s</div></div>') % (
        head('連長', 46), GREEN, star_badge(), num('128', 14))
    body += '<div style="position:absolute;left:0;right:0;top:86px;text-align:center">%s</div>' % logo3d('軍棋小兵團', 46)
    body += '<div style="position:absolute;left:0;right:0;top:146px;text-align:center;font-size:13px;font-weight:900;color:#fff;letter-spacing:2px;text-shadow:0 2px 0 rgba(20,60,100,.35)">翻開棋子，才知道誰大！</div>'
    # 漂浮小島＋三個角色
    body += island(40, 262, 310, 70, 34)
    for k, x, y, sc in [('工兵', 70, 196, .9), ('炸彈', 236, 206, .82), ('司令', 132, 166, 1.15)]:
        bh, bw, bH = block(k, RED, sc * .95)
        body += '<div class="hop%s" style="position:absolute;left:%dpx;top:%dpx;width:%dpx;text-align:center">' % (
            {'司令': 0, '工兵': 1, '炸彈': 2}[k], x, y, 120 * sc)
        body += '<div style="display:flex;justify-content:center;margin-bottom:-%dpx">%s</div><div style="display:flex;justify-content:center">%s</div></div>' % (
            int(6 * sc), svg(k, int(92 * sc)), bh)
    def card3(top, h, c1, c2, edge, inner):
        return ('<div style="position:absolute;left:14px;right:14px;top:%dpx;height:%dpx;border-radius:24px;background:linear-gradient(160deg,%s,%s);'
                'box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -4px 0 rgba(0,0,0,.12),0 7px 0 %s,0 12px 22px rgba(0,0,0,.18);overflow:hidden;color:#fff">'
                '<div style="position:absolute;left:0;right:0;top:0;height:46%%;background:linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,0));border-radius:24px 24px 0 0"></div>%s</div>') % (top, h, c1, c2, edge, inner)
    body += card3(368, 150, '#5BC062', '#2E7D32', '#1F5E24',
                  ('<div style="position:absolute;right:-10px;bottom:-24px">%s</div>'
                   '<div style="position:absolute;left:18px;top:14px"><div style="font-size:12.5px;font-weight:700;opacity:.9">闖關模式</div>'
                   '<div style="font-size:23px;font-weight:900;margin-top:2px;text-shadow:0 2px 0 rgba(0,0,0,.18)">第 2 章 叢林地雷區</div>'
                   '<div style="font-size:12.5px;margin-top:3px;opacity:.95">下一關 2-4「地雷陣」・%s 11 / 18</div></div>'
                   '<div style="position:absolute;left:18px;bottom:16px"><button style="height:44px;padding:0 22px;border:none;border-radius:14px;font-size:16px;font-weight:900;color:#4A3500;%s">繼續闖關 ›</button></div>') % (
                      old_mine(128), star_inline(), gloss('#FFE066', '#FFB800', '#B97F00')))
    body += card3(534, 122, '#F5767B', '#D0353B', '#9E2328',
                  ('<div style="position:absolute;right:12px;top:10px;display:flex;align-items:center;gap:2px">%s%s%s</div>'
                   '<div style="position:absolute;left:18px;top:13px"><div style="font-size:12.5px;font-weight:700;opacity:.9">線上對戰</div><div style="font-size:22px;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.18)">真人 1 對 1</div>'
                   '</div><div style="position:absolute;left:136px;top:36px;font-size:11.5px;font-weight:700;background:rgba(0,0,0,.18);padding:2px 8px;border-radius:999px">1,284 人在線</div>'
                   '<div style="position:absolute;left:14px;right:14px;bottom:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">'
                   '<button style="height:40px;border:none;border-radius:13px;font-size:15px;font-weight:900;color:#C62E34;%s">排位配對</button>'
                   '<button style="height:40px;border:none;border-radius:13px;font-size:15px;font-weight:900;color:#fff;%s">好友房間</button></div>') % (
                      head('營長', 42), vs3d(22), head('師長', 42), gloss('#FFFFFF', '#FBE3E4', '#E9A5A8'), gloss('#E04E54', '#B82A30', '#8C1D22')))
    small = lambda x, t, s2, k, c1, c2, e: ('<div style="position:absolute;left:%s;top:672px;width:calc(50%% - 20px);height:86px;border-radius:20px;%soverflow:hidden">'
                                            '<div style="position:absolute;left:14px;top:12px;font-size:16px;font-weight:900;color:%s">%s</div>'
                                            '<div style="position:absolute;left:14px;top:36px;font-size:11.5px;color:%s;line-height:1.45;width:92px">%s</div>'
                                            '<div style="position:absolute;right:-6px;bottom:-12px">%s</div></div>') % (x, gloss(c1, c2, e), GREEN_D if k == '工兵' else '#B3262C', t, MUTED, s2, svg(k, 70))
    body += small('14px', '跟電腦練習', '簡單・普通・困難', '工兵', '#FFFFFF', '#F6EEDC', '#D9C69C')
    body += small('calc(50% + 6px)', '同一支手機', '兩人輪流<br>換人自動蓋牌', '軍旗', '#FFFFFF', '#F6EEDC', '#D9C69C')
    body += navbar('首頁')
    css = ('@keyframes sun{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}.sun{animation:sun 60s linear infinite}'
           '@keyframes hop{0%,80%,100%{transform:translateY(0)}88%{transform:translateY(-10px)}}.hop0{animation:hop 2.4s infinite}.hop1{animation:hop 2.4s .3s infinite}.hop2{animation:hop 2.4s .6s infinite}')
    return page('首頁', body, css=css)


def pedestal(x, y, label, state, w=64):
    h = 16
    if state == 'done':
        c1, c2, e, fg = '#FFE066', '#F0A800', '#A86F00', '#5A3E00'
    elif state == 'now':
        c1, c2, e, fg = '#FF7A7F', '#D9363C', '#8E1D22', '#fff'
    else:
        c1, c2, e, fg = '#E9E4D6', '#C9C1AE', '#8F8775', '#8F8775'
    s = ('<div style="position:absolute;left:%dpx;top:%dpx;width:%dpx;height:%dpx">'
         '<div style="position:absolute;left:-6px;right:-6px;bottom:-10px;height:22px;border-radius:50%%;background:rgba(30,50,10,.35);filter:blur(3px)"></div>'
         '<div style="position:absolute;left:0;right:0;bottom:0;height:%dpx;border-radius:0 0 %dpx %dpx / 0 0 %dpx %dpx;background:linear-gradient(90deg,%s,%s 40%%,%s)"></div>'
         '<div style="position:absolute;left:0;right:0;top:0;height:%dpx;border-radius:50%%;background:radial-gradient(circle at 40%% 35%%,%s,%s);box-shadow:inset 0 2px 0 rgba(255,255,255,.6);'
         'display:flex;align-items:center;justify-content:center">%s</div></div>') % (
        x - w / 2, y - w * .32 - h, w, w * .64 + h, w * .32 + h, w / 2, w / 2, w * .32, w * .32, e, c2, e, w * .64, c1, c2,
        num(label, 18, fg) if state != 'lock' else '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="#8F8775"/><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" fill="none" stroke="#8F8775" stroke-width="2.4"/></svg>')
    return s


def b_map3():
    body = '<div style="position:absolute;inset:0;background:linear-gradient(#5FB8EE,#BDE7FB 60%,#E8F7FF)"></div>'
    body += clouds([(-30, 96, 1.1), (280, 70, .9), (250, 600, 1.3), (-40, 560, 1.1)])
    # 大島：草地＋土崖＋瀑布
    top = 'M24 260 Q10 160 112 128 Q205 96 292 126 Q386 152 372 262 Q386 420 360 520 Q330 618 200 624 Q62 630 32 520 Q6 400 24 260 Z'
    body += ('<svg width="390" height="844" style="position:absolute;left:0;top:0" aria-hidden="true"><defs>'
             '<linearGradient id="mcl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98451"/><stop offset=".6" stop-color="#8A5A30"/><stop offset="1" stop-color="#5E3A1C"/></linearGradient>'
             '<radialGradient id="mtp" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#8FD066"/><stop offset=".7" stop-color="#5EAE44"/><stop offset="1" stop-color="#3F8A30"/></radialGradient>'
             '<linearGradient id="wf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD6F7"/><stop offset="1" stop-color="#E8F7FF" stop-opacity="0"/></linearGradient></defs>'
             '<path d="%s" fill="rgba(20,60,90,.25)" transform="translate(0,90)" style="filter:blur(10px)"/>'
             '<path d="M32 520 Q62 630 200 624 Q330 618 360 520 L352 600 Q330 700 200 712 Q70 706 40 600 Z" fill="url(#mcl)"/>'
             '<path d="M44 560 Q120 640 200 646 Q290 642 352 560 M52 600 Q130 668 200 676 Q280 668 344 600" fill="none" stroke="#5A371C" stroke-width="2" opacity=".45"/>'
             '<path d="M300 600 L320 600 L326 760 L294 760 Z" fill="url(#wf)"/>'
             '<path d="%s" fill="url(#mtp)" stroke="#A9DD7E" stroke-width="3"/>'
             '<path d="M330 380 Q300 470 312 600" fill="none" stroke="#6CC2EE" stroke-width="16" stroke-linecap="round"/>'
             '<path d="M330 380 Q300 470 312 600" fill="none" stroke="#B5E5FA" stroke-width="5" stroke-dasharray="8 12" stroke-linecap="round"/>'
             '</svg>') % (top, top)
    # 小路
    pathd = 'M300 610 L300 560 C300 520 110 545 110 505 C110 462 270 478 270 432 C270 388 120 398 120 352 C120 305 270 320 270 280 C270 236 180 232 160 214'
    body += ('<svg width="390" height="844" style="position:absolute;left:0;top:0" aria-hidden="true"><path d="%s" fill="none" stroke="#C9A468" stroke-width="26" stroke-linecap="round"/>'
             '<path d="%s" fill="none" stroke="#F3DDA2" stroke-width="20" stroke-linecap="round"/><path d="%s" fill="none" stroke="#E4C584" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/></svg>') % (pathd, pathd, pathd)
    # 樹、地雷
    deco = [(60, 300, .9, 0), (330, 230, .8, 1), (212, 360, .7, 1), (48, 440, 1, 0), (200, 520, .75, 0), (350, 330, .7, 0), (70, 230, .7, 1), (230, 210, .6, 0), (176, 600, .8, 1)]
    for x, y, sc, k in sorted(deco, key=lambda a: a[1]):
        body += tree(x, y, sc, k)
    for x, y in [(190, 300), (60, 380), (215, 465), (335, 470)]:
        body += '<div style="position:absolute;left:%dpx;top:%dpx">%s</div>' % (x - 13, y - 18, svg('地雷', 26))
    # 關卡台
    for x, y, t, st, stars in [(300, 560, '2-1', 'done', 3), (110, 505, '2-2', 'done', 3), (270, 432, '2-3', 'done', 2), (120, 352, '2-4', 'now', 0), (270, 280, '2-5', 'lock', 0)]:
        if st == 'now':
            body += '<div class="beam" style="position:absolute;left:%dpx;top:%dpx;width:58px;height:120px;background:linear-gradient(rgba(255,235,140,0),rgba(255,235,140,.75));border-radius:30px 30px 0 0"></div>' % (x - 29, y - 130)
        body += pedestal(x, y, t, st)
        if st == 'done':
            body += '<div style="position:absolute;left:%dpx;top:%dpx;width:80px;text-align:center">%s</div>' % (
                x - 40, y + 20, ''.join(star_inline(15) if i < stars else '<svg width="15" height="15" viewBox="0 0 100 100" style="vertical-align:-2px">%s</svg>' % star(50, 52, 46, '#C9C1AE', '#fff') for i in range(3)))
            body += '<svg width="26" height="30" viewBox="0 0 26 30" style="position:absolute;left:%dpx;top:%dpx" aria-hidden="true"><rect x="2" y="0" width="3" height="30" fill="#7A4E2A"/><path d="M5 1 Q14 -2 24 3 V14 Q14 9 5 13 Z" fill="#E5484D"/></svg>' % (x + 14, y - 52)
        if st == 'now':
            body += '<div class="bob" style="position:absolute;left:%dpx;top:%dpx">%s</div>' % (x - 34, y - 112, svg('連長', 68))
    # 魔王堡壘
    body += fortress(160, 214, 1.15)
    body += '<div class="bob2" style="position:absolute;left:206px;top:118px">%s</div>' % old_mine(78)
    body += '<div style="position:absolute;left:84px;top:222px"><span style="background:#2B2B2B;color:#FFC21A;font-size:12px;font-weight:900;padding:4px 10px;border-radius:999px;box-shadow:0 3px 0 rgba(0,0,0,.25)">2-6 魔王・地雷阿伯</span></div>'
    body += ('<div style="position:absolute;left:12px;right:12px;top:14px;height:58px;border-radius:20px;background:rgba(255,255,255,.85);backdrop-filter:blur(8px);display:flex;align-items:center;padding:0 14px;gap:10px;box-shadow:0 6px 16px rgba(30,60,100,.18)">'
             '<div style="font-size:24px;font-weight:900;color:%s">‹</div><div style="flex:1"><div style="font-size:12px;color:%s;font-weight:700">第 2 章</div><div style="font-size:18px;font-weight:900">叢林地雷區</div></div>'
             '<div style="display:flex;align-items:center;gap:4px;font-weight:900">%s%s</div></div>') % (GREEN_D, MUTED, star_inline(18), num('11/18', 16))
    body += ('<div style="position:absolute;left:12px;right:12px;bottom:14px;border-radius:26px;background:#fff;box-shadow:0 -2px 0 rgba(0,0,0,.04),0 10px 30px rgba(0,0,0,.25);padding:16px 18px 16px">'
             '<div style="display:flex;align-items:center;gap:8px"><span style="background:#E5484D;color:#fff;font-size:12px;font-weight:900;padding:3px 9px;border-radius:999px">2-4</span>'
             '<span style="font-size:20px;font-weight:900">地雷陣</span><span style="margin-left:auto;font-size:12px;color:%s;font-weight:700">對手：阿伯的徒弟</span></div>'
             '<div style="font-size:13.5px;color:#5E5545;margin-top:8px;line-height:1.55">這關敵人有 <b style="color:#E5484D">5 顆地雷</b>（平常 3 顆），工兵要省著用！</div>'
             '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">%s</div>'
             '<div style="display:flex;align-items:center;gap:10px;margin-top:12px"><div style="font-size:12px;color:%s;line-height:1.4;flex:1">過關獎勵<br><b style="color:#2B2B2B">經驗 +80・新陣型「鐵桶陣」</b></div>'
             '<button style="height:50px;padding:0 26px;border:none;border-radius:16px;color:#fff;font-size:18px;font-weight:900;%s">開始挑戰</button></div></div>') % (
        MUTED, ''.join('<span style="font-size:12px;background:#F6EEDC;border-radius:8px;padding:4px 8px;font-weight:700">%s %s</span>' % (star_inline(12), t) for t in ['獲勝', '工兵沒全倒', '40 步內奪旗']),
        MUTED, gloss('#5BC062', '#2E7D32', '#1F5E24'))
    css = ('@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}.bob{animation:bob 1.4s ease-in-out infinite}.bob2{animation:bob 2.2s ease-in-out infinite}'
           '@keyframes beam{0%,100%{opacity:.55}50%{opacity:1}}.beam{animation:beam 1.4s infinite}')
    return page('闖關地圖', body, css=css)


CAM_D = Cam(near_y=600, near_col=78, near_row=66, zfar=1.38, tmax=5)


def b_deploy3():
    cam = CAM_D
    body = field_bg(cam, 150, fort=False)
    for x, t, k in [(-3.4, 0.2, 1), (3.5, 1.2, 0), (-3.6, 3.0, 0), (3.4, 4.4, 1), (-2.6, -1.0, 0), (2.5, -1.1, 1)]:
        x0, y0, s0 = cam.p(x, t)
        body += tree(x0, y0, s0 * 1.3, k)
    body += '<div style="position:absolute;left:0;right:0;top:150px;height:90px;background:linear-gradient(rgba(240,245,255,.95),rgba(240,245,255,0))"></div>'
    body += '<div style="position:absolute;left:0;right:0;top:170px;text-align:center;font-size:13px;font-weight:900;color:%s">對手正在佈陣…（雲霧裡看不到）</div>' % BLUE_D
    body += scene(cam, MINE, {}, sides=('M',), sel=('M', 4, 5), far_pad=.6, near_pad=.8)
    x, y, s = cam.p(2, 5)
    body += '<div style="position:absolute;left:%dpx;top:%dpx;background:#2B2B2B;color:#fff;font-size:12px;font-weight:700;padding:5px 9px;border-radius:10px;white-space:nowrap">點另一顆就交換</div>' % (x - 118, y - 96)
    body += ('<div style="position:absolute;left:12px;right:12px;top:14px;height:66px;border-radius:20px;background:rgba(255,255,255,.85);backdrop-filter:blur(8px);box-shadow:0 6px 16px rgba(30,60,100,.18);display:flex;align-items:center;gap:10px;padding:0 14px">'
             '<div style="flex:1"><div style="font-size:12px;color:%s;font-weight:700">2-4 地雷陣・開戰前</div><div style="font-size:20px;font-weight:900">佈陣：把軍旗藏好</div></div>'
             '<div style="width:50px;height:50px;border-radius:50%%;background:conic-gradient(%s 0 72%%,#EFE2C4 0);display:flex;align-items:center;justify-content:center"><div style="width:39px;height:39px;border-radius:50%%;background:#fff;display:flex;align-items:center;justify-content:center">%s</div></div></div>') % (
        MUTED, GREEN, num('43', 17, GREEN_D))
    body += '<div style="position:absolute;left:0;right:0;bottom:0;height:232px;background:linear-gradient(rgba(255,246,227,0),#FFF6E3 22%)"></div>'
    body += ('<div style="position:absolute;left:12px;right:12px;top:650px;border-radius:18px;background:#fff;box-shadow:0 4px 0 #EFE2C4;display:flex;gap:10px;padding:8px 12px;align-items:center">'
             '<div style="width:42px;height:42px;border-radius:12px;background:#E7F1D2;overflow:hidden;flex:none">%s</div>'
             '<div style="font-size:12.5px;line-height:1.5;color:#3F3A30"><b>教官：</b>軍旗兩邊放地雷，敵人得先派工兵來挖。</div></div>') % head('軍長', 42)
    bb = lambda t: '<button style="height:42px;border:none;border-radius:13px;font-size:14px;font-weight:900;color:#2B2B2B;%s">%s</button>' % (gloss('#FFFFFF', '#F3E8CF', '#D9C69C'), t)
    body += '<div style="position:absolute;left:12px;right:12px;top:718px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">%s%s%s</div>' % (bb('隨機排'), bb('推薦陣型'), bb('我的陣型'))
    body += '<div style="position:absolute;left:12px;right:12px;top:776px;display:flex"><button style="flex:1;height:52px;border:none;border-radius:16px;color:#fff;font-size:19px;font-weight:900;%s">佈好了，開戰！</button></div>' % gloss('#5BC062', '#2E7D32', '#1F5E24')
    return page('佈陣', body, css='@keyframes sg{0%,100%{opacity:.7}50%{opacity:1}}.selglow{animation:sg 1.2s infinite}')


def fist(color=SKIN, sleeve='#6E8F3E', rot=0):
    return ('<svg width="54" height="40" viewBox="0 0 54 40" style="display:block;transform:rotate(%ddeg)" aria-hidden="true">'
            '<rect x="0" y="12" width="26" height="16" rx="5" fill="%s" stroke="#3A2618" stroke-width="2.5"/>'
            '<circle cx="36" cy="20" r="15" fill="#FFD9B5" stroke="#3A2618" stroke-width="2.5"/>'
            '<path d="M38 10 Q46 12 46 20 M40 18 Q46 20 44 26" fill="none" stroke="#3A2618" stroke-width="2" stroke-linecap="round"/></svg>') % (rot, sleeve)


def boot(rot=0):
    return ('<svg width="52" height="44" viewBox="0 0 52 44" style="display:block;transform:rotate(%ddeg)" aria-hidden="true">'
            '<rect x="2" y="0" width="16" height="26" rx="5" fill="#5E7F34" stroke="#3A2618" stroke-width="2.5"/>'
            '<path d="M2 22 H24 Q44 22 48 32 Q50 40 40 40 H2 Z" fill="#4A3423" stroke="#2A1A10" stroke-width="2.5"/></svg>') % rot


def b_clash4():
    W = 172
    body = '<div class="cam" style="position:absolute;inset:0">'
    body += '<div style="position:absolute;inset:0;background:linear-gradient(118deg,#C91F2B 0 49.6%,#fff 49.6% 50.4%,#1C47B8 50.4% 100%)"></div>'
    body += ('<div class="spd" style="position:absolute;left:-250px;top:-80px;width:890px;height:890px;'
             'background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.2) 0 2deg,transparent 2deg 9deg);'
             '-webkit-mask:radial-gradient(circle,transparent 0 110px,#000 300px);mask:radial-gradient(circle,transparent 0 110px,#000 300px)"></div>')
    # 地面
    body += ('<div style="position:absolute;left:-40px;right:-40px;top:470px;bottom:0;background:linear-gradient(#D9B57A,#B98E52);border-radius:50% 50% 0 0 / 40px 40px 0 0;'
             'box-shadow:inset 0 6px 0 rgba(255,255,255,.35)"></div>'
             '<div style="position:absolute;left:20px;right:20px;top:486px;height:110px;border-radius:50%;background:radial-gradient(rgba(255,240,200,.75),transparent 70%)"></div>')
    for x, y in [(30, 600), (320, 620), (90, 700), (280, 730), (170, 780)]:
        body += '<div style="position:absolute;left:%dpx;top:%dpx;width:26px;height:9px;border-radius:50%%;background:#A57B44"></div>' % (x, y)
    body += '<div class="ttl" style="position:absolute;left:0;right:0;top:64px;text-align:center">%s</div>' % logo3d('遭遇戰！', 34, '#FFFFFF', '#FFE08A', '#5A1010')
    # 左：師長（跑步→備戰→勝利）
    GY = 236
    body += ('<div class="Lg" style="position:absolute;left:6px;top:%dpx;width:%dpx;height:%dpx">'
             '<div class="Lrun" style="position:absolute;inset:0">%s</div>'
             '<div class="Lst" style="position:absolute;inset:0;opacity:0">%s</div></div>') % (
        GY, W, W * 1.7, fullsvg('師長', W, RED, 'run', cls='r'), fullsvg('師長', W, RED, 'fight', mood='grin', cls='f'))
    body += ('<div class="Lwin" style="position:absolute;left:60px;top:%dpx;width:%dpx;height:%dpx;opacity:0">'
             '<div class="aura" style="position:absolute;left:-40px;right:-40px;top:-30px;bottom:10px;border-radius:50%%;background:radial-gradient(rgba(255,214,80,.85),transparent 65%%)"></div>'
             '<div style="position:relative">%s</div></div>') % (GY - 6, W + 10, (W + 10) * 1.7, fullsvg('師長', W + 10, RED, 'win', mood='grin'))
    # 右：敵人（黑影→揭曉→倒地）
    body += ('<div class="Rg" style="position:absolute;left:212px;top:%dpx;width:%dpx;height:%dpx">'
             '<div class="Rrun" style="position:absolute;inset:0">%s</div>'
             '<div class="Rsh" style="position:absolute;inset:0;opacity:0">%s<div style="position:absolute;left:0;right:0;top:10px;text-align:center">%s</div></div>'
             '<div class="Rst" style="position:absolute;inset:0;opacity:0">%s</div></div>') % (
        GY, W, W * 1.7, fullsvg('團長', W, BLUE, 'run', cls='r', flip=True, silhouette=True),
        fullsvg('團長', W, BLUE, 'fight', cls='f', flip=True, silhouette=True), vs3d(70, '?').replace('#FFD54A', '#9CC0FF').replace('#B86E00', '#1F4FA8').replace('#7A4500', '#0E2A66').replace('#5A2E00', '#0E2A66'),
        fullsvg('團長', W, BLUE, 'fight', mood='o', cls='f', flip=True))
    body += ('<div class="Rko" style="position:absolute;left:150px;top:%dpx;width:%dpx;height:%dpx;opacity:0">'
             '<div style="transform:rotate(84deg);transform-origin:50%% 80%%">%s</div>'
             '<div class="dz" style="position:absolute;left:%dpx;top:%dpx;width:90px;height:40px">'
             '<div class="dzr" style="position:absolute;inset:0">%s%s%s</div></div></div>') % (
        GY + 150, W, W * 1.7, fullsvg('團長', W, BLUE, 'stand', face='ko', mood='o', flip=True), 110, 110,
        '<span style="position:absolute;left:0;top:10px">' + star_inline(20) + '</span>',
        '<span style="position:absolute;left:36px;top:0">' + star_inline(16) + '</span>',
        '<span style="position:absolute;left:66px;top:14px">' + star_inline(20) + '</span>')
    # VS 與戰力比較
    body += '<div class="vs" style="position:absolute;left:0;right:0;top:110px;text-align:center;opacity:0">%s</div>' % vs3d(100)
    body += ('<div class="who" style="position:absolute;left:206px;top:214px;width:170px;text-align:center;opacity:0">'
             '<span style="display:inline-block;background:#fff;color:%s;font-size:17px;font-weight:900;padding:6px 14px;border-radius:12px;box-shadow:0 4px 0 %s">敵人是…團長！</span></div>') % (BLUE_D, BLUE_D)
    bar = lambda name, n, c: ('<div style="display:flex;align-items:center;gap:8px"><span style="width:38px;font-size:14px;font-weight:900;color:%s">%s</span>'
                              '<span style="display:flex;gap:2px">%s</span></div>') % (c, name, ''.join(star_inline(17) if i < n else '<svg width="17" height="17" viewBox="0 0 100 100" style="vertical-align:-2px">%s</svg>' % star(50, 52, 46, 'rgba(255,255,255,.25)', 'rgba(255,255,255,.25)') for i in range(9)))
    body += ('<div class="cmp" style="position:absolute;left:36px;right:36px;top:118px;opacity:0;border-radius:18px;background:rgba(10,14,30,.72);padding:12px 16px;display:flex;flex-direction:column;gap:6px">'
             '<div style="font-size:12px;color:#FFE08A;font-weight:900;letter-spacing:2px">軍階大小</div>%s%s</div>') % (bar('師長', 7, '#FF9C9F'), bar('團長', 5, '#9CC0FF'))
    # 打架雲
    cl = ''.join('<circle cx="%d" cy="%d" r="%d" fill="%s"/>' % (x, y, r, c) for x, y, r, c in [
        (130, 140, 70, '#E9E2D2'), (70, 120, 52, '#F4EEE2'), (190, 110, 58, '#F4EEE2'), (110, 70, 50, '#FFFFFF'), (175, 60, 44, '#FFFFFF'),
        (60, 175, 44, '#DDD4C0'), (200, 175, 48, '#DDD4C0'), (130, 190, 46, '#D3C8B0')])
    body += ('<div class="cloud" style="position:absolute;left:45px;top:270px;width:300px;height:280px;opacity:0">'
             '<svg class="cw" width="300" height="277" viewBox="0 0 260 240" aria-hidden="true" style="overflow:visible">%s'
             '<path d="M60 90 l14 -8 l-4 14 M200 150 l12 8 l-14 2 M90 190 l-10 12 l14 -2" stroke="#8C7A5A" stroke-width="3" fill="none" stroke-linecap="round"/></svg>') % cl
    pops = [(-36, 40, fist(rot=200), 'p1'), (210, 30, boot(rot=-20), 'p2'), (220, 150, fist(sleeve='#6E8F3E', rot=-10), 'p3'), (-30, 160, boot(rot=160), 'p4'),
            (100, -30, fist(rot=-80), 'p5'), (120, 200, boot(rot=90), 'p6')]
    for x, y, html, c in pops:
        body += '<div class="%s pp" style="position:absolute;left:%dpx;top:%dpx;opacity:0">%s</div>' % (c, x, y, html)
    body += '<div class="sx" style="position:absolute;left:40px;top:100px;width:40px;opacity:0">%s</div>' % star_inline(34)
    body += '<div class="sx2" style="position:absolute;left:190px;top:80px;width:40px;opacity:0">%s</div>' % star_inline(28)
    body += '</div>'
    for i, (t, x, y, r) in enumerate([('砰！', 30, 230, -14), ('啪！', 270, 250, 12), ('咚！', 24, 500, 8), ('碰！', 262, 520, -10)]):
        body += '<div class="w%d" style="position:absolute;left:%dpx;top:%dpx;opacity:0;transform:rotate(%ddeg)">%s</div>' % (i, x, y, r, logo3d(t, 42, '#FFFFFF', '#FFE08A', '#B3262C'))
    body += ('<div class="ban" style="position:absolute;left:18px;right:18px;top:690px;opacity:0;border-radius:22px;padding:14px 16px;display:flex;align-items:center;gap:12px;%s">'
             '<div style="width:56px;height:56px;border-radius:16px;background:#FFE0A3;overflow:hidden;flex:none;border:3px solid #fff">%s</div>'
             '<div style="flex:1"><div style="font-size:21px;font-weight:900;color:#2B2B2B"><span style="color:#E5484D">師長</span> 打贏 <span style="color:%s">團長</span>！</div>'
             '<div style="font-size:13px;color:%s;margin-top:2px;font-weight:700">軍階比較大就贏・經驗 +15</div></div></div>') % (
        gloss('#FFFFFF', '#FFF1D2', '#C98A00'), head('師長', 56, mood='grin'), BLUE_D, MUTED)
    body += '<div class="flash" style="position:absolute;inset:0;background:#fff;opacity:0"></div>'
    body += '</div>'
    body += '<div style="position:absolute;left:0;right:0;bottom:18px;text-align:center;color:rgba(90,60,20,.8);font-size:12.5px;font-weight:700">（實際約 4 秒・點一下可略過）</div>'
    T = '7s'
    names = 'cam Lg Lrun Lst Lwin Rg Rrun Rsh Rst Rko vs who cmp cloud cw p1 p2 p3 p4 p5 p6 sx sx2 w0 w1 w2 w3 ban flash ttl aura dzr spd'.split()
    css = ','.join('.' + n for n in names) + '{animation-duration:@T@;animation-iteration-count:infinite;animation-name:@N@}'
    css = ''.join('.%s{animation:%s @T@ infinite}' % (n, n) for n in names)
    css = css.replace('.dzr{animation:dzr @T@ infinite}', '.dzr{animation:dzr .9s linear infinite}').replace('.spd{animation:spd @T@ infinite}', '.spd{animation:spd 7s linear infinite}')
    css = css.replace('.aura{animation:aura @T@ infinite}', '.aura{animation:aura 1.2s ease-in-out infinite}').replace('.cw{animation:cw @T@ infinite}', '.cw{animation:cw .35s linear infinite}')
    # 跑步的手腳
    css += ('.rlegL,.rarmR{animation:sw1 .3s ease-in-out infinite alternate}.rlegR,.rarmL{animation:sw2 .3s ease-in-out infinite alternate}'
            '@keyframes sw1{0%{transform:rotate(38deg)}100%{transform:rotate(-38deg)}}@keyframes sw2{0%{transform:rotate(-38deg)}100%{transform:rotate(38deg)}}'
            '.farmR{animation:jab .5s ease-in-out infinite alternate}@keyframes jab{0%{transform:rotate(60deg)}100%{transform:rotate(85deg)}}')
    K = {
        'cam': '0%,36%{transform:none}38%{transform:translate(5px,-4px)}40%{transform:translate(-6px,5px)}42%{transform:translate(4px,3px)}44%{transform:translate(-5px,-3px)}46%{transform:translate(6px,4px)}48%{transform:translate(-4px,-5px)}50%{transform:translate(5px,3px)}52%{transform:translate(-6px,4px)}54%{transform:translate(4px,-4px)}56%{transform:translate(-3px,3px)}58%,100%{transform:none}',
        'Lg': '0%{transform:translateX(-260px)}12%{transform:translateX(0)}28%{transform:translateX(0)}31%{transform:translateX(-24px)}36%{transform:translateX(90px)}37%,100%{transform:translateX(90px);opacity:0}0%,36%{opacity:1}',
        'Lrun': '0%,12%{opacity:1}12.1%,100%{opacity:0}',
        'Lst': '0%,12%{opacity:0}12.1%,36%{opacity:1}36.1%,100%{opacity:0}',
        'Lwin': '0%,63%{opacity:0;transform:translateY(20px) scale(.9)}66%{opacity:1;transform:translateY(-30px) scale(1.05)}70%{transform:translateY(0) scale(1)}76%{transform:translateY(-18px)}80%,96%{opacity:1;transform:translateY(0)}100%{opacity:0}',
        'Rg': '0%{transform:translateX(260px)}12%{transform:translateX(0)}28%{transform:translateX(0)}31%{transform:translateX(24px)}36%{transform:translateX(-90px)}37%,100%{transform:translateX(-90px);opacity:0}0%,36%{opacity:1}',
        'Rrun': '0%,12%{opacity:1}12.1%,100%{opacity:0}',
        'Rsh': '0%,12%{opacity:0}12.1%,18%{opacity:1}20%,100%{opacity:0}',
        'Rst': '0%,18%{opacity:0;filter:brightness(3)}20%{opacity:1;filter:brightness(2.2)}24%,36%{opacity:1;filter:brightness(1)}36.1%,100%{opacity:0}',
        'Rko': '0%,63%{opacity:0;transform:translate(30px,-60px) rotate(-30deg)}68%{opacity:1;transform:translate(0,0) rotate(0)}71%{transform:translate(0,-10px)}74%,96%{opacity:1;transform:none}100%{opacity:0}',
        'vs': '0%,11%{opacity:0;transform:scale(3)}14%{opacity:1;transform:scale(.9)}16%{transform:scale(1.05)}18%{opacity:1;transform:scale(1)}21%,100%{opacity:0;transform:scale(.5)}',
        'who': '0%,20%{opacity:0;transform:translateY(12px)}23%,30%{opacity:1;transform:none}33%,100%{opacity:0}',
        'cmp': '0%,20%{opacity:0;transform:scale(.8)}23%,31%{opacity:1;transform:none}34%,100%{opacity:0}',
        'cloud': '0%,35%{opacity:0;transform:scale(.2)}38%{opacity:1;transform:scale(1.15)}40%{transform:scale(1)}60%{opacity:1;transform:scale(1.05)}64%{opacity:0;transform:scale(1.6)}100%{opacity:0}',
        'cw': '0%{transform:rotate(0) translate(0,0)}25%{transform:rotate(3deg) translate(3px,-2px)}50%{transform:rotate(-2deg) translate(-3px,2px)}75%{transform:rotate(2deg) translate(2px,3px)}100%{transform:rotate(0)}',
        'flash': '0%,12%{opacity:0}13%{opacity:.9}17%{opacity:0}36%{opacity:0}37%{opacity:.7}40%{opacity:0}62%{opacity:0}63%{opacity:.6}66%,100%{opacity:0}',
        'ban': '0%,72%{opacity:0;transform:translateY(60px)}77%,96%{opacity:1;transform:none}100%{opacity:0}',
        'ttl': '0%,10%{opacity:1;transform:scale(1)}13%,100%{opacity:0;transform:scale(1.4)}',
        'aura': '0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}',
        'dzr': '0%{transform:rotate(0)}100%{transform:rotate(360deg)}',
        'spd': '0%{transform:rotate(0)}100%{transform:rotate(30deg)}',
    }
    for i, (a, b) in enumerate([(40, 45), (44, 49), (48, 53), (52, 57), (42, 47), (50, 56)]):
        K['p%d' % (i + 1)] = '0%%,%d%%{opacity:0;transform:scale(.2)}%d%%{opacity:1;transform:scale(1.25)}%d%%{opacity:1;transform:scale(1)}%d%%,100%%{opacity:0;transform:scale(.6)}' % (a, a + 1, b - 1, b)
    K['sx'] = '0%,41%{opacity:0;transform:rotate(0) scale(.4)}44%{opacity:1;transform:rotate(90deg) scale(1.2)}50%,100%{opacity:0;transform:rotate(200deg) scale(.6)}'
    K['sx2'] = '0%,51%{opacity:0;transform:rotate(0) scale(.4)}54%{opacity:1;transform:rotate(-90deg) scale(1.2)}60%,100%{opacity:0;transform:rotate(-200deg) scale(.6)}'
    for i, a in enumerate([39, 45, 51, 56]):
        K['w%d' % i] = '0%%,%d%%{opacity:0;scale:.3}%d%%{opacity:1;scale:1.3}%d%%{opacity:1;scale:1}%d%%,100%%{opacity:0;scale:1}' % (a, a + 1, a + 4, a + 6)
    css += ''.join('@keyframes %s{%s}' % (k, v) for k, v in K.items())
    css = css.replace('@T@', T)
    return page('打架動畫', body, css=css)


CAM_P = Cam(near_y=900, near_col=74, near_row=86, zfar=1.34)
HC = 1040


def field_bg2(H, horizon):
    s = ('<div style="position:absolute;left:0;right:0;top:0;height:%dpx;background:linear-gradient(#6EC3F0,#BFE8FB)"></div>'
         '<svg width="390" height="%d" style="position:absolute;left:0;top:0" aria-hidden="true">'
         '<ellipse cx="70" cy="%d" rx="46" ry="14" fill="#fff" opacity=".85"/><ellipse cx="300" cy="%d" rx="40" ry="11" fill="#fff" opacity=".8"/>'
         '<path d="M0 %d L50 %d L95 %d L150 %d L210 %d L260 %d L320 %d L390 %d V%d H0 Z" fill="#8FB7D6"/>'
         '<path d="M0 %d L70 %d L130 %d L200 %d L270 %d L340 %d L390 %d V%d H0 Z" fill="#6E9F6A"/></svg>') % (
        horizon + 2, horizon + 2, horizon - 60, horizon - 40,
        horizon - 30, horizon - 60, horizon - 38, horizon - 70, horizon - 34, horizon - 52, horizon - 28, horizon - 46, horizon + 2,
        horizon - 8, horizon - 26, horizon - 12, horizon - 30, horizon - 10, horizon - 24, horizon - 12, horizon + 2)
    s += '<div style="position:absolute;left:0;right:0;top:%dpx;height:%dpx;background:linear-gradient(#78B85A,#5DA343 30%%,#4C8F37)"></div>' % (horizon, H - horizon)
    import random
    random.seed(9)
    dots = ''.join('<ellipse cx="%d" cy="%d" rx="%.1f" ry="%.1f" fill="#8BCB63" opacity=".55"/>' % (
        x, y, 3 + (y - horizon) / 120, 1 + (y - horizon) / 400) for x, y in [(random.randint(0, 390), random.randint(horizon + 4, H)) for _ in range(90)])
    s += '<svg width="390" height="%d" style="position:absolute;left:0;top:0" aria-hidden="true">%s</svg>' % (H, dots)
    return s


def minimap():
    # 平面小地圖（俯視）
    w, h = 62, 128
    cell_x = (w - 12) / 4
    cell_y = (h - 22) / 11.4
    s = '<div style="position:absolute;left:12px;top:92px;width:%dpx;height:%dpx;border-radius:12px;background:rgba(255,248,230,.92);box-shadow:0 4px 12px rgba(0,0,0,.2),inset 0 0 0 2px #fff;overflow:hidden">' % (w, h)
    s += '<div style="position:absolute;left:0;right:0;top:%dpx;height:%dpx;background:#7CC2E8"></div>' % (11 + 5.2 * cell_y, cell_y * 1.0)
    for side, pcs in (('E', ENEMY), ('M', MINE)):
        for (c, r) in pcs:
            t = tpos(side, r)
            col = BLUE if side == 'E' else RED
            s += '<div style="position:absolute;left:%.1fpx;top:%.1fpx;width:7px;height:5px;border-radius:2px;background:%s"></div>' % (6 + c * cell_x - 3.5, 11 + t * cell_y - 2.5, col)
    s += ('<div style="position:absolute;left:2px;right:2px;top:{{ mmTop }}px;height:{{ mmH }}px;border:2px solid #FFB300;border-radius:6px;'
          'background:rgba(255,194,26,.15);box-shadow:0 0 0 1px #fff"></div></div>')
    return s


def b_battle_pan():
    cam = CAM_P
    content = field_bg2(HC, 118)
    fx, fy, fs = cam.p(0, -1.7)
    content += fortress(fx, fy, fs * 1.45)
    for x, t, k in [(-3.3, 0.5, 1), (3.4, 1.5, 0), (-3.5, 3.5, 0), (3.3, 4.6, 1), (-3.4, 8.2, 1), (3.5, 9.6, 0), (-3.0, -1.2, 0), (3.0, -1.4, 1),
                    (-3.5, 6.2, 0), (3.4, 7.0, 1), (-3.2, 11.2, 0), (3.3, 12.0, 1)]:
        x0, y0, s0 = cam.p(x, t)
        content += tree(x0, y0, s0 * 1.3, k)
    content += scene(cam, MINE, ENEMY, sel=('M', 0, 1), dots=[('M', 0, 0)], attack=('E', 0, 0), marks={('E', 2, 3): '猜：炸彈？', ('E', 4, 0): '大官？'}, H=HC)
    body = ('<div onPointerDown="{{ down }}" onPointerMove="{{ move }}" onPointerUp="{{ up }}" onPointerCancel="{{ up }}" onWheel="{{ wheel }}" '
            'style="position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:grab;background:#4C8F37">'
            '<div style="position:absolute;left:0;top:0;width:390px;height:%dpx;transform-origin:0 0;transform:translate({{ tx }}px,{{ ty }}px) scale({{ sc }})">%s</div></div>') % (HC, content)
    body += hud_top('營長', '阿杰', '營長', 11, '剩 19 子<br>對手思考中', 40, '#CFE0FB', None)
    body += minimap()
    zb = lambda t, fn, lab: ('<button aria-label="%s" onClick="{{ %s }}" style="width:46px;height:46px;border:none;border-radius:14px;font-size:%s;font-weight:900;color:#2B2B2B;%s">%s</button>') % (
        lab, fn, '22px' if len(t) == 1 else '12.5px', gloss('#FFFFFF', '#F3E8CF', '#C9B488'), t)
    body += ('<div style="position:absolute;right:12px;top:92px;display:flex;flex-direction:column;gap:10px">%s%s%s%s</div>') % (
        zb('＋', 'zin', '放大'), zb('－', 'zout', '縮小'), zb('全部', 'fit', '看整張棋盤'), zb('我方', 'home', '回到我方'))
    body += ('<div style="position:absolute;left:0;right:0;top:236px;display:flex;justify-content:center;pointer-events:none">'
             '<span class="hint" style="background:rgba(20,24,40,.72);color:#fff;font-size:12.5px;font-weight:700;padding:6px 12px;border-radius:999px">手指拖曳看敵方・兩指縮放</span></div>')
    body += hud_bottom()
    script = r'''
class Component extends DCLogic {
constructor(p){ super(p); this.state = { tx: 0, ty: -262, sc: 1 }; this.pts = {}; this.last = null; this.pinch = null; }
clamp(tx, ty, sc){
  sc = Math.max(0.62, Math.min(1.8, sc));
  const W = 390 * sc, H = %HC% * sc;
  if (W <= 390) tx = (390 - W) / 2; else tx = Math.max(390 - W, Math.min(0, tx));
  const top = 90, bot = 694;
  if (H <= bot - top) ty = top + (bot - top - H) / 2; else ty = Math.max(bot - H, Math.min(top, ty));
  return { tx, ty, sc };
}
zoomAt(f, cx, cy){
  const s = this.state; const ns = Math.max(0.62, Math.min(1.8, s.sc * f)); const k = ns / s.sc;
  this.setState(this.clamp(cx - (cx - s.tx) * k, cy - (cy - s.ty) * k, ns));
}
renderVals(){
  const s = this.state;
  const top = Math.max(0, -s.ty / s.sc), bot = Math.min(%HC%, (844 - s.ty) / s.sc);
  const m = 128 / %HC%;
  return {
    tx: s.tx.toFixed(1), ty: s.ty.toFixed(1), sc: s.sc.toFixed(3),
    mmTop: (top * m).toFixed(1), mmH: Math.max(8, (bot - top) * m).toFixed(1),
    down: (e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} this.pts[e.pointerId] = [e.clientX, e.clientY]; const ids = Object.keys(this.pts);
      if (ids.length === 2) { const a = this.pts[ids[0]], b = this.pts[ids[1]]; this.pinch = { d: Math.hypot(a[0]-b[0], a[1]-b[1]), sc: this.state.sc }; } this.last = [e.clientX, e.clientY]; },
    move: (e) => { if (!this.pts[e.pointerId]) return; this.pts[e.pointerId] = [e.clientX, e.clientY]; const ids = Object.keys(this.pts);
      if (ids.length >= 2 && this.pinch) { const a = this.pts[ids[0]], b = this.pts[ids[1]]; const d = Math.hypot(a[0]-b[0], a[1]-b[1]);
        const r = e.currentTarget.getBoundingClientRect(); const k = 390 / r.width;
        this.zoomAt((this.pinch.sc * d / this.pinch.d) / this.state.sc, ((a[0]+b[0])/2 - r.left) * k, ((a[1]+b[1])/2 - r.top) * k); return; }
      const r = e.currentTarget.getBoundingClientRect(); const k = 390 / r.width;
      const dx = (e.clientX - this.last[0]) * k, dy = (e.clientY - this.last[1]) * k; this.last = [e.clientX, e.clientY];
      const s = this.state; this.setState(this.clamp(s.tx + dx, s.ty + dy, s.sc)); },
    up: (e) => { delete this.pts[e.pointerId]; this.pinch = null; },
    wheel: (e) => { const r = e.currentTarget.getBoundingClientRect(); const k = 390 / r.width; this.zoomAt(e.deltaY < 0 ? 1.1 : 0.9, (e.clientX - r.left) * k, (e.clientY - r.top) * k); },
    zin: () => this.zoomAt(1.25, 195, 420), zout: () => this.zoomAt(0.8, 195, 420),
    fit: () => this.setState(this.clamp(0, 0, 604 / %HC%)),
    home: () => this.setState(this.clamp(0, -262, 1))
  };
}
}
'''.replace('%HC%', str(HC))
    css = ('@keyframes mv{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.25);opacity:.7}}.mv{animation:mv 1s ease-in-out infinite}'
           '@keyframes atk{0%,100%{opacity:1}50%{opacity:.4}}.atk{animation:atk .8s infinite}'
           '@keyframes sg{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.15)}}.selglow{animation:sg 1.2s infinite}'
           '@keyframes tn{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}.turn{animation:tn 1s infinite}'
           '@keyframes hint{0%,70%{opacity:1}85%,100%{opacity:0}}.hint{animation:hint 6s infinite}')
    html = page('對戰中', body, css=css, keep=True)
    # 換成會動的程式，並保留 {{ }}
    a = html.index('<script type="text/x-dc"')
    b = html.index('</script>', a)
    head_tag = html[a:html.index('>', a) + 1]
    html = html[:a] + head_tag + script + html[b:]
    return html
