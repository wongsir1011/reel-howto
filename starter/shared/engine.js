// Tiny deterministic animation engine.
// Every frame is a pure function of t (seconds since scene start): window.renderAt(t).
// Scene files define window.update(t, C) and use the helpers in window.U.
(function () {
  const Q = new URLSearchParams(location.search);
  const RENDER = Q.has('render');
  const SCENE = document.body.dataset.scene;
  const TM = (window.TIMINGS && window.TIMINGS.scenes[SCENE]) || null;
  if (!TM) document.body.insertAdjacentHTML('afterbegin',
    '<p style="color:#fff;font:24px sans-serif">timings.js 冇呢幕資料：請先行 python build.py --estimate --no-render</p>');

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const Ease = {
    outBack: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    outCubic: x => 1 - Math.pow(1 - x, 3),
    inCubic: x => x * x * x,
    inOut: x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    outElastic: x => x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI) / 3) + 1,
  };
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  function apply(el, { o = 1, x = 0, y = 0, s = 1, r = 0 } = {}) {
    if (!el) return;
    el.style.opacity = o;
    el.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
    el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`;
  }

  // Show `el` between tin and tout with an entrance/exit. Returns entrance progress (0..1).
  // opt: kind (pop|up|down|left|right|fade|slam|zoom), dur, out, x, y, s, r (base offsets)
  function vis(el, t, tin, tout = Infinity, opt = {}) {
    if (!el) return 0;
    const kind = opt.kind || 'pop', dur = opt.dur ?? 0.45, od = opt.out ?? 0.3;
    if (t < tin || t >= tout + od) { apply(el, { o: 0 }); return 0; }
    const k = clamp((t - tin) / dur), m = clamp((t - tout) / od);
    let x = opt.x || 0, y = opt.y || 0, s = opt.s ?? 1, r = opt.r || 0, o = 1;
    const eb = Ease.outBack(k), ec = Ease.outCubic(k);
    switch (kind) {
      case 'pop': s *= 0.2 + 0.8 * eb; o = clamp(k * 3); break;
      case 'zoom': s *= 0.6 + 0.4 * eb; o = clamp(k * 2); break;
      case 'slam': s *= 1 + 1.4 * (1 - Ease.outCubic(k)); o = clamp(k * 4); r += (1 - ec) * -12; break;
      case 'up': y += (1 - ec) * 160; o = clamp(k * 2); break;
      case 'down': y -= (1 - ec) * 160; o = clamp(k * 2); break;
      case 'left': x += (1 - ec) * 700; o = clamp(k * 2); break;
      case 'right': x -= (1 - ec) * 700; o = clamp(k * 2); break;
      case 'fade': o = ec; break;
    }
    if (m > 0) {
      o *= 1 - m;
      if (opt.outKind === 'up') y -= Ease.inCubic(m) * 200;
      else if (opt.outKind === 'down') y += Ease.inCubic(m) * 300;
      else if (opt.outKind === 'left') x -= Ease.inCubic(m) * 900;
      else s *= 1 - 0.2 * m;
    }
    apply(el, { o, x, y, s, r });
    return k;
  }

  const bob = (t, speed = 2, amp = 8, ph = 0) => Math.sin(t * speed * Math.PI + ph) * amp;
  const p = (t, a, d) => clamp((t - a) / d);

  // Cue helpers
  const C = {};
  if (TM) for (const [id, c] of Object.entries(TM.cues)) {
    C[id] = Object.assign({}, c, {
      at(f = 0) { return c.s + (c.e - c.s) * f; },
      // time when `word` starts being spoken (char-proportional estimate)
      word(w, lead = 0.1) {
        const txt = c.text || '';
        const i = txt.indexOf(w);
        if (i < 0) return c.s;
        const wt = s => s.length + 1.6 * (s.match(/[，。！？：；、]/g) || []).length;
        return c.s + (c.e - c.s) * wt(txt.slice(0, i)) / Math.max(1, wt(txt)) - lead;
      },
    });
  }

  // ---------------------------------------------------- generic layers
  const wipe = $('#wipe'), tag = $('#tag'), sub = $('#sub'), quote = $('#quote'), card = $('#card');
  let subSpan = null, quoteLines = [];
  if (sub) { sub.innerHTML = '<span></span>'; subSpan = sub.firstChild; }
  if (quote && TM) {
    const qid = Object.keys(TM.quotes)[0];
    const items = qid ? TM.quotes[qid] : [];
    const box = document.createElement('div');
    box.className = 'lines';
    items.forEach(it => {
      const d = document.createElement('span');
      d.className = 'ln'; d.textContent = it.text; box.appendChild(d);
      quoteLines.push({ el: d, ...it });
    });
    quote.appendChild(box);
    quote._cue = qid ? C[qid] : null;
  }

  function generic(t) {
    if (wipe) {
      const k = Ease.inOut(p(t, 0.05, 0.45));
      wipe.style.transform = `translateY(${-k * 1960}px)`;
      wipe.style.visibility = k >= 1 ? 'hidden' : 'visible';
    }
    if (tag) vis(tag, t, 0.25, Infinity, { kind: 'pop', dur: 0.5 });

    // subtitles
    if (subSpan && TM) {
      const subs = TM.subs;
      let cur = null, i = 0;
      for (; i < subs.length; i++) {
        const sb = subs[i], nx = subs[i + 1];
        const end = nx && nx.s - sb.e < 0.5 ? nx.s : sb.e + 0.25;
        if (t >= sb.s && t < end) { cur = sb; break; }
      }
      if (cur) {
        if (subSpan.textContent !== cur.text) subSpan.textContent = cur.text;
        const k = Ease.outBack(p(t, cur.s, 0.18));
        apply(sub, { o: 1, s: 0.88 + 0.12 * k });
      } else apply(sub, { o: 0 });
    }

    // quote panel
    if (quote && quote._cue) {
      const qc = quote._cue;
      const tout = window.QUOTE_OUT !== undefined ? window.QUOTE_OUT : qc.e + 0.8;
      vis(quote, t, qc.s - 0.35, tout, { kind: 'zoom', dur: 0.45 });
      quoteLines.forEach((L, i) => {
        const k = p(t, L.s - 0.08, 0.3);
        L.el.style.opacity = k;
        L.el.style.transform = `translateY(${(1 - Ease.outCubic(k)) * 30}px)`;
        const nx = quoteLines[i + 1];
        L.el.classList.toggle('now', t >= L.s && t < (nx ? nx.s : L.e + 0.3));
      });
    }

    // key card
    if (card) {
      const cc = C.card || C.hold;
      if (cc) vis(card, t, cc.s, Infinity, { kind: 'pop', dur: 0.55 });
    }
  }

  window.renderAt = function (t) {
    window.T = t;
    generic(t);
    if (window.update) window.update(t, C);
  };

  window.U = { clamp, Ease, $, $$, apply, vis, bob, p, C, RENDER, SCENE, TM };

  // mount SVG art: <div data-art="zhuge" data-opt='{"variant":"hr"}'>
  function mountArt() {
    $$('[data-art]').forEach(el => {
      const fn = window.ART[el.dataset.art];
      const opt = el.dataset.opt ? JSON.parse(el.dataset.opt) : undefined;
      el.innerHTML = fn(opt);
      el.classList.add('abs');
    });
  }

  async function boot() {
    mountArt();
    if (window.setup) window.setup(C);
    try {
      await Promise.all(['HKBlack', 'HKBold', 'HKSerif'].map(f => document.fonts.load(`40px ${f}`, '出師表')));
      await document.fonts.ready;
    } catch (e) { /* ignore */ }
    window.renderAt(0);
    window.__ready = true;
    if (!RENDER && TM) preview();
  }

  function preview() {
    document.body.classList.add('preview');
    const stage = $('#stage');
    const fit = () => {
      const s = Math.min(innerWidth / 1080, innerHeight / 1920);
      stage.style.transform = `scale(${s})`;
      stage.style.margin = `${(1920 * s - 1920) / 2}px ${(1080 * s - 1080) / 2}px`;
    };
    fit(); addEventListener('resize', fit);
    let start = performance.now();
    document.addEventListener('click', () => { start = performance.now(); });
    const loop = now => {
      const t = ((now - start) / 1000) % (TM.duration + 1);
      window.renderAt(Math.min(t, TM.duration));
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
