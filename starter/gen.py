#!/usr/bin/env python3
"""Generate a 「一條片睇明」 project (narration.json + scenes/*.html) from a compact spec.
   python3 gen.py specs/vt_graph.py  → $REEL_OUT/<slug>/  (default ~/reels)"""
import json, os, re, shutil, sys, html as H
from pathlib import Path

COMMON = Path(__file__).resolve().parent
ALL = Path(os.environ.get('REEL_OUT', str(COMMON / 'projects')))

# ------------------------------------------------------------------ element helpers (used by specs)
def A(art, x, y, w, **kw):        return dict(t='art', art=art, x=x, y=y, w=w, **kw)
def PER(x, y, w, **kw):            # person: opt keys pass through
    keys = {'at', 'to', 'k', 'r', 'm', 'mv', 'arm', 'armA', 'sw', 'z', 'flip', 'dur', 'out', 'ok', 's', 'id', 'keep', 'style'}
    opt = {k: v for k, v in kw.items() if k not in keys}
    rest = {k: v for k, v in kw.items() if k in keys}
    return dict(t='art', art='person', x=x, y=y, w=w, opt=opt, **rest)
def S(text, x, y, fs=56, bg='#fff', fg='#2B2140', **kw): return dict(t='stk', text=text, x=x, y=y, fs=fs, bg=bg, fg=fg, **kw)
def TX(text, x, y, fs=120, fg='#E2483D', **kw):        return dict(t='txt', text=text, x=x, y=y, fs=fs, fg=fg, **kw)
def BX(html, x, y, w, h=None, **kw):                     return dict(t='box', html=html, x=x, y=y, w=w, h=h, **kw)
def BUB(text, x, y, fs=50, **kw):                        return dict(t='bub', text=text, x=x, y=y, fs=fs, **kw)
def TEX(latex, x, y, fs=72, fg='#2B2140', box=True, **kw): return dict(t='tex', latex=latex, x=x, y=y, fs=fs, fg=fg, box=box, **kw)
def DYN(name, x, y, w, h, opt=None, **kw):               return dict(t='dyn', x=x, y=y, w=w, h=h, dyn=name, dopt=opt or {}, **kw)
def G(gx, gy, gw, /, **opt):                                   # data graph (static); pass draw=1.2 to animate curves
    keys = {'at', 'to', 'k', 'r', 'm', 'mv', 'z', 'dur', 'out', 'ok', 's', 'id', 'keep', 'style', 'draw', 'drawDelay'}
    return dict(t='art', art='graph', x=gx, y=gy, w=gw, opt={k: v for k, v in opt.items() if k not in keys}, **{k: v for k, v in opt.items() if k in keys})

def D(dx, dy, dw, /, **opt):                                  # free-form diagram (pixel coords inside, viewBox w×h)
    keys = {'at', 'to', 'k', 'r', 'm', 'mv', 'z', 'dur', 'out', 'ok', 's', 'id', 'keep', 'style'}
    return dict(t='art', art='diagram', x=dx, y=dy, w=dw, opt={k: v for k, v in opt.items() if k not in keys}, **{k: v for k, v in opt.items() if k in keys})

RUNTIME = ('at', 'to', 'k', 'r', 'm', 'mv', 'arm', 'armA', 'sw', 'dur', 'out', 'ok', 's', 'dyn', 'dopt', 'draw', 'drawDelay', 'dynDelay')

def el_html(e, eid):
    st = f"left:{e['x']}px;top:{e['y']}px;"
    if e.get('w'): st += f"width:{e['w']}px;"
    if e.get('h'): st += f"height:{e['h']}px;"
    if e.get('z'): st += f"z-index:{e['z']};"
    st += e.get('style', '')
    t = e['t']
    if t == 'art':
        opt = H.escape(json.dumps(e.get('opt', {}), ensure_ascii=False), quote=True)
        cls = 'clay' + (' flip' if e.get('flip') else '')
        return f'<div id="{eid}" class="abs {cls}" style="{st}" data-art="{e["art"]}" data-opt="{opt}"></div>'
    if t == 'stk':
        st += f"font-size:{e['fs']}px;background:{e['bg']};color:{e['fg']};"
        return f'<div id="{eid}" class="abs sticker" style="{st}">{e["text"]}</div>'
    if t == 'txt':
        st += f"font-size:{e['fs']}px;color:{e['fg']};"
        return f'<div id="{eid}" class="abs bigtxt" style="{st}">{e["text"]}</div>'
    if t == 'bub':
        st += f"font-size:{e['fs']}px;"
        return f'<div id="{eid}" class="abs bubble" style="{st}">{e["text"]}</div>'
    if t == 'box':
        return f'<div id="{eid}" class="abs report boxx" style="{st}">{e["html"]}</div>'
    if t == 'tex':
        st += f"font-size:{e['fs']}px;color:{e['fg']};"
        return f'<div id="{eid}" class="abs tex{' texbox' if e.get('box') else ''}" style="{st}">{TEXCACHE[e['latex']]}</div>'
    if t == 'dyn':
        return f'<div id="{eid}" class="abs dyn" style="{st}"></div>'
    raise ValueError(t)


TEXCACHE = {}
def tex_prepare(V):
    """Render every TEX(...) in the spec with KaTeX (node) once."""
    import subprocess
    found = []
    def walk(o):
        if isinstance(o, dict):
            if o.get('t') == 'tex': found.append(o['latex'])
            for v in o.values(): walk(v)
        elif isinstance(o, (list, tuple)):
            for v in o: walk(v)
    walk(V)
    todo = [x for x in dict.fromkeys(found) if x not in TEXCACHE]
    if not todo: return
    js = ("const k=require('katex');const a=JSON.parse(require('fs').readFileSync(0,'utf8'));"
          "process.stdout.write(JSON.stringify(a.map(x=>k.renderToString(x,{throwOnError:true,output:'html'}))))")
    out = subprocess.run(['node', '-e', js], input=json.dumps(todo), capture_output=True, text=True, cwd=str(COMMON), check=True).stdout
    TEXCACHE.update(zip(todo, json.loads(out)))


def render_els(beats, last, extra_end=None):
    """beats: list of (cue_or_dict, [els]). Returns (html, BEATS json)."""
    out_html, els, bl = [], [], []
    for bi, (b, items) in enumerate(beats):
        if isinstance(b, str): b = {'cue': b}
        bl.append({'start': b.get('start', [b['cue']]), 'end': b.get('end', [])})
        for n, e in enumerate(items):
            eid = e.get('id') or f"e{bi}_{n}"
            out_html.append(el_html(e, eid))
            rt = {k: e[k] for k in RUNTIME if k in e}
            rt.update(id=eid, beat=bi, n=n)
            if e.get('keep'): rt['to'] = 'inf'
            if 'k' not in rt: rt['k'] = 'up' if e['t'] == 'art' else 'pop'
            els.append(rt)
    return '\n  '.join(out_html), {'beats': bl, 'els': els, 'last': last}


HEAD = '''<!doctype html>
<html lang="zh-HK">
<head>
<meta charset="utf-8">
<title>{title}</title>
<link rel="stylesheet" href="../shared/style.css">
<link rel="stylesheet" href="../shared/kit.css">
<link rel="stylesheet" href="../shared/katex/katex.min.css">
<style>{css}</style>
</head>
<body data-scene="{sid}">
<div id="stage" style="--bg:{bg};--wipe:{wipe}">
'''
TAIL = '''
</div>
<script src="../timings.js"></script>
<script src="../shared/chars.js"></script>
<script src="../shared/chars2.js"></script>
<script src="../shared/physics.js"></script>
<script src="../shared/engine.js"></script>
<script>window.BEATS = {beats};</script>
<script src="../shared/beats.js"></script>
<script>{js}</script>
</body>
</html>
'''
ACT_COLORS = [('#8FD99A', '#3FAE6B', '#2B7A4B'), ('#FF9C8F', '#E2483D', '#A3271F'), ('#9DB6FF', '#4A6FD8', '#2C4594')]


def deco(d):
    """background decoration presets"""
    parts = []
    if 'ground' in d: parts.append('<div class="ground"></div>')
    if 'ground2' in d: parts.append('<div class="ground" style="background:radial-gradient(ellipse at 50% 0%,#F2D9A8 0%,#D9B47A 60%,#B88E52 100%)"></div>')
    if 'floor' in d: parts.append('<div class="abs" style="left:0;right:0;top:1300px;height:620px;background:linear-gradient(180deg,#C9A27A,#A8805A)"></div>')
    if 'water' in d: parts.append('<div class="abs" style="left:0;right:0;top:1180px;height:740px;background:linear-gradient(180deg,#6FC0F0,#3F8FD0)"></div>')
    if 'rays' in d: parts.append('<div id="rays" class="abs" data-art="rays" style="left:-420px;top:-300px;width:1920px;height:1920px"></div>')
    if 'clouds' in d: parts.append('<div id="cl1" class="abs clay" data-art="cloud" style="left:40px;top:280px;width:280px"></div><div id="cl2" class="abs clay" data-art="cloud" style="left:780px;top:330px;width:230px"></div>')
    if 'stars' in d: parts.append(''.join(f'<div class="abs twk" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;border-radius:50%;background:#fff"></div>'
                                          for x, y, s in [(80, 300, 8), (240, 420, 6), (520, 290, 10), (700, 470, 7), (930, 320, 9), (860, 600, 6), (130, 640, 7), (400, 560, 5)]))
    return '\n  '.join(parts)

DECO_JS = '''
window.extra = function (t, C) {
  const r = document.getElementById('rays'); if (r) U.apply(r, { r: t * 8 });
  const a = document.getElementById('cl1'), b = document.getElementById('cl2');
  if (a) U.apply(a, { x: (t * 14) % 1200 - 100, o: .9 }); if (b) U.apply(b, { x: -((t * 10) % 1100) + 200, o: .9 });
  document.querySelectorAll('.twk').forEach((s, i) => s.style.opacity = .4 + .6 * Math.abs(Math.sin(t * 1.5 + i)));
  %EXTRA%
};'''


def card_html(c):
    rows = []
    for r in c['rows']:
        if isinstance(r, tuple):
            rows.append(f'<div class="row"><span class="k">{r[0]}</span>{r[1]}</div>')
        elif r.startswith('>'):
            rows.append(f'<div class="row sub">{r[1:]}</div>')
        else:
            rows.append(f'<div class="row">{r}</div>')
    return f'''<div id="card"><div class="pin">截圖溫書</div><div class="hd">{c['hd']}</div><div class="bd">{''.join(rows)}</div></div>'''


CN = '一二三四五六'
def act_scene(V, i, act):
    sid = f"s{i}"
    label = act.get('label', f"第{CN[i - 1]}部分")
    title = f"{label}：{act['tag']}｜一條片睇明{V['title']}"
    body = deco(act.get('deco', ['ground', 'clouds']))
    has_card = 'card' in act
    els_html, beats = render_els(act['beats'], 'card-0.05' if has_card else 'inf', None)
    cue_ids = [c['id'] for c in act['cues']]
    qids = [c['id'] for c in act['cues'] if 'quote' in c]
    if qids:   # quote-aware boundaries
        qid = qids[0]; qi = cue_ids.index(qid)
        cis = [cue_ids.index(b if isinstance(b, str) else b['cue']) for b, _ in act['beats']]
        for k, b in enumerate(beats['beats']):
            prev = cis[k - 1] if k else -1
            nxt = cis[k + 1] if k + 1 < len(cis) else 99
            if cis[k] > qi and prev <= qi: b['start'] = b['start'] + [f"{qid}.e+0.7"]
            if cis[k] < qi and nxt >= qi: b['end'] = b['end'] + [f"{qid}.s-0.4"]
    html = HEAD.format(title=title, css=act.get('css', ''), sid=sid, bg=act['bg'], wipe=act.get('wipe', '#2B2140'))
    html += f"""  {body}
  {els_html}
  <div id="tag"><b>{label}</b><span>{act['tag']}</span></div>
  {'<div id="quote"><div class="seal">' + act.get('seal', '定義') + '</div><div class="src">' + act.get('src', V['src']) + '</div></div>' if qids else ''}
  {card_html(act['card']) if has_card else ''}
  <div id="sub"></div>
  <div id="wipe"></div>"""
    html += TAIL.format(beats=json.dumps(beats, ensure_ascii=False), js=DECO_JS.replace('%EXTRA%', act.get('js', '')))
    return html


def opening_scene(V):
    O = V['opening']
    acts = V['acts']
    n = len(acts)
    size = {1: 330, 2: 320, 3: 290, 4: 230}[n]
    gap = (1000 - n * size) / max(1, n - 1) if n > 1 else 0
    def actname(a):
        t = a.get('short', a['tag'])
        base = size / 290
        fs = {1: 120, 2: 96, 3: 70, 4: 56}.get(len(t), 46) * base
        return t, int(fs)
    els_html, beats = render_els(O['beats'], 'c-0.15')
    l2 = f"《{V['title']}》"
    l2fs = O.get('title_fs', 104 if len(l2) <= 7 else max(56, int(980 / len(l2))))
    cfs = min(150, int(860 / max(1, len(l2))))
    circles = ''.join(f"""<div id="a{k + 1}" class="abs act" style="left:{int(40 + k * (size + gap)) if n > 1 else 375}px;top:{720 + (290 - size) // 2}px;width:{size}px;height:{size}px;background:radial-gradient(circle at 35% 30%,{c[0]},{c[1]} 55%,{c[2]})"><small>{a.get('label', '第' + CN[k] + '部分')}</small><b style="font-size:{actname(a)[1]}px">{actname(a)[0]}</b></div>"""
                      for k, (a, c) in enumerate(zip(acts, ACT_COLORS4)))
    css = f"""#ttl {{ left: 0; right: 0; top: 320px; text-align: center; }}
  #ttl .l1 {{ font-family: HKBlack; font-size: 120px; color: #2B2140; }}
  #ttl .l2 {{ font-family: HKSerif; font-size: {l2fs}px; color: #E2483D; text-shadow: 0 8px 0 #2B2140, 0 18px 26px rgba(40,30,80,.3); line-height: 1.15; }}
  #dse {{ left: 640px; top: 230px; font-size: 46px; background: #E2483D; color: #fff; }}
  .act {{ border-radius: 50%; border: 8px solid #2B2140; box-shadow: 0 12px 0 #2B2140, 0 24px 30px rgba(40,30,80,.28);
         display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; text-align: center; }}
  .act small {{ font-family: HKBlack; font-size: 34px; }}
  .act b {{ font-family: HKSerif; font-weight: normal; line-height: 1.1; padding: 0 16px; }}
  #cover {{ position: absolute; inset: 0; z-index: 90; background: {O['bg']}; }}
  #cover .cv {{ position: absolute; left: 70px; right: 70px; top: 360px; height: 980px; border-radius: 56px; background: linear-gradient(160deg,#FFFFFF,#FFF6D6);
               border: 10px solid #2B2140; box-shadow: 0 18px 0 #2B2140, 0 34px 40px rgba(40,30,80,.3); text-align: center; }}
  #cover .ch {{ display: inline-block; margin-top: 80px; font-family: HKBlack; font-size: 52px; color: #fff; background: #4A6FD8; border: 6px solid #2B2140; border-radius: 999px; padding: 6px 34px; }}
  #cover .c1 {{ font-family: HKBlack; font-size: 112px; color: #2B2140; margin-top: 60px; }}
  #cover .c2 {{ font-family: HKSerif; font-size: {cfs}px; color: #E2483D; text-shadow: 0 8px 0 #2B2140; line-height: 1.15; margin: 20px 40px 0; }}
  #cover .c3 {{ font-family: HKBold; font-size: 50px; color: #5A5170; margin-top: 64px; }}
  #cover .bdg {{ position: absolute; right: 60px; top: 280px; font-size: 54px; background: #E2483D; color: #fff; transform: rotate(6deg); }}
  #cover .chips {{ display: flex; justify-content: center; gap: 22px; margin-top: 60px; }}
  #cover .chips span {{ font-family: HKBlack; font-size: 52px; color: #fff; border: 6px solid #2B2140; border-radius: 26px; padding: 10px 26px; box-shadow: 0 8px 0 #2B2140; }}
  {O.get('css', '')}"""
    html = HEAD.format(title=f"開場｜一條片睇明{V['title']}", css=css, sid='s0', bg=O['bg'], wipe='#2B2140')
    html += f"""  {deco(O.get('deco', ['rays', 'ground']))}
  {els_html}
  <div id="ttl" class="abs"><div class="l1">{O.get('l1', '一條片睇明')}</div><div class="l2">{l2}</div></div>
  <div id="dse" class="abs sticker">{V.get('badge', '溫書短片')}</div>
  {circles}
  <div id="cover"><div class="cv"><div class="ch">{V.get('src', '')}</div><div class="c1">一條片睇明</div><div class="c2">《{V['title']}》</div>
    <div class="chips">{''.join(f'<span style="background:{c[1]}">{a.get("short", a["tag"])}</span>' for a, c in zip(acts, ACT_COLORS4))}</div>
    <div class="c3">{O.get('cover_sub', V.get('cover_sub', '90 秒溫晒重點'))}</div></div><div class="abs sticker bdg">{V.get('badge', '溫書短片')}</div></div>
  <div id="sub"></div>"""
    js = """
const _x = window.extra;
window.extra = function (t, C) { _x(t, C); const { $, vis, bob, p } = U;
  const cv = $('#cover'), kq = p(t, C.a.s - 0.15, 0.45); cv.style.opacity = 1 - kq; cv.style.transform = `scale(${1 + kq * 0.08})`; cv.style.visibility = kq >= 1 ? 'hidden' : 'visible';
  vis($('#ttl'), t, C.c.s - 0.1, Infinity, { kind: 'zoom', dur: 0.5 });
  vis($('#dse'), t, C.c.s + 0.3, Infinity, { kind: 'slam', r: 7, dur: 0.35 });
  document.querySelectorAll('.act').forEach((el, i) => vis(el, t, C.c.s + 0.4 + i * 0.22, Infinity, { kind: 'pop', y: bob(t, 1.5, 8, i) }));
};"""
    html += TAIL.format(beats=json.dumps(beats, ensure_ascii=False), js=DECO_JS.replace('%EXTRA%', '') + js)
    return html


ACT_COLORS4 = ACT_COLORS + [('#FFD27A', '#F2A600', '#B37A00')]

def ending_scene(V, sid):
    E = V['ending']
    n = len(E['rows'])
    rh, step, top = {2: (260, 300, 520), 3: (240, 270, 500), 4: (200, 220, 480)}[n]
    rows = ''.join(f"""<div id="r{k + 1}" class="abs row3" style="top:{top + k * step}px;height:{rh}px"><div class="no" style="background:radial-gradient(circle at 35% 30%,{c[0]},{c[1]} 55%,{c[2]})">{k + 1}</div><div><div class="hd">{r[0]}</div><div class="dt">{r[1]}</div></div></div>"""
                   for k, (r, c) in enumerate(zip(E['rows'], ACT_COLORS4)))
    els_html, beats = render_els([('a', [dict(e, keep=True) for e in E['els']])], 'inf')
    fh = top + (n - 1) * step + rh - 470 + 60
    css = """#ttl { left: 40px; top: 300px; font-size: 84px; background: #2B2140; color: #FFD84D; }
  #ttl small { font-size: %dpx; color: #fff; margin-left: 18px; }
  .row3 { left: 50px; width: 980px; background: linear-gradient(160deg,#FFFFFF,#F3EEFF); border: 7px solid #2B2140; border-radius: 36px;
          box-shadow: 0 12px 0 #2B2140, 0 22px 30px rgba(40,30,80,.25); display: flex; align-items: center; padding: 0 30px; gap: 30px; z-index: 20; }
  .row3 .no { flex: none; width: %dpx; height: %dpx; border-radius: 50%%; color: #fff; border: 7px solid #2B2140;
              display: flex; align-items: center; justify-content: center; font-family: HKBlack; font-size: %dpx; }
  .row3 .hd { font-family: HKBlack; font-size: %dpx; line-height: 1.2; }
  .row3 .hd em { font-style: normal; color: #E2483D; }
  .row3 .dt { font-family: HKBold; font-size: %dpx; color: #5A5170; margin-top: 8px; }
  .row3 .dt .katex { font-size: 1.05em; }
  #cap { left: 470px; top: 190px; font-size: 54px; background: #E2483D; color: #fff; z-index: 45; }
  #frame { left: 30px; top: 470px; width: 1020px; height: %dpx; z-index: 44; }
  #flash { position: absolute; inset: 0; background: #fff; z-index: 80; opacity: 0; }""" % (
        36 if len(V['title']) <= 8 else 30, 150 if n < 4 else 120, 150 if n < 4 else 120, 96 if n < 4 else 76, 54 if n < 4 else 48, 38 if n < 4 else 34, fh)
    html = HEAD.format(title=f"結尾：{n} 點總結｜一條片睇明{V['title']}", css=css, sid=sid, bg='linear-gradient(180deg,#FFE27A 0%,#FFF4C9 100%)', wipe='#E2483D')
    html += f"""  {deco(['rays'])}
  <div id="ttl" class="abs sticker">{E.get('head', f'{n} 點總結')}<small>一條片睇明《{V['title']}》</small></div>
  {rows}
  <svg id="frame" class="abs" viewBox="0 0 1020 {fh}"><g fill="none" stroke="#E2483D" stroke-width="16" stroke-linecap="round">
    <path d="M10 110 L10 10 L110 10"/><path d="M910 10 L1010 10 L1010 110"/><path d="M10 {fh - 110} L10 {fh - 10} L110 {fh - 10}"/><path d="M910 {fh - 10} L1010 {fh - 10} L1010 {fh - 110}"/></g></svg>
  <div id="cap" class="abs sticker">Screen cap 呢頁！</div>
  {els_html}
  <div id="sub"></div>
  <div id="flash"></div>
  <div id="wipe"></div>"""
    js = """
const _x = window.extra;
window.extra = function (t, C) { _x(t, C); const { $, vis, bob, p } = U;
  vis($('#ttl'), t, C.a.s - 0.1, Infinity, { kind: 'slam', r: -2, dur: 0.35 });
  document.querySelectorAll('.row3').forEach((el, i) => { const c = C['p' + (i + 1)]; vis(el, t, c.s - 0.05, Infinity, { kind: 'left', dur: 0.45, r: [-1, 1, -1, 1][i] }); });
  vis($('#cap'), t, C.z.s, Infinity, { kind: 'slam', r: 6, dur: 0.35, s: 1 + Math.max(0, Math.sin(t * 6)) * 0.05 });
  vis($('#frame'), t, C.z.word('Screen') + 0.3, Infinity, { kind: 'zoom', s: 1 + bob(t, 1.5, 0.008) });
  const f = p(t, C.hold.s, 0.45); $('#flash').style.opacity = f > 0 && f < 1 ? (1 - f) * 0.9 : 0;
};"""
    html += TAIL.format(beats=json.dumps(beats, ensure_ascii=False), js=DECO_JS.replace('%EXTRA%', '') + js)
    return html


PHY_SAY = {'≈': '大約', '×': '乘', '⁻¹': '', }
def env_get(k, default=None):
    f = COMMON / '.env'
    if f.exists():
        for line in f.read_text(encoding='utf-8').splitlines():
            if '=' in line and not line.lstrip().startswith('#'):
                a, b = line.split('=', 1)
                if a.strip() == k and b.strip(): return b.strip()
    return os.environ.get(k, default)


def narration(V):
    N = {'tts': V.get('tts', env_get('TTS_ENGINE', 'minimax')), 'fps': 30, 'gap': 0.25}
    if V.get('voice'): N['voice'] = V['voice']
    sc = [{'id': 's0', 'file': '00_opening.html', 'lead': 0.2, 'tail': 0.3,
           'cues': [{'id': 'cover', 'hold': V['opening'].get('cover_hold', 1.8)}] + V['opening']['cues']}]
    for i, a in enumerate(V['acts'], 1):
        cues = list(a['cues']) + ([{'id': 'card', 'hold': 2.8, 'ding': True}] if 'card' in a else [])
        sc.append({'id': f's{i}', 'file': f"0{i}_{a['file']}.html", 'lead': 0.5, 'tail': 0.25, 'cues': cues})
    E = V['ending']; k = len(V['acts']) + 1
    sc.append({'id': f's{k}', 'file': f'0{k}_ending.html', 'lead': 0.5, 'tail': 0.2,
               'cues': [{'id': 'a', 'text': E.get('say_head', f"總結{CN[len(E['rows']) - 1]}點：")}] + [dict(id=f'p{j + 1}', **({'text': p} if isinstance(p, str) else p)) for j, p in enumerate(E['say'])] +
                       [{'id': 'z', 'text': E.get('z', 'Screen cap 咗佢，考試用得著！')}, {'id': 'hold', 'hold': 2.5, 'ding': True}]})
    N['scenes'] = sc
    N['say_map'] = dict(V.get('say_map', {}))
    return N


def main(spec):
    ns = {'A': A, 'PER': PER, 'S': S, 'TX': TX, 'BX': BX, 'BUB': BUB, 'TEX': TEX, 'DYN': DYN, 'G': G, 'D': D}
    sys.path.insert(0, str(Path(__file__).resolve().parent)); import elec; ns.update({k: getattr(elec, k) for k in dir(elec) if not k.startswith('_')})
    exec(Path(spec).read_text(encoding='utf-8'), ns)
    V = ns['V']
    tex_prepare(V)
    ALL.mkdir(parents=True, exist_ok=True)
    d = ALL / V['slug']
    sc = d / 'scenes'
    if sc.exists(): shutil.rmtree(sc)
    sc.mkdir(parents=True)
    for f in ('build.py', 'check.py'):
        shutil.copy(COMMON / f, d / f)
    for link in ('shared', 'fonts'):
        if (d / link).is_symlink() or not (d / link).exists():
            try:
                if not (d / link).exists(): os.symlink(COMMON / link, d / link, target_is_directory=True)
            except OSError:                       # Windows 冇開發人員模式就唔俾 symlink → 改為複製
                shutil.copytree(COMMON / link, d / link, dirs_exist_ok=True)
        elif not (d / link).is_symlink():
            shutil.copytree(COMMON / link, d / link, dirs_exist_ok=True)
    env = COMMON / '.env'
    if env.exists() and not (d / '.env').exists():
        shutil.copy(env, d / '.env'); os.chmod(d / '.env', 0o600)
    (d / 'narration.json').write_text(json.dumps(narration(V), ensure_ascii=False, indent=1), encoding='utf-8')
    (sc / '00_opening.html').write_text(opening_scene(V), encoding='utf-8')
    for i, a in enumerate(V['acts'], 1):
        (sc / f"0{i}_{a['file']}.html").write_text(act_scene(V, i, a), encoding='utf-8')
    k = len(V['acts']) + 1
    (sc / f'0{k}_ending.html').write_text(ending_scene(V, f's{k}'), encoding='utf-8')
    print('generated', d)


if __name__ == '__main__':
    for s in sys.argv[1:]:
        main(s)
