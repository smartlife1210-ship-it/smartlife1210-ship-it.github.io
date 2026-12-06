# 立體棋盤：用透視投影把 5×12 的棋盤畫成斜看的戰場
from chars import *

CAMPS = {(1, 1), (3, 1), (2, 2), (1, 3), (3, 3)}
HQ = {(1, 5), (3, 5)}


class Cam:
    def __init__(self, near_y=700, near_col=80, near_row=58, zfar=1.6, tmax=11.4, cx=195):
        self.k = (zfar - 1) / tmax
        self.B = near_row / self.k
        self.A = near_y - self.B
        self.S = near_col
        self.tmax = tmax
        self.cx = cx

    def z(self, t):
        return 1 + (self.tmax - t) * self.k

    def p(self, x, t):
        z = self.z(t)
        return (self.cx + x * self.S / z, self.A + self.B / z, 1 / z)


def tpos(side, r, gap=1.4):
    return (5 - r) if side == 'E' else (5 + gap + r)


TIER = {'司令': 'g', '軍長': 'g', '師長': 'g', '旅長': 's', '團長': 's', '營長': 's', '連長': 'b', '排長': 'b', '工兵': 'b', '炸彈': 'x', '地雷': 'x', '軍旗': 'x'}
TIER_BG = {'g': ('#FFF6D2', '#FFD15C'), 's': ('#F2F7FF', '#BFD3F2'), 'b': ('#F1FBE8', '#BFE3A3'), 'x': ('#F8F0FF', '#D7C2F4')}


def block(kind, team, s, hidden=False, sel=False, lift=0, ko=False, mood='smile'):
    """站著的立體棋子（第三版：漂亮的卡面）。回傳 (html, 寬, 高)"""
    w, h, t = 60 * s, 56 * s, 9 * s
    d = tdark(team)
    light = '#FF9A9D' if team == RED else '#8DB4F7'
    if hidden:
        face = ('<div style="position:absolute;left:0;right:0;bottom:0;height:%.1fpx;border-radius:%.1fpx;background:linear-gradient(160deg,%s,%s 55%%,%s);'
                'box-shadow:inset 0 %.1fpx 0 rgba(255,255,255,.45),inset 0 -%.1fpx 0 rgba(0,0,0,.25);overflow:hidden">'
                '<div style="position:absolute;left:0;right:0;top:0;height:45%%;background:linear-gradient(rgba(255,255,255,.28),rgba(255,255,255,0))"></div>'
                '<div style="position:absolute;left:50%%;top:50%%;width:%.1fpx;height:%.1fpx;margin:-%.1fpx 0 0 -%.1fpx;border-radius:50%%;background:%s;'
                'box-shadow:inset 0 %.1fpx %.1fpx rgba(0,0,0,.35),0 %.1fpx 0 rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center">'
                '<svg width="%.1f" height="%.1f" viewBox="0 0 100 100">%s</svg></div></div>') % (
            h, 11 * s, light, team, d, 2 * s, 5 * s, 30 * s, 30 * s, 15 * s, 15 * s, d, 2 * s, 3 * s, 1 * s, 20 * s, 20 * s,
            star(50, 54, 46, '#FFE27A', '#C98A00'))
    else:
        c1, c2 = TIER_BG[TIER[kind]]
        lab = '總司令' if kind == '司令' else kind
        face = ('<div style="position:absolute;left:0;right:0;bottom:0;height:%.1fpx;border-radius:%.1fpx;background:linear-gradient(%s,%s);'
                'box-shadow:inset 0 %.1fpx 0 rgba(255,255,255,.5),inset 0 -%.1fpx 0 %s;padding:%.1fpx;box-sizing:border-box">'
                '<div style="position:relative;width:100%%;height:100%%;border-radius:%.1fpx;background:radial-gradient(circle at 50%% 30%%,%s,%s);overflow:hidden">'
                '<div style="position:absolute;left:50%%;top:%.1fpx;transform:translateX(-50%%)">%s</div>'
                '<div style="position:absolute;left:0;right:0;bottom:0;height:%.1fpx;background:linear-gradient(%s,%s);display:flex;align-items:center;justify-content:center;'
                'font-size:%.1fpx;font-weight:900;color:#fff;letter-spacing:%.1fpx;text-shadow:0 1px 0 rgba(0,0,0,.3)">%s</div>'
                '<div style="position:absolute;left:0;right:0;top:0;height:40%%;background:linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,0))"></div></div></div>') % (
            h, 11 * s, light, team, 2 * s, 4 * s, d, 3 * s, 8 * s, c1, c2, -3 * s,
            svg(kind, 46 * s, team, 'ko' if ko else 'normal', mood), 15 * s, team, d,
            (10.5 if len(lab) > 2 else 12) * s, .5 * s, lab)
    top = ('<div style="position:absolute;left:%.1fpx;right:%.1fpx;bottom:%.1fpx;height:%.1fpx;border-radius:%.1fpx %.1fpx 0 0;background:linear-gradient(#FFFFFF 0,%s 40%%,%s)"></div>') % (
        2 * s, 2 * s, h - 5 * s, t + 5 * s, 10 * s, 10 * s, light, team)
    glow = ''
    if sel:
        glow = ('<div class="selglow" style="position:absolute;left:%.1fpx;right:%.1fpx;bottom:%.1fpx;height:%.1fpx;border-radius:50%%;'
                'background:radial-gradient(rgba(255,214,80,.95),rgba(255,180,0,.0) 70%%)"></div>') % (-18 * s, -18 * s, -14 * s - lift, 30 * s)
    shadow = ('<div style="position:absolute;left:%.1fpx;right:%.1fpx;bottom:%.1fpx;height:%.1fpx;border-radius:50%%;background:rgba(40,30,10,%.2f);filter:blur(%.1fpx)"></div>') % (
        -4 * s + lift * .2, -4 * s + lift * .2, -6 * s - lift, 12 * s, .38 - lift * .006, 2.5 * s + lift * .1)
    W, H = w, h + t
    html = ('<div style="position:relative;width:%.1fpx;height:%.1fpx">%s%s<div style="position:absolute;inset:0;transform:translateY(-%.1fpx)">%s%s</div></div>') % (
        W, H, glow, shadow, lift, top, face)
    return html, W, H


def scene(cam, mine, enemy, sides=('E', 'M'), sel=None, dots=(), attack=None, marks=None, gap=1.4, near_pad=0.9, far_pad=0.8,
          trees=True, emote=None, H=844):
    marks = marks or {}
    out = []
    P = lambda side, c, r: cam.p(c - 2, tpos(side, r, gap) if sides == ('E', 'M') else r)
    t0 = (0 if sides == ('E', 'M') else 0) - far_pad
    t1 = (tpos('M', 5, gap) if sides == ('E', 'M') else 5) + near_pad
    # 平台（厚板）
    def quad(xl, xr, ta, tb):
        a = cam.p(xl, ta); b = cam.p(xr, ta); c = cam.p(xr, tb); d = cam.p(xl, tb)
        return '%.1f,%.1f %.1f,%.1f %.1f,%.1f %.1f,%.1f' % (a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1])
    xl, xr = -2.75, 2.75
    nl = cam.p(xl, t1); nr = cam.p(xr, t1)
    th = 22
    svgp = ['<svg width="390" height="@H@" style="position:absolute;left:0;top:0" aria-hidden="true"><defs>'
            '<linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B282"/><stop offset="1" stop-color="#E6D5A8"/></linearGradient>'
            '<linearGradient id="pfs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C7A45"/><stop offset="1" stop-color="#6E5230"/></linearGradient>'
            '<linearGradient id="rv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A7298"/><stop offset=".5" stop-color="#6FA4C4"/><stop offset="1" stop-color="#3A7298"/></linearGradient>'
            '<radialGradient id="vg" cx=".5" cy=".55" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>'
            '</defs>']
    # 平台陰影
    svgp.append('<polygon points="%s" fill="rgba(0,0,0,.25)" transform="translate(0,14)" style="filter:blur(6px)"/>' % quad(xl, xr, t0, t1))
    svgp.append('<polygon points="%s" fill="url(#pf)" stroke="#B8955A" stroke-width="2"/>' % quad(xl, xr, t0, t1))
    svgp.append('<polygon points="%.1f,%.1f %.1f,%.1f %.1f,%.1f %.1f,%.1f" fill="url(#pfs)"/>' % (nl[0], nl[1], nr[0], nr[1], nr[0], nr[1] + th, nl[0], nl[1] + th))
    # 草地色塊（兩邊陣地）
    if sides == ('E', 'M'):
        svgp.append('<polygon points="%s" fill="#B5A574" opacity=".35"/>' % quad(xl + .12, xr - .12, t0 + .1, 5.35))
        svgp.append('<polygon points="%s" fill="#B5A574" opacity=".35"/>' % quad(xl + .12, xr - .12, 5 + gap - .35, t1 - .1))
        # 河
        svgp.append('<polygon points="%s" fill="url(#rv)"/>' % quad(xl, xr, 5.45, 5 + gap - .45))
        for i in range(7):
            tt = 5.55 + (gap - 1.1) * (i % 3) / 3
            a = cam.p(-2.4 + i * .8, tt); b = cam.p(-2.1 + i * .8, tt)
            svgp.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>' % (a[0], a[1], b[0], b[1]))
    else:
        svgp.append('<polygon points="%s" fill="#B5A574" opacity=".35"/>' % quad(xl + .12, xr - .12, t0 + .1, t1 - .1))

    def seg(a, b, kind):
        (x1, y1, s1), (x2, y2, s2) = P(*a), P(*b)
        sw = (s1 + s2) / 2
        if kind == 'rail':
            svgp.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#5C4A3A" stroke-width="%.1f" stroke-linecap="round"/>' % (x1, y1, x2, y2, 10 * sw))
            svgp.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#A88A6A" stroke-width="%.1f" stroke-dasharray="%.1f %.1f"/>' % (x1, y1, x2, y2, 10 * sw, 2.5 * sw, 5 * sw))
            svgp.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#D8DEE6" stroke-width="%.1f" stroke-linecap="round"/>' % (x1, y1, x2, y2, 2.4 * sw))
        else:
            svgp.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#C9A468" stroke-width="%.1f" stroke-linecap="round" stroke-dasharray="%.1f %.1f"/>' % (x1, y1, x2, y2, 3 * sw, 1 * sw, 6 * sw))

    for sd in sides:
        for c in range(5):
            for r in range(6):
                if c < 4:
                    seg((sd, c, r), (sd, c + 1, r), 'rail' if r in (0, 4) else 'road')
                if r < 5:
                    seg((sd, c, r), (sd, c, r + 1), 'rail' if (c in (0, 4) and r < 4) else 'road')
        for (c, r) in CAMPS:
            for dc in (-1, 1):
                for dr in (-1, 1):
                    seg((sd, c, r), (sd, c + dc, r + dr), 'road')
    if sides == ('E', 'M'):
        for c in (0, 2, 4):
            seg(('E', c, 0), ('M', c, 0), 'rail')
            # 橋
            a = cam.p(c - 2 - .22, 5.45); b = cam.p(c - 2 + .22, 5.45); cc = cam.p(c - 2 + .22, 5 + gap - .45); dd = cam.p(c - 2 - .22, 5 + gap - .45)
            svgp.append('<polygon points="%.1f,%.1f %.1f,%.1f %.1f,%.1f %.1f,%.1f" fill="#B07A44" stroke="#7A5128" stroke-width="1.5"/>' % (a[0], a[1], b[0], b[1], cc[0], cc[1], dd[0], dd[1]))
            for i in range(1, 4):
                tt = 5.45 + (gap - .9) * i / 4
                p1 = cam.p(c - 2 - .22, tt); p2 = cam.p(c - 2 + .22, tt)
                svgp.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#7A5128" stroke-width="1.2"/>' % (p1[0], p1[1], p2[0], p2[1]))
    # 節點
    for sd in sides:
        for c in range(5):
            for r in range(6):
                x, y, s = P(sd, c, r)
                ry = .62 * s
                if (c, r) in CAMPS:
                    svgp.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#F6E7C3" stroke="#8C6A3A" stroke-width="%.1f"/>' % (x, y, 30 * s, 30 * s * ry, 2.5 * s))
                    svgp.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="#C9A468" stroke-width="%.1f" stroke-dasharray="%.1f %.1f"/>' % (x, y, 22 * s, 22 * s * ry, 1.6 * s, 3 * s, 3 * s))
                elif (c, r) in HQ:
                    svgp.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#F7C9B8" stroke="#C0563F" stroke-width="%.1f"/>' % (x, y, 40 * s, 30 * s * ry, 2.5 * s))
                else:
                    svgp.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#E8DDC0" stroke="#8C7A48" stroke-width="%.1f"/>' % (x, y, 22 * s, 20 * s * ry, 2 * s))
    svgp.append('</svg>')
    out.append(''.join(svgp).replace('@H@', str(H)))
    # 行營帳篷、大本營（沒棋子時）
    items = []
    for sd in sides:
        for c in range(5):
            for r in range(6):
                x, y, s = P(sd, c, r)
                occ = (enemy if sd == 'E' else mine).get((c, r))
                if occ:
                    team = BLUE if sd == 'E' else RED
                    isel = sel == (sd, c, r)
                    lift = 12 * s if isel else 0
                    html, W, H = block(occ, team, s, hidden=(sd == 'E'), sel=isel, lift=lift)
                    items.append((y, '<div style="position:absolute;left:%.1fpx;top:%.1fpx">%s</div>' % (x - W / 2, y - H + 6 * s, html)))
                elif (c, r) in CAMPS:
                    tw = 30 * s
                    items.append((y, ('<svg width="%.1f" height="%.1f" viewBox="0 0 30 24" style="position:absolute;left:%.1fpx;top:%.1fpx" aria-hidden="true">'
                                      '<path d="M1 23 L13 3 L15 3 L29 23 Z" fill="#7FA650"/><path d="M15 3 L29 23 L20 23 Z" fill="#5E8A3A"/><path d="M15 12 L11 23 H19 Z" fill="#3F5F24"/>'
                                      '<path d="M14 3 V-3 L19 -1 L14 1" fill="#E5484D"/></svg>') % (tw, tw * .8, x - tw / 2, y - tw * .8 + 3 * s)))
                elif (c, r) in HQ:
                    items.append((y, '<div style="position:absolute;left:%.1fpx;top:%.1fpx;font-size:%.1fpx;font-weight:900;color:#A63B26">大本營</div>' % (x - 18 * s, y - 8 * s, 12 * s)))
    for (sd, c, r) in dots:
        x, y, s = P(sd, c, r)
        items.append((y + .1, ('<div class="mv" style="position:absolute;left:%.1fpx;top:%.1fpx;width:%.1fpx;height:%.1fpx;border-radius:50%%;'
                               'background:radial-gradient(rgba(255,226,110,1),rgba(255,180,0,.5) 55%%,rgba(255,180,0,0) 72%%)"></div>') % (x - 26 * s, y - 16 * s, 52 * s, 32 * s)))
    if attack:
        x, y, s = P(*attack)
        items.append((y + 50, ('<div class="atk" style="position:absolute;left:%.1fpx;top:%.1fpx;width:%.1fpx;height:%.1fpx;border-radius:50%%;border:%.1fpx solid #FF3030;box-shadow:0 0 16px #FF3030,inset 0 0 12px rgba(255,48,48,.6)"></div>'
                               '<svg class="atk" width="%.1f" height="%.1f" viewBox="0 0 40 40" style="position:absolute;left:%.1fpx;top:%.1fpx" aria-hidden="true"><circle cx="20" cy="20" r="14" fill="none" stroke="#FF3030" stroke-width="3"/>'
                               '<path d="M20 0 V10 M20 30 V40 M0 20 H10 M30 20 H40" stroke="#FF3030" stroke-width="3"/></svg>') % (
            x - 36 * s, y - 14 * s, 72 * s, 30 * s, 3, 34 * s, 34 * s, x - 17 * s, y - 62 * s)))
    for (sd, c, r), txt in marks.items():
        x, y, s = P(sd, c, r)
        items.append((y + 60, ('<div style="position:absolute;left:%.1fpx;top:%.1fpx;background:#FFF8C4;border:2px solid #2B2B2B;color:#2B2B2B;font-size:11px;font-weight:900;'
                               'padding:1px 6px;border-radius:6px;transform:rotate(-7deg);box-shadow:2px 2px 0 #2B2B2B;white-space:nowrap">%s</div>') % (x - 4, y - 72 * s, txt)))
    items.sort(key=lambda a: a[0])
    out.extend(h for _, h in items)
    return ''.join(out)
