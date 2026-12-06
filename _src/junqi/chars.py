# 軍棋小兵團：角色與棋子 SVG
RED, RED_D = '#E5484D', '#B3262C'
BLUE, BLUE_D = '#3B7BE8', '#1F4FA8'
SKIN = 'url(#jqsk)'
UNI = 'url(#jqun)'
INK = '#2B2B2B'

KINDS = ['司令', '軍長', '師長', '旅長', '團長', '營長', '連長', '排長', '工兵', '炸彈', '地雷', '軍旗']
FULL = {'司令': '總司令'}
COUNT = {'司令': 1, '軍長': 1, '師長': 2, '旅長': 2, '團長': 2, '營長': 2, '連長': 3, '排長': 3, '工兵': 3,
         '炸彈': 2, '地雷': 3, '軍旗': 1}


def full(k):
    return FULL.get(k, k)


def star(cx, cy, r, fill='#FFC21A', stroke='#C98A00'):
    import math
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append('%.1f,%.1f' % (cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return '<polygon points="%s" fill="%s" stroke="%s" stroke-width="1" stroke-linejoin="round"/>' % (' '.join(pts), fill, stroke)


def plum(cx, cy, r=3.2, fill='#E8EEF2'):
    s = ''
    import math
    for i in range(5):
        a = -math.pi / 2 + i * 2 * math.pi / 5
        s += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" stroke="#9AA7B0" stroke-width=".6"/>' % (
            cx + r * math.cos(a), cy + r * math.sin(a), r * .62, fill)
    return s + '<circle cx="%s" cy="%s" r="%.1f" fill="#FFC21A"/>' % (cx, cy, r * .4)


def chevrons(cx, cy, n, color='#FFC21A'):
    s = ''
    for i in range(n):
        y = cy + i * 4.2
        s += '<path d="M%s %s L%s %s L%s %s" fill="none" stroke="%s" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' % (
            cx - 6, y, cx, y + 4, cx + 6, y, color)
    return s


def eyes(kind='normal'):
    if kind == 'shades':
        return ('<rect x="31" y="50" width="16" height="10" rx="4" fill="#1E1E24"/>'
                '<rect x="53" y="50" width="16" height="10" rx="4" fill="#1E1E24"/>'
                '<rect x="46" y="53" width="8" height="2.4" fill="#1E1E24"/>'
                '<rect x="34" y="52" width="5" height="2.4" rx="1.2" fill="#fff" opacity=".55"/>'
                '<rect x="56" y="52" width="5" height="2.4" rx="1.2" fill="#fff" opacity=".55"/>')
    if kind == 'proud':
        return ('<path d="M36 56 Q41 51 46 56" fill="none" stroke="%s" stroke-width="2.6" stroke-linecap="round"/>'
                '<path d="M54 56 Q59 51 64 56" fill="none" stroke="%s" stroke-width="2.6" stroke-linecap="round"/>') % (INK, INK)
    if kind == 'ko':
        return ('<path d="M37 51 L45 59 M45 51 L37 59" stroke="%s" stroke-width="2.6" stroke-linecap="round"/>'
                '<path d="M55 51 L63 59 M63 51 L55 59" stroke="%s" stroke-width="2.6" stroke-linecap="round"/>') % (INK, INK)
    return ('<ellipse cx="41" cy="56" rx="3.6" ry="4.4" fill="%s"/><circle cx="42.4" cy="54.4" r="1.3" fill="#fff"/>'
            '<ellipse cx="59" cy="56" rx="3.6" ry="4.4" fill="%s"/><circle cx="60.4" cy="54.4" r="1.3" fill="#fff"/>') % (INK, INK)


def mouth(kind='smile'):
    if kind == 'grin':
        return '<path d="M43 64 Q50 72 57 64 Z" fill="#7A3B2E"/><path d="M45 64.5 L55 64.5" stroke="#fff" stroke-width="1.6"/>'
    if kind == 'o':
        return '<ellipse cx="50" cy="67" rx="3" ry="3.6" fill="#7A3B2E"/>'
    if kind == 'flat':
        return '<path d="M45 67 L55 67" stroke="#7A3B2E" stroke-width="2.2" stroke-linecap="round"/>'
    return '<path d="M45 65 Q50 69.5 55 65" fill="none" stroke="#7A3B2E" stroke-width="2.3" stroke-linecap="round"/>'


def soldier(kind, face='normal', mood='smile'):
    s = []
    # 披風（總司令）
    if kind == '司令':
        s.append('<path d="M18 100 Q20 74 50 72 Q80 74 82 100 Z" fill="#C2262E"/>')
    # 身體
    s.append('<path d="M24 100 Q25 77 50 76 Q75 77 76 100 Z" fill="%s"/>' % UNI)
    s.append('<path d="M41 77 L50 87 L59 77 Z" fill="#F4F0E2"/><path d="M46 80 L50 92 L54 80 Z" fill="#7A2E2E"/>')
    # 臉
    s.append('<circle cx="25.5" cy="58" r="5" fill="%s"/><circle cx="74.5" cy="58" r="5" fill="%s"/>' % (SKIN, SKIN))
    s.append('<circle cx="50" cy="56" r="25" fill="%s"/>' % SKIN)
    s.append('<ellipse cx="40" cy="44" rx="7" ry="4" fill="#fff" opacity=".35"/>')
    s.append('<ellipse cx="35" cy="64" rx="4.5" ry="2.8" fill="#FF9C9C" opacity=".55"/><ellipse cx="65" cy="64" rx="4.5" ry="2.8" fill="#FF9C9C" opacity=".55"/>')
    s.append(eyes('shades' if kind == '師長' and face == 'normal' else face))
    if kind in ('軍長', '司令'):
        s.append('<path d="M39 64 Q44.5 59 50 63 Q55.5 59 61 64 Q56 68 50 65.5 Q44 68 39 64 Z" fill="#5A3A28"/>')
        s.append('<path d="M46 70 Q50 72.5 54 70" fill="none" stroke="#7A3B2E" stroke-width="2" stroke-linecap="round"/>')
    else:
        s.append(mouth(mood))
    # 帽子
    if kind == '工兵':
        s.append('<path d="M24 50 Q24 25 50 25 Q76 25 76 50 Z" fill="url(#jqhh)"/>')
        s.append('<rect x="45.5" y="27" width="9" height="22" rx="3.5" fill="#FFDD66"/>')
        s.append('<rect x="18" y="46" width="64" height="7" rx="3.5" fill="#E9A400"/>')
        s.append('<path d="M84 99 L93 67" stroke="#8B5E3C" stroke-width="3.4" stroke-linecap="round"/>'
                 '<path d="M88.5 63 Q93 54 99 62 L96 72 Q92 70 89 70 Z" fill="#AEB8C2" stroke="#7F8A94" stroke-width="1"/>')
    elif kind in ('排長', '連長'):
        s.append('<path d="M21 53 Q21 21 50 21 Q79 21 79 53 Q50 45 21 53 Z" fill="url(#jqhm)"/>')
        s.append('<path d="M30 36 Q50 30 70 36 M26 44 Q50 38 74 44" fill="none" stroke="#4A6829" stroke-width="1.6"/>')
        s.append('<path d="M23 52 Q50 44 77 52" fill="none" stroke="#3F5A22" stroke-width="2.4"/>')
        s.append(chevrons(50, 28 if kind == '排長' else 26, 1 if kind == '排長' else 2))
    elif kind == '營長':
        s.append('<ellipse cx="45" cy="35" rx="29" ry="11" fill="url(#jqbr)" transform="rotate(-10 45 35)"/>')
        s.append('<path d="M24 41 Q50 46 76 39" fill="none" stroke="#6E1E2C" stroke-width="3" stroke-linecap="round"/>')
        s.append('<circle cx="62" cy="34" r="4.6" fill="#FFC21A" stroke="#C98A00" stroke-width="1"/>')
        s.append(chevrons(66, 84, 3))
    elif kind == '團長':
        s.append('<path d="M25 42 L71 28 L77 41 Q51 48 25 42 Z" fill="#4F6B30"/>')
        s.append('<path d="M25 42 Q51 48 77 41" fill="none" stroke="#3B5222" stroke-width="2.4"/>')
        s.append(plum(41, 39, 3.6))
        s.append(plum(66, 87, 3))
    else:  # 有簷大盤帽：旅長 師長 軍長 司令
        top = 9 if kind == '司令' else 17
        band = {'旅長': '#3B5222', '師長': '#C98A00', '軍長': '#C98A00', '司令': '#E0A100'}[kind]
        crown = 'url(#jqcn)' if kind == '司令' else 'url(#jqcp)'
        s.append('<path d="M17 %d Q19 %d 50 %d Q81 %d 83 %d Q50 45 17 %d Z" fill="%s"/>' % (
            39, top + 3, top, top + 3, 39, 39, crown))
        s.append('<rect x="24" y="35" width="52" height="9" rx="3.5" fill="%s"/>' % band)
        if kind in ('軍長', '司令'):
            s.append('<path d="M26 39.5 H74" stroke="#FFE38A" stroke-width="1.4" stroke-dasharray="3 2"/>')
        s.append('<path d="M27 44 Q50 55 73 44 Q50 49 27 44 Z" fill="%s"/>' % ('#C98A00' if kind == '司令' else '#26262B'))
        n = {'旅長': 0, '師長': 1, '軍長': 2, '司令': 3}[kind]
        if n == 0:
            s.append(plum(50, top + 12, 4.2))
            s.append(plum(61, 87, 2.8) + plum(70, 87, 2.8))
        else:
            xs = {1: [50], 2: [44, 56], 3: [38, 50, 62]}[n]
            for x in xs:
                s.append(star(x, top + 11 + (3 if kind == '司令' else 0), 5.2))
            for i, x in enumerate([60, 67, 74][:n]):
                s.append(star(x, 87, 3.4))
        if kind == '司令':
            s.append('<circle cx="34" cy="88" r="3.6" fill="#E5484D" stroke="#FFC21A" stroke-width="1.4"/>'
                     '<circle cx="42" cy="90" r="3.6" fill="#3B7BE8" stroke="#FFC21A" stroke-width="1.4"/>')
    return ''.join(s)


def bomb(face='normal'):
    e = ('<path d="M35 52 L46 56 M65 52 L54 56" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'
         '<circle cx="42" cy="61" r="4.8" fill="#fff"/><circle cx="43.4" cy="61.6" r="2.4" fill="%s"/>'
         '<circle cx="58" cy="61" r="4.8" fill="#fff"/><circle cx="56.6" cy="61.6" r="2.4" fill="%s"/>'
         '<path d="M41 72 Q50 79 59 72 Z" fill="#fff"/>') % (INK, INK)
    if face == 'ko':
        e = ('<path d="M37 56 L45 64 M45 56 L37 64 M55 56 L63 64 M63 56 L55 64" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'
             '<path d="M43 74 Q50 70 57 74" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>')
    return ('<circle cx="50" cy="62" r="31" fill="url(#jqbb)"/>'
            '<ellipse cx="38" cy="48" rx="8" ry="5" fill="#fff" opacity=".22" transform="rotate(-30 38 48)"/>'
            '<rect x="45" y="25" width="15" height="10" rx="2.5" fill="#5A5A66" transform="rotate(20 52 30)"/>'
            '<path d="M57 27 Q63 13 74 15" fill="none" stroke="#C89A5B" stroke-width="3" stroke-linecap="round"/>'
            + star(77, 13, 9, '#FFB020', '#E5484D') + star(77, 13, 4.5, '#FFF2A8', '#FFF2A8') + e)


def mine(face='normal'):
    spikes = ''
    for x, y, r in [(22, 58, -55), (34, 47, -28), (50, 43, 0), (66, 47, 28), (78, 58, 55)]:
        spikes += '<rect x="%d" y="%d" width="7" height="9" rx="2" fill="#5B636D" transform="rotate(%d %d %d)"/>' % (x - 3.5, y - 8, r, x, y)
    e = ('<path d="M36 62 Q41 66 46 62 M54 62 Q59 66 64 62" fill="none" stroke="%s" stroke-width="2.6" stroke-linecap="round"/>'
         '<ellipse cx="50" cy="71" rx="3.4" ry="2.6" fill="#4A3030"/>'
         '<text x="70" y="38" font-family="Arial" font-weight="900" font-size="11" fill="#7C8590">z</text>'
         '<text x="79" y="28" font-family="Arial" font-weight="900" font-size="14" fill="#7C8590">Z</text>') % INK
    if face == 'ko':
        e = ('<path d="M37 59 L45 67 M45 59 L37 67 M55 59 L63 67 M63 59 L55 67" stroke="%s" stroke-width="2.6" stroke-linecap="round"/>' % INK)
    return (spikes + '<path d="M14 84 Q14 48 50 48 Q86 48 86 84 Z" fill="url(#jqmn)"/>'
            '<ellipse cx="36" cy="60" rx="9" ry="5" fill="#fff" opacity=".22" transform="rotate(-25 36 60)"/>'
            '<rect x="9" y="81" width="82" height="11" rx="5.5" fill="#5B636D"/>'
            '<circle cx="50" cy="40" r="6.5" fill="#FF4D4D" stroke="#B3262C" stroke-width="1.4"/><circle cx="48" cy="38" r="2" fill="#fff" opacity=".7"/>'
            + e)


def flag(team=RED):
    return ('<rect x="20" y="12" width="6" height="84" rx="3" fill="#8B5E3C"/><circle cx="23" cy="11" r="5" fill="#FFC21A"/>'
            '<ellipse cx="23" cy="95" rx="15" ry="4" fill="#00000022"/>'
            '<path d="M26 18 Q46 8 60 18 Q74 28 90 20 L90 60 Q74 68 60 58 Q46 48 26 58 Z" fill="%s"/>'
            '<ellipse cx="48" cy="37" rx="3.2" ry="4" fill="#fff"/><ellipse cx="62" cy="39" rx="3.2" ry="4" fill="#fff"/>'
            '<circle cx="48.6" cy="38" r="1.6" fill="%s"/><circle cx="62.6" cy="40" r="1.6" fill="%s"/>'
            '<path d="M50 47 Q56 52 62 48" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'
            '<ellipse cx="42" cy="44" rx="3.4" ry="2" fill="#fff" opacity=".35"/>') % (team, INK, INK)


def art(kind, team=RED, face='normal', mood='smile'):
    if kind == '炸彈':
        return bomb(face)
    if kind == '地雷':
        return mine(face)
    if kind == '軍旗':
        return flag(team)
    return soldier(kind, face, mood)


DEFS = ('<defs>'
        '<radialGradient id="jqsk" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFEBD9"/><stop offset=".6" stop-color="#FFD5B0"/><stop offset="1" stop-color="#EFB487"/></radialGradient>'
        '<linearGradient id="jqun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CB252"/><stop offset="1" stop-color="#4E6E28"/></linearGradient>'
        '<linearGradient id="jqhh" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFE680"/><stop offset=".5" stop-color="#FFC21A"/><stop offset="1" stop-color="#E39A00"/></linearGradient>'
        '<radialGradient id="jqhm" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#93B65C"/><stop offset=".55" stop-color="#5C7D35"/><stop offset="1" stop-color="#3B5520"/></radialGradient>'
        '<radialGradient id="jqbr" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#D9536A"/><stop offset="1" stop-color="#7A1F30"/></radialGradient>'
        '<linearGradient id="jqcp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FA34A"/><stop offset="1" stop-color="#3F5A24"/></linearGradient>'
        '<linearGradient id="jqcn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#52698F"/><stop offset="1" stop-color="#1E2A40"/></linearGradient>'
        '<radialGradient id="jqbb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6A6A78"/><stop offset=".55" stop-color="#2F2F38"/><stop offset="1" stop-color="#15151B"/></radialGradient>'
        '<radialGradient id="jqmn" cx=".35" cy=".2" r=".9"><stop offset="0" stop-color="#C9D0D8"/><stop offset=".6" stop-color="#8A939E"/><stop offset="1" stop-color="#5B636D"/></radialGradient>'
        '<filter id="jqol" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/>'
        '<feFlood flood-color="#3A2618"/><feComposite in2="d" operator="in" result="o"/>'
        '<feOffset in="d" dy="3" result="sd"/><feFlood flood-color="#000" flood-opacity=".28"/><feComposite in2="sd" operator="in" result="sh"/>'
        '<feMerge><feMergeNode in="sh"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
        '</defs>')


def svg(kind, size, team=RED, face='normal', mood='smile', extra=''):
    return ('<svg width="%s" height="%s" viewBox="0 0 100 100" aria-hidden="true" style="display:block;overflow:visible">%s<g filter="url(#jqol)">%s</g>%s</svg>'
            % (size, size, DEFS, art(kind, team, face, mood), extra))


def tdark(team):
    return RED_D if team == RED else BLUE_D


def piece(kind, team=RED, w=64, h=40, hidden=False, sel=False, extra_style=''):
    """棋盤上的小棋子：左邊臉、右邊字"""
    d = tdark(team)
    ring = 'box-shadow:0 0 0 3px #FFC21A,0 0 14px 4px rgba(255,194,26,.75);' if sel else 'box-shadow:0 3px 0 %s;' % d
    if hidden:
        return ('<div style="width:%dpx;height:%dpx;box-sizing:border-box;border-radius:9px;background:%s;border:2px solid %s;%s'
                'display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;%s">'
                '<div style="position:absolute;inset:3px;border-radius:6px;border:1.5px dashed rgba(255,255,255,.45)"></div>'
                '<svg width="18" height="18" viewBox="0 0 100 100">%s</svg></div>') % (
            w, h, team, d, ring, extra_style, star(50, 52, 44, 'rgba(255,255,255,.9)', 'rgba(255,255,255,.9)'))
    lab = '司令' if kind == '司令' else kind
    fs = 12.5 if h <= 40 else 15
    return ('<div style="width:%dpx;height:%dpx;box-sizing:border-box;border-radius:9px;background:#FFFDF7;border:2px solid %s;%s'
            'display:flex;align-items:center;gap:1px;padding:0 4px 0 1px;position:relative;%s">'
            '<div style="flex:none;margin-top:-3px">%s</div>'
            '<div style="font-size:%dpx;font-weight:900;color:%s;letter-spacing:-1px;white-space:nowrap">%s</div></div>') % (
        w, h, team, ring, extra_style, svg(kind, h - 6, team), fs, d, lab)


def card(kind, team=RED, w=150, h=196, hidden=False, face='normal', mood='smile', label=None, cls='', inner=''):
    d = tdark(team)
    if hidden:
        return ('<div class="%s" style="width:%dpx;height:%dpx;box-sizing:border-box;border-radius:20px;background:%s;border:4px solid %s;'
                'box-shadow:0 7px 0 %s;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">'
                '<div style="position:absolute;inset:8px;border-radius:13px;border:2.5px dashed rgba(255,255,255,.5)"></div>'
                '<div style="font-family:\'Baloo 2\',sans-serif;font-size:76px;font-weight:800;color:#fff;line-height:1;text-shadow:0 4px 0 %s">?</div>%s</div>') % (
            cls, w, h, team, d, d, d, inner)
    lab = label if label is not None else full(kind)
    return ('<div class="%s" style="width:%dpx;height:%dpx;box-sizing:border-box;border-radius:20px;background:linear-gradient(#FFFDF7,#FFF3D9);border:4px solid %s;'
            'box-shadow:0 7px 0 %s;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;position:relative;overflow:hidden;padding-bottom:10px">'
            '<div style="position:absolute;top:14px;left:50%%;transform:translateX(-50%%)">%s</div>'
            '<div style="position:relative;background:%s;color:#fff;font-weight:900;font-size:%dpx;padding:3px 14px;border-radius:999px;box-shadow:0 3px 0 %s">%s</div>%s</div>') % (
        cls, w, h, team, d, svg(kind, int(w * .78), team, face, mood), team, 18 if w >= 140 else 15, d, lab, inner)


def head(kind, size, team=RED, face='normal', mood='smile'):
    return ('<svg width="%s" height="%s" viewBox="14 6 72 72" aria-hidden="true" style="display:block">%s%s</svg>'
            % (size, size, DEFS, art(kind, team, face, mood)))


# ---------- 全身角色（給打架動畫用） ----------
BOOT = '#4A3423'


def limb(x1, y1, length, width, color, end_r, end_color, ang, cls='', origin=None):
    ox, oy = origin or (x1, y1)
    return ('<g class="%s" style="transform-origin:%.1fpx %.1fpx;transform-box:view-box;transform:rotate(%ddeg)">'
            '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%.1f" fill="%s"/>'
            '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/></g>') % (
        cls, ox, oy, ang, x1 - width / 2, y1 - 2, width, length, width / 2, color, x1, y1 + length, end_r, end_color)


def fullbody(kind, team=RED, pose='stand', face='normal', mood='smile', cls=''):
    """全身 Q 版軍人，viewBox 0 0 100 170"""
    P = {'stand': (8, -8, -6, 6), 'run': (40, -40, -30, 30), 'fight': (-40, 70, -12, 14), 'win': (15, -165, -6, 6),
         'punch': (-90, 30, -20, 25)}[pose]
    aL, aR, lL, lR = P
    c = cls
    s = []
    # 影子
    s.append('<ellipse cx="50" cy="166" rx="30" ry="5" fill="rgba(0,0,0,.25)"/>')
    # 後腳、後手
    s.append(limb(42, 124, 34, 13, 'url(#jqpt)', 7.5, BOOT, lL, c + 'legL'))
    s.append(limb(29, 88, 28, 11, 'url(#jqun)', 6.5, SKIN, aL, c + 'armL'))
    s.append(limb(58, 124, 34, 13, 'url(#jqpt)', 7.5, BOOT, lR, c + 'legR'))
    # 身體
    s.append('<rect x="29" y="84" width="42" height="46" rx="12" fill="url(#jqun)"/>')
    s.append('<rect x="29" y="116" width="42" height="7" fill="#4A3423"/><rect x="46" y="115" width="8" height="9" rx="1.5" fill="#FFC21A"/>')
    s.append('<path d="M38 88 V112 M62 88 V112" stroke="#4E6E28" stroke-width="1.5" opacity=".6"/>')
    s.append('<rect x="31" y="92" width="10" height="8" rx="2" fill="#5E7F34"/><rect x="59" y="92" width="10" height="8" rx="2" fill="#5E7F34"/>')
    # 隊伍臂章
    s.append('<circle cx="28" cy="92" r="4.5" fill="%s" stroke="#fff" stroke-width="1.5"/>' % team)
    # 頭（借用原本的上半身圖，往上移）
    s.append('<g transform="translate(0,-6)">%s</g>' % soldier(kind, face, mood))
    # 前手
    s.append(limb(71, 88, 28, 11, 'url(#jqun)', 6.5, SKIN, aR, c + 'armR'))
    return ''.join(s)


def fullsvg(kind, w, team=RED, pose='stand', face='normal', mood='smile', cls='', flip=False, silhouette=False):
    st = 'display:block;overflow:visible;' + ('transform:scaleX(-1);' if flip else '') + ('filter:brightness(0) opacity(.85);' if silhouette else '')
    defs = DEFS.replace('</defs>', '<linearGradient id="jqpt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E7F34"/><stop offset="1" stop-color="#3F5A22"/></linearGradient></defs>')
    return ('<svg width="%d" height="%d" viewBox="0 0 100 170" aria-hidden="true" style="%s">%s<g filter="url(#jqol)">%s</g></svg>') % (
        w, w * 1.7, st, defs, fullbody(kind, team, pose, face, mood, cls))
