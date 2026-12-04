// Data-driven scene animation: window.BEATS (from gen.py) → window.update(t, C).
// Time expressions: "a" (cue a start), "a.e" (end), "a@word" (when word is spoken), with +/-offset.
(function () {
  function T(e, C, def) {
    if (e === undefined || e === null) return def;
    if (typeof e === 'number') return e;
    if (e === 'inf') return Infinity;
    const m = String(e).match(/^([A-Za-z0-9]+)(?:@(.+?))?(?:\.(s|e))?([+-]\d*\.?\d+)?$/);
    if (!m) { console.log('bad time', e); return def; }
    const c = C[m[1]];
    if (!c) { console.log('no cue', m[1]); return def; }
    const v = m[2] ? c.word(m[2]) : (m[3] === 'e' ? c.e : c.s);
    return v + (m[4] ? parseFloat(m[4]) : 0);
  }
  let plan = null;
  function build(C) {
    const B = window.BEATS;
    const bs = B.beats.map(b => Math.max(...b.start.map(x => T(x, C, 0))));
    const be = B.beats.map((b, i) => {
      const nxt = i + 1 < B.beats.length ? bs[i + 1] - 0.05 : T(B.last, C, Infinity);
      return Math.min(nxt, ...b.end.map(x => T(x, C, Infinity)));
    });
    plan = B.els.map(e => {
      const el = document.getElementById(e.id);
      const i = e.beat;
      const at = T(e.at, C, (i >= 0 ? bs[i] : 0) + (e.n || 0) * 0.1);
      const to = e.to === 'inf' ? Infinity : T(e.to, C, i >= 0 ? be[i] : Infinity);
      const sw = (e.sw || []).map(([te, sel, v]) => {
        const nodes = [...el.querySelectorAll(sel)];
        return { t: T(te, C, 0), nodes, v, d: nodes.map(n => n.style.opacity === '' ? '1' : n.style.opacity) };
      });
      const mv = (e.mv || []).map(([dx, dy, te, dur]) => ({ dx, dy, t: T(te, C, at), dur: dur || 0.8 }));
      const dr = e.draw ? [...el.querySelectorAll('.dr')] : [];
      return { e, el, at, to, sw, mv, dr, arm: e.arm ? el.querySelector(e.arm) : null };
    });
  }
  window.update = function (t, C) {
    if (!plan) build(C);
    const { vis, bob, p, Ease } = U;
    plan.forEach((P, idx) => {
      const e = P.e, ms = e.m || [];
      let x = 0, y = 0, r = e.r || 0, s = e.s || 1;
      for (const m of ms) {
        if (m === 'bob') y += bob(t, 1.2, 6, idx);
        else if (m === 'float') y += bob(t, 0.7, 14, idx);
        else if (m === 'shake') x += Math.sin(t * 50) * 5;
        else if (m === 'spin') r += t * 120;
        else if (m === 'slowspin') r += t * 20;
        else if (m === 'sway') r += bob(t, 1, 5, idx);
        else if (m === 'pulse') s *= 1 + Math.max(0, Math.sin(t * 6)) * 0.06;
        else if (m === 'jump') y -= Math.abs(Math.sin(t * 4 + idx)) * 30;
        else if (m === 'drift') x += ((t * 40) % 1400) - 300;
        else if (m === 'fall') { const k = ((t - P.at) * 0.35 + idx * 0.37) % 1; y += k * 900; r += k * 200; }
        else if (m === 'flow') x += -((t * 120) % 360);
      }
      for (const M of P.mv) { const k = Ease.inOut(p(t, M.t, M.dur)); x += M.dx * k; y += M.dy * k; }
      vis(P.el, t, P.at, P.to, { kind: e.k || 'pop', dur: e.dur, out: e.out, outKind: e.ok, x, y, r, s });
      for (const S of P.sw) S.nodes.forEach((n, j) => { n.style.opacity = t >= S.t ? S.v : S.d[j]; });
      if (e.dyn && window.PHY && t >= P.at - 0.5 && t < P.to + 0.5) PHY.dyn[e.dyn](P.el, Math.max(0, t - P.at - (e.dynDelay || 0)), e.dopt || {});
      if (P.dr.length) { const k = Ease.inOut(p(t, P.at + (e.drawDelay || 0.2), e.draw)); P.dr.forEach(d => { d.style.strokeDasharray = d.getAttribute('stroke-dasharray') && k >= 1 ? '' : '1 1'; d.style.strokeDashoffset = String(1 - k); }); }
      if (P.arm) P.arm.style.transform = `rotate(${e.armA !== undefined ? e.armA : bob(t, 1.6, 12, idx)}deg)`;
    });
    if (window.extra) window.extra(t, C);
  };
})();
