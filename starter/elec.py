"""Circuit / charge helpers for specs: each returns a list of D() diagram items (viewBox pixel coords).
   Use inside a non-bare D (cream box) so the component masks hide the wire under them."""
BGC = '#FFFDF4'
INK = '#2B2140'

def wire(*pts, w=7, color=INK, dash=False):
    return [{'t': 'line', 'pts': [list(p) for p in pts], 'w': w, 'color': color, 'dash': dash}]

def loop(x0, y0, x1, y1, w=7):
    return [{'t': 'line', 'pts': [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 'close': True, 'w': w, 'color': INK}]

def _mask(x, y, hw, hh):
    return {'t': 'line', 'pts': [[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh]], 'close': True, 'fill': BGC, 'w': 0}

def res(x, y, lab=None, vert=False, fs=40, color='#FFFDF4', lp=None):
    hw, hh = (26, 60) if vert else (60, 26)
    it = [_mask(x, y, hw + 4, hh + 4) if vert else _mask(x, y, hw + 4, 10),
          {'t': 'line', 'pts': [[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh]], 'close': True, 'fill': color, 'w': 7, 'color': INK}]
    if lab:
        dx, dy = lp or ((70, 14) if vert else (0, -46))
        it.append({'t': 'text', 'x': x + dx, 'y': y + dy, 'text': lab, 'fs': fs, 'anchor': 'start' if vert and dx > 0 else ('end' if vert else 'middle')})
    return it

def cell(x, y, lab=None, vert=False, fs=40, lp=None):
    """long plate = +, short thick plate = −. Horizontal: + on the left."""
    if vert:
        it = [_mask(x, y, 14, 22), {'t': 'line', 'pts': [[x - 44, y - 14], [x + 44, y - 14]], 'w': 7, 'color': INK},
              {'t': 'line', 'pts': [[x - 24, y + 14], [x + 24, y + 14]], 'w': 16, 'color': INK}]
    else:
        it = [_mask(x, y, 22, 14), {'t': 'line', 'pts': [[x - 14, y - 44], [x - 14, y + 44]], 'w': 7, 'color': INK},
              {'t': 'line', 'pts': [[x + 14, y - 24], [x + 14, y + 24]], 'w': 16, 'color': INK}]
    if lab:
        dx, dy = lp or ((60, 14) if vert else (0, -62))
        it.append({'t': 'text', 'x': x + dx, 'y': y + dy, 'text': lab, 'fs': fs, 'anchor': 'start' if vert else 'middle'})
    return it

def bulb(x, y, lab=None, fs=40, on=True, lp=None):
    it = [{'t': 'dot', 'c': [x, y], 'r': 40, 'color': '#FFE97A' if on else '#E8E8F0'},
          {'t': 'line', 'pts': [[x - 27, y - 27], [x + 27, y + 27]], 'w': 6, 'color': INK},
          {'t': 'line', 'pts': [[x + 27, y - 27], [x - 27, y + 27]], 'w': 6, 'color': INK}]
    if lab:
        dx, dy = lp or (0, -58)
        it.append({'t': 'text', 'x': x + dx, 'y': y + dy, 'text': lab, 'fs': fs})
    return it

def meter(x, y, kind='A', lab=None, fs=40, lp=None):
    it = [{'t': 'dot', 'c': [x, y], 'r': 40, 'color': '#FFFFFF'},
          {'t': 'text', 'x': x, 'y': y + 15, 'text': kind, 'fs': 44}]
    if lab:
        dx, dy = lp or (0, -58)
        it.append({'t': 'text', 'x': x + dx, 'y': y + dy, 'text': lab, 'fs': fs})
    return it

def diode(x, y, fs=40):
    return [_mask(x, y, 40, 10),
            {'t': 'line', 'pts': [[x - 30, y - 32], [x + 26, y], [x - 30, y + 32]], 'close': True, 'fill': '#FFFDF4', 'w': 7, 'color': INK},
            {'t': 'line', 'pts': [[x + 28, y - 34], [x + 28, y + 34]], 'w': 8, 'color': INK}]

def junc(x, y):
    return [{'t': 'dot', 'c': [x, y], 'r': 10, 'color': INK}]

def charge(x, y, sign='+', r=52, fs=64):
    c = '#E2483D' if sign == '+' else '#4A7DFF'
    return [{'t': 'dot', 'c': [x, y], 'r': r, 'color': c},
            {'t': 'text', 'x': x, 'y': y + fs * 0.36, 'text': '+' if sign == '+' else '−', 'fs': fs, 'color': '#FFFFFF'}]

def arrow(a, b, color='#E2483D', w=8, label=None, lp=None, fs=40, dash=False):
    it = {'t': 'arrow', 'a': list(a), 'b': list(b), 'color': color, 'w': w, 'dash': dash}
    if label: it.update(label=label, lp=lp or [0, -24], fs=fs)
    return [it]

def text(x, y, t, fs=40, color=INK, anchor='middle'):
    return [{'t': 'text', 'x': x, 'y': y, 'text': t, 'fs': fs, 'color': color, 'anchor': anchor}]

BG = ['linear-gradient(180deg,#DCF2FF 0%,#FFF8E6 100%)', 'linear-gradient(180deg,#E4DCFF 0%,#FFF8E6 100%)', 'linear-gradient(180deg,#FFE3D8 0%,#FFF7E0 100%)']
WP = ['#1F6FA8', '#5B3FA8', '#A3271F']
OPEN_BG = 'linear-gradient(180deg,#CDEBFF 0%,#FFF3C4 100%)'

def TBL(rows):
    return ''.join(f'<div class="ln"{" style=border:0" if i == len(rows) - 1 else ""}><span>{a}</span><span>{b}</span><span>{c}</span></div>' for i, (a, b, c) in enumerate(rows))

def THEAD(b, c, cb='#4A6FD8', cc='#E2483D'):
    return f'<div class="ln" style="font-family:HKBlack"><span></span><span style="color:{cb}">{b}</span><span style="color:{cc}">{c}</span></div>'

import math as _m

def bfield(x0, y0, x1, y1, step=90, into=True, color='#B9A6E0', s=14):
    """field into (×) or out of (·) the page."""
    it = []
    y = y0
    while y <= y1:
        x = x0
        while x <= x1:
            if into:
                it += [{'t': 'line', 'pts': [[x - s, y - s], [x + s, y + s]], 'w': 5, 'color': color},
                       {'t': 'line', 'pts': [[x + s, y - s], [x - s, y + s]], 'w': 5, 'color': color}]
            else:
                it += [{'t': 'dot', 'c': [x, y], 'r': 8, 'color': color}]
            x += step
        y += step
    return it

def compass(x, y, ang=0, r=46):
    """ang: needle N direction in degrees (0 = up, clockwise)."""
    a = _m.radians(ang); dx, dy = _m.sin(a) * (r - 8), -_m.cos(a) * (r - 8)
    return [{'t': 'dot', 'c': [x, y], 'r': r, 'color': '#FFFFFF'},
            {'t': 'line', 'pts': [[x, y], [round(x + dx, 1), round(y + dy, 1)]], 'w': 10, 'color': '#E2483D'},
            {'t': 'line', 'pts': [[x, y], [round(x - dx, 1), round(y - dy, 1)]], 'w': 10, 'color': '#8E96A8'},
            {'t': 'dot', 'c': [x, y], 'r': 7, 'color': INK}]

def magnet(x, y, w=300, h=90, left='N', vert=False):
    """bar magnet centred at (x,y); left (or top) pole label."""
    other = 'S' if left == 'N' else 'N'
    col = {'N': '#E2483D', 'S': '#4A7DFF'}
    if vert:
        a = [[x - h / 2, y - w / 2], [x + h / 2, y - w / 2], [x + h / 2, y], [x - h / 2, y]]
        b = [[x - h / 2, y], [x + h / 2, y], [x + h / 2, y + w / 2], [x - h / 2, y + w / 2]]
        ta, tb = (x, y - w / 4 + 20), (x, y + w / 4 + 20)
    else:
        a = [[x - w / 2, y - h / 2], [x, y - h / 2], [x, y + h / 2], [x - w / 2, y + h / 2]]
        b = [[x, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x, y + h / 2]]
        ta, tb = (x - w / 4, y + 20), (x + w / 4, y + 20)
    return [{'t': 'line', 'pts': a, 'close': True, 'fill': col[left], 'w': 6, 'color': INK},
            {'t': 'line', 'pts': b, 'close': True, 'fill': col[other], 'w': 6, 'color': INK},
            {'t': 'text', 'x': ta[0], 'y': ta[1], 'text': left, 'fs': 54, 'color': '#FFFFFF'},
            {'t': 'text', 'x': tb[0], 'y': tb[1], 'text': other, 'fs': 54, 'color': '#FFFFFF'}]

def coil(x0, x1, y, h=140, n=6, color='#C98A4B'):
    """side view of a solenoid/coil from x0 to x1 centred at y."""
    it = []
    step = (x1 - x0) / n
    for i in range(n):
        xa = x0 + i * step
        it.append({'t': 'line', 'pts': [[round(xa, 1), y + h / 2], [round(xa + step * 0.5, 1), y - h / 2]], 'w': 8, 'color': color})
        it.append({'t': 'line', 'pts': [[round(xa + step * 0.5, 1), y - h / 2], [round(xa + step, 1), y + h / 2]], 'w': 8, 'color': '#A66A33', 'dash': True})
    return it

def wire_dot(x, y, into=True, r=34):
    it = [{'t': 'dot', 'c': [x, y], 'r': r, 'color': '#FFFDF4'}]
    if into:
        it += [{'t': 'line', 'pts': [[x - r * .5, y - r * .5], [x + r * .5, y + r * .5]], 'w': 6, 'color': INK},
               {'t': 'line', 'pts': [[x + r * .5, y - r * .5], [x - r * .5, y + r * .5]], 'w': 6, 'color': INK}]
    else:
        it += [{'t': 'dot', 'c': [x, y], 'r': r * .3, 'color': INK}]
    return it

def rings(x, y, radii=(80, 150, 220), cw=True, color='#7A5CE0'):
    """concentric field circles with arrow heads; cw = clockwise on screen (current into page)."""
    it = []
    for r in radii:
        it += [{'t': 'arc', 'c': [x, y], 'r': r, 'a0': 0, 'a1': 179.9, 'color': color}, {'t': 'arc', 'c': [x, y], 'r': r, 'a0': 180, 'a1': 359.9, 'color': color}]
        # arrow at top of circle pointing right (cw) or left (ccw)
        sgn = 1 if cw else -1
        it += [{'t': 'arrow', 'a': [x - sgn * 16, y - r], 'b': [x + sgn * 18, y - r], 'color': color, 'w': 6}]
        it += [{'t': 'arrow', 'a': [x + sgn * 16, y + r], 'b': [x - sgn * 18, y + r], 'color': color, 'w': 6}]
    return it

def nucleus(x, y, p=2, n=2, r=22, seed=1):
    """cluster of protons (red, +) and neutrons (grey) packed in a disc."""
    import random
    rnd = random.Random(seed)
    tot = p + n
    pts = []
    k = 0
    ring = 0
    while len(pts) < tot:
        if ring == 0:
            pts.append((0, 0)); ring = 1; continue
        cnt = 6 * ring
        for i in range(cnt):
            a = 2 * _m.pi * i / cnt + ring * 0.4
            pts.append((ring * r * 1.55 * _m.cos(a), ring * r * 1.55 * _m.sin(a)))
            if len(pts) >= tot: break
        ring += 1
    kinds = ['p'] * p + ['n'] * n
    rnd.shuffle(kinds)
    it = []
    for (dx, dy), kd in zip(pts, kinds):
        it.append({'t': 'dot', 'c': [round(x + dx, 1), round(y + dy, 1)], 'r': r, 'color': '#E2483D' if kd == 'p' else '#AEB6C8'})
    return it

def orbit(x, y, rx, ry, color='#8E96A8'):
    pts = [[round(x + rx * _m.cos(2 * _m.pi * i / 48), 1), round(y + ry * _m.sin(2 * _m.pi * i / 48), 1)] for i in range(49)]
    return [{'t': 'line', 'pts': pts, 'w': 4, 'color': color, 'dash': True}]

def electron(x, y, r=16):
    return [{'t': 'dot', 'c': [x, y], 'r': r, 'color': '#4A7DFF'}]
