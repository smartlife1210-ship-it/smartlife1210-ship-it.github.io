import random
def sky(H, hz):
    s = ('<div style="position:absolute;left:0;right:0;top:0;height:%dpx;background:linear-gradient(#5B5A6E,#A9887A 55%%,#D9A877)"></div>' % (hz + 2))
    g = '<svg width="390" height="%d" style="position:absolute;left:0;top:0" aria-hidden="true">' % (hz + 2)
    # 遠方煙柱
    for cx, h, w in ((62, 70, 22), (318, 86, 26), (205, 48, 16)):
        for i in range(5):
            g += '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#4A4550" opacity="%.2f"/>' % (cx + i * 5, hz - 30 - i * h / 5, w * (0.6 + i * .18), w * .55, .55 - i * .07)
    # 遠山（灰紫）＋殘破建築剪影
    g += '<path d="M0 %d L40 %d L80 %d L130 %d L180 %d L230 %d L290 %d L340 %d L390 %d V%d H0Z" fill="#6D6474"/>' % (
        hz - 30, hz - 52, hz - 36, hz - 62, hz - 40, hz - 58, hz - 34, hz - 50, hz - 32, hz + 2)
    for x, w, h in ((150, 10, 22), (163, 7, 30), (240, 12, 18), (254, 6, 26)):
        g += '<path d="M%d %d V%d L%d %d L%d %d V%d Z" fill="#4E4652"/>' % (x, hz - 20, hz - 20 - h, x + w // 2, hz - 20 - h + 5, x + w, hz - 20 - h - 2, hz - 20)
    g += '<path d="M0 %d L60 %d L120 %d L200 %d L270 %d L330 %d L390 %d V%d H0Z" fill="#5E5A3E"/>' % (hz - 10, hz - 24, hz - 12, hz - 28, hz - 12, hz - 22, hz - 10, hz + 2)
    return s + g + '</svg>'

def ground(H, hz):
    s = '<div style="position:absolute;left:0;right:0;top:%dpx;height:%dpx;background:linear-gradient(#7A7444,#6B6838 35%%,#5A5630)"></div>' % (hz, H - hz)
    random.seed(11)
    g = '<svg width="390" height="%d" style="position:absolute;left:0;top:0" aria-hidden="true">' % H
    for _ in range(26):  # 泥土塊
        x = random.randint(-20, 410); y = random.randint(hz + 10, H); k = 1 + (y - hz) / 260
        g += '<ellipse cx="%d" cy="%d" rx="%.1f" ry="%.1f" fill="#8A6E45" opacity=".45"/>' % (x, y, random.randint(18, 40) * k, random.randint(5, 10) * k)
    for _ in range(90):  # 枯草
        x = random.randint(0, 390); y = random.randint(hz + 4, H); k = 1 + (y - hz) / 300
        g += '<path d="M%d %d l-%.1f -%.1f M%d %d l%.1f -%.1f" stroke="#9A9258" stroke-width="%.1f" opacity=".6"/>' % (x, y, 2 * k, 5 * k, x, y, 2 * k, 6 * k, .8 * k)
    return s + g + '</svg>'

def svg(x, y, w, h, vb, body):
    return '<svg width="%.1f" height="%.1f" viewBox="%s" style="position:absolute;left:%.1fpx;top:%.1fpx" aria-hidden="true">%s</svg>' % (w, h, vb, x, y, body)

def crater(x, y, s):
    w = 70 * s
    return svg(x - w / 2, y - w * .2, w, w * .4, '0 0 70 28',
               '<ellipse cx="35" cy="14" rx="34" ry="13" fill="#4B3E28"/><ellipse cx="35" cy="15" rx="26" ry="9" fill="#2F271A"/>'
               '<ellipse cx="35" cy="17" rx="18" ry="5" fill="#3B3122"/><path d="M4 12 Q10 4 18 5 M52 4 Q62 5 66 11" stroke="#9C8458" stroke-width="3" fill="none" stroke-linecap="round"/>')

def sandbags(x, y, s, n=4):
    w = 18 * n * s
    b = ''
    for row, cnt, off in ((0, n, 0), (1, n - 1, 9)):
        for i in range(cnt):
            b += '<rect x="%d" y="%d" width="17" height="10" rx="5" fill="%s" stroke="#6E5A36" stroke-width="1.2"/>' % (off + i * 18, 12 - row * 9, '#C9AE78' if (i + row) % 2 else '#BFA26C')
    return svg(x - w / 2, y - 22 * s, w + 2 * s, 24 * s, '0 0 %d 24' % (18 * n + 2), '<ellipse cx="%d" cy="22" rx="%d" ry="3" fill="rgba(0,0,0,.25)"/>' % (9 * n, 9 * n) + b)

def wire(x, y, s, w=90):
    ww = w * s
    p = ''.join('<circle cx="%d" cy="10" r="5" fill="none" stroke="#3A3A3A" stroke-width="1.2"/>' % i for i in range(8, w - 6, 9))
    posts = ''.join('<rect x="%d" y="2" width="3" height="18" fill="#5A4026"/>' % i for i in (4, w // 2, w - 7))
    return svg(x - ww / 2, y - 20 * s, ww, 22 * s, '0 0 %d 22' % w, posts + p)

def hedgehog(x, y, s):
    w = 30 * s
    return svg(x - w / 2, y - w * .9, w, w, '0 0 30 30',
               '<ellipse cx="15" cy="27" rx="12" ry="3" fill="rgba(0,0,0,.3)"/><path d="M4 27 L26 5 M26 27 L4 5 M15 2 V28" stroke="#4A4A4A" stroke-width="4" stroke-linecap="round"/>'
               '<path d="M4 27 L26 5" stroke="#777" stroke-width="1.4"/>')

def stump(x, y, s, k=0):
    w = 40 * s
    if k:
        body = '<ellipse cx="20" cy="56" rx="12" ry="3" fill="rgba(0,0,0,.3)"/><path d="M15 56 L17 18 L12 6 L19 14 L22 2 L23 20 L25 56 Z" fill="#3E2E22"/><path d="M18 30 L8 22 M22 26 L31 17" stroke="#3E2E22" stroke-width="2.5" stroke-linecap="round"/>'
    else:
        body = '<ellipse cx="20" cy="56" rx="13" ry="3" fill="rgba(0,0,0,.3)"/><path d="M12 56 L14 38 L18 42 L21 34 L24 40 L28 56 Z" fill="#4A3626"/>'
    return svg(x - w / 2, y - w * 56 / 40, w, w * 60 / 40, '0 0 40 60', body)

def battlefield(cam, H, hz):
    c = sky(H, hz) + ground(H, hz)
    items = []
    for x, t in ((-3.4, 2.0), (3.5, 3.2), (-3.6, 9.0), (3.3, 10.4), (-2.9, -0.6), (3.0, 6.4), (-3.2, 5.6)):
        items.append((t, 'crater', x))
    for x, t in ((-3.3, 0.6), (3.4, 12.2), (-3.3, 12.0), (3.3, 0.9)):
        items.append((t, 'bags', x))
    for x, t in ((-3.5, 4.4), (3.5, 7.8), (-3.4, 7.6), (3.4, 4.2)):
        items.append((t, 'wire', x))
    for x, t in ((-3.0, 3.0), (3.1, 2.4), (-3.2, 10.8), (3.0, 9.4), (-3.6, 6.8), (3.6, 5.6)):
        items.append((t, 'hog', x))
    for i, (x, t) in enumerate(((-3.6, -1.4), (3.6, -1.2), (-3.7, 11.4), (3.7, 8.6), (3.6, 1.8), (-3.6, 2.6))):
        items.append((t, 'stump%d' % (i % 2), x))
    for t, k, x in sorted(items):
        x0, y0, s0 = cam.p(x, t)
        s0 *= 1.25
        if k == 'crater': c += crater(x0, y0, s0)
        elif k == 'bags': c += sandbags(x0, y0, s0)
        elif k == 'wire': c += wire(x0, y0, s0)
        elif k == 'hog': c += hedgehog(x0, y0, s0)
        else: c += stump(x0, y0, s0, int(k[-1]))
    return c
