// Physics drawing kit: static SVG art (window.ART.*) + per-frame dynamic elements (window.PHY.dyn.*).
// Everything is computed from real equations so diagrams stay physically correct.
(function () {
  const INK = '#2B2140';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${o.font || 'HKBold'}" font-size="${o.fs || 30}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'middle'}"${o.extra || ''}>${esc(s)}</text>`;
  const arrowHead = (x, y, ang, size, color) => {
    const a = ang * Math.PI / 180, s = size;
    const p1 = [x - s * Math.cos(a - 0.45), y - s * Math.sin(a - 0.45)], p2 = [x - s * Math.cos(a + 0.45), y - s * Math.sin(a + 0.45)];
    return `<path d="M${x} ${y} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]}Z" fill="${color}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  };

  // ------------------------------------------------------------ graph
  // opt: {w,h,x:[min,max],y:[min,max],xl,yl,xt:[ticks],yt:[ticks],grid,curves:[{pts|fn,color,w,dash,label}],
  //       fill:[{pts,color,op}], pts:[{x,y,label,color}], guides:[{x,y}]}  (data coordinates)
  function graphParts(o) {
    const W = o.w || 760, H = o.h || 560, L = 90, R = 40, T = 30, B = 80;
    const [x0, x1] = o.x || [0, 10], [y0, y1] = o.y || [0, 10];
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - T - B);
    const pathOf = pts => pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
    const sample = (fn, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, fn(x)]; });
    let s = o.bare ? '' : `<rect x="0" y="0" width="${W}" height="${H}" rx="28" fill="#FFFDF4" stroke="${INK}" stroke-width="6"/>`;
    if (o.grid !== false && !o.bare) {
      (o.xt || []).forEach(v => s += `<path d="M${X(v)} ${Y(y0)} L${X(v)} ${Y(y1)}" stroke="#E4DCF0" stroke-width="2"/>`);
      (o.yt || []).forEach(v => s += `<path d="M${X(x0)} ${Y(v)} L${X(x1)} ${Y(v)}" stroke="#E4DCF0" stroke-width="2"/>`);
    }
    (o.fill || []).forEach(f => s += `<path class="fl" d="${pathOf(f.pts)}Z" fill="${f.color || '#FFD84D'}" opacity="${f.op || .55}"/>`);
    // axes (y axis through x=max(x0,0), x axis through y=0 if in range)
    const ax = Y(Math.max(y0, Math.min(0, y1)));
    if (!o.bare) s += `<path d="M${X(x0)} ${ax} L${X(x1) + 10} ${ax}" stroke="${INK}" stroke-width="5"/>` + arrowHead(X(x1) + 24, ax, 0, 22, INK);
    if (!o.bare) s += `<path d="M${X(x0)} ${Y(y0)} L${X(x0)} ${Y(y1) - 10}" stroke="${INK}" stroke-width="5"/>` + arrowHead(X(x0), Y(y1) - 24, -90, 22, INK);
    if (!o.bare) (o.xt || []).forEach(v => s += txt(X(v), ax + 36, v, { fs: 26 }));
    if (!o.bare) (o.yt || []).forEach(v => s += txt(X(x0) - 14, Y(v) + 9, v, { fs: 26, anchor: 'end' }));
    (o.labels || []).forEach(l => s += txt(X(l.x), Y(l.y), l.text, { fs: l.fs || 34, font: 'HKBlack', fill: l.color || INK, extra: ' stroke="#fff" stroke-width="8" paint-order="stroke"' }));
    if (o.bare) { } else if (o.xl) s += txt(W - R - 4, ax - 16, o.xl, { fs: 28, anchor: 'end', font: 'HKBlack' });
    if (o.yl && !o.bare) s += txt(X(x0) + 14, Y(y1) + 6, o.yl, { fs: 28, anchor: 'start', font: 'HKBlack' });
    (o.guides || []).forEach(g => s += `<path d="M${X(g.x)} ${ax} L${X(g.x)} ${Y(g.y)} L${X(x0)} ${Y(g.y)}" fill="none" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/>`);
    (o.curves || []).forEach((c, i) => {
      const pts = c.pts || sample(new Function('x', 'return ' + c.fn));
      s += `<path class="dr" pathLength="1" d="${pathOf(pts)}" fill="none" stroke="${c.color || ['#E2483D', '#4A6FD8', '#3FAE6B'][i % 3]}" stroke-width="${c.w || 8}" stroke-linecap="round" stroke-linejoin="round"${c.dash ? ' stroke-dasharray="16 12"' : ''}/>`;
      if (c.label) { const p = pts[pts.length - 1]; s += txt(X(p[0]) - 10, Y(p[1]) - 18, c.label, { fs: 28, anchor: 'end', fill: c.color || '#E2483D', font: 'HKBlack' }); }
    });
    (o.pts || []).forEach(p => s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="11" fill="${p.color || '#FFD84D'}" stroke="${INK}" stroke-width="4"/>` + (p.label ? txt(X(p.x) + 16, Y(p.y) - 16, p.label, { fs: 28, anchor: 'start', font: 'HKBlack' }) : ''));
    return { W, H, X, Y, s, pathOf };
  }
  const graph = (o = {}) => { const g = graphParts(o); return `<svg viewBox="0 0 ${g.W} ${g.H}" xmlns="http://www.w3.org/2000/svg">${g.s}</svg>`; };

  // ------------------------------------------------------------ arrow (vector)
  // opt: {len, color, label, w, labelPos:'above'|'below'}   (point it with element r)
  const arrow = (o = {}) => {
    const L = o.len || 300, w = o.w || 22, c = o.color || '#E2483D';
    return `<svg viewBox="0 -60 ${L + 20} 120" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <path d="M8 0 L${L - 30} 0" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round"/>
      <path d="M8 0 L${L - 30} 0" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>
      <path d="M${L - 48} ${-w * 1.5} L${L + 6} 0 L${L - 48} ${w * 1.5}Z" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${o.label ? txt(L / 2, o.labelPos === 'below' ? 56 : -26, o.label, { fs: o.fs || 40, font: 'HKBlack', fill: c, extra: ' stroke="#fff" stroke-width="8" paint-order="stroke"' }) : ''}</svg>`;
  };

  // ------------------------------------------------------------ lens ray diagram (thin lens, real geometry)
  // opt: {kind:'convex'|'concave', f, u, h, w, H}  pixel units; object on the left at distance u
  const lens = (o = {}) => {
    const W = o.w || 900, Hh = o.H || 520, cx = W / 2, cy = Hh / 2, f = o.f || 150, u = o.u || 300, h = o.h || 90;
    const fs = o.kind === 'concave' ? -f : f;
    const v = 1 / (1 / fs - 1 / u);              // real-is-positive convention: 1/f = 1/u + 1/v
    const m = -v / u, hi = m * h;                // image height (negative = inverted)
    const ox = cx - u, ix = cx + v;
    let s = `<rect x="0" y="0" width="${W}" height="${Hh}" rx="28" fill="#FFFDF4" stroke="${INK}" stroke-width="6"/>`;
    s += `<path d="M20 ${cy} L${W - 20} ${cy}" stroke="#8E96A8" stroke-width="3"/>`;
    s += o.kind === 'concave'
      ? `<path d="M${cx - 16} ${cy - 200} Q${cx + 2} ${cy} ${cx - 16} ${cy + 200} L${cx + 16} ${cy + 200} Q${cx - 2} ${cy} ${cx + 16} ${cy - 200}Z" fill="#BFE6FF" stroke="${INK}" stroke-width="4"/>`
      : `<path d="M${cx} ${cy - 200} Q${cx + 34} ${cy} ${cx} ${cy + 200} Q${cx - 34} ${cy} ${cx} ${cy - 200}Z" fill="#BFE6FF" stroke="${INK}" stroke-width="4"/>`;
    const LF = o.fs || 38;
    [cx - f, cx + f].forEach(x => s += `<circle cx="${x}" cy="${cy}" r="9" fill="${INK}"/>` + txt(x, cy + 46, 'F', { fs: LF, font: 'HKBlack' }));
    if (o.f2) [cx - 2 * f, cx + 2 * f].forEach(x => { if (x > 10 && x < W - 10) s += `<circle cx="${x}" cy="${cy}" r="9" fill="#8E96A8"/>` + txt(x, cy + 46, '2F', { fs: LF - 4, font: 'HKBlack', fill: '#5A5F73' }); });
    const arr = (x, y0, hh, c, dash) => `<path d="M${x} ${y0} L${x} ${y0 - hh}" stroke="${c}" stroke-width="10"${dash ? ' stroke-dasharray="14 10"' : ''}/>` + arrowHead(x, y0 - hh, hh > 0 ? -90 : 90, 26, c);
    s += arr(ox, cy, h, '#E2483D', false) + txt(ox, cy - h - 22, '物', { fs: LF, font: 'HKBlack', fill: '#E2483D', extra: ' stroke="#fff" stroke-width="8" paint-order="stroke"' });
    const ray = (pts, dash) => `<path class="dr" pathLength="1" d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#F2A600" stroke-width="${o.rw || 6}"${dash ? ' stroke-dasharray="12 10"' : ''}/>`;
    const tipY = cy - h, iy = cy - hi, far = W - 30, noImg = !isFinite(v) || Math.abs(u - fs) < 1e-6;
    // clip a ray end so it stays inside the box vertically
    const clipEnd = (x0, y0, slope, xe) => { let ye = y0 + slope * (xe - x0); if (ye < 14) { xe = x0 + (14 - y0) / slope; ye = 14; } else if (ye > Hh - 14) { xe = x0 + (Hh - 14 - y0) / slope; ye = Hh - 14; } return [xe, ye]; };
    // ray 1: parallel to axis, then through/away from focus
    const slope1 = (cy - tipY) / fs;            // after lens: passes (cx+fs, cy)
    s += ray([[ox, tipY], [cx, tipY], clipEnd(cx, tipY, slope1, far)]);
    // ray 2: through optical centre, undeviated
    const slope2 = (cy - tipY) / (cx - ox);
    s += ray([[ox, tipY], clipEnd(ox, tipY, slope2, far)]);
    // ray 3 (convex, object outside F): through near focus, then parallel to axis
    if (o.ray3 && o.kind !== 'concave' && u > f + 1e-6) { const s3 = (cy - tipY) / (cx - f - ox), y3 = tipY + s3 * (cx - ox); s += ray([[ox, tipY], [cx, y3], [far, y3]]); }
    if (!noImg) {
      if (v < 0) s += ray([[cx, tipY], [ix, iy]], true) + ray([[ox, tipY], [ix, iy]], true);   // virtual image: dashed back-extensions
      s += arr(ix, cy, hi, '#4A6FD8', v < 0) + txt(ix, hi > 0 ? cy - hi - 22 : cy - hi + 52, '像', { fs: LF, font: 'HKBlack', fill: '#4A6FD8', extra: ' stroke="#fff" stroke-width="8" paint-order="stroke"' });
    }
    return `<svg viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  };

  // ------------------------------------------------------------ circuit (rectangular loop with components)
  // opt: {w,h, comps:[{type:'cell'|'resistor'|'bulb'|'switch'|'ammeter'|'voltmeter', side:'top'|'bottom'|'left'|'right', at:0..1, label}]}
  const COMP = {
    cell: l => `<path d="M-14 -40 L-14 40" stroke="${INK}" stroke-width="8"/><path d="M14 -22 L14 22" stroke="${INK}" stroke-width="14"/>` + (l ? txt(0, -56, l, { fs: 30, font: 'HKBlack' }) : ''),
    resistor: l => `<rect x="-55" y="-22" width="110" height="44" fill="#FFFDF4" stroke="${INK}" stroke-width="7"/>` + (l ? txt(0, -38, l, { fs: 30, font: 'HKBlack' }) : ''),
    bulb: l => `<circle r="36" fill="#FFF3A0" stroke="${INK}" stroke-width="7"/><path d="M-25 -25 L25 25 M25 -25 L-25 25" stroke="${INK}" stroke-width="6"/>` + (l ? txt(0, -50, l, { fs: 30, font: 'HKBlack' }) : ''),
    switch: l => `<circle cx="-40" cy="0" r="8" fill="${INK}"/><circle cx="40" cy="0" r="8" fill="${INK}"/><path d="M-40 0 L32 -34" stroke="${INK}" stroke-width="7"/>` + (l ? txt(0, -48, l, { fs: 30, font: 'HKBlack' }) : ''),
    ammeter: l => `<circle r="36" fill="#FFFDF4" stroke="${INK}" stroke-width="7"/>` + txt(0, 13, 'A', { fs: 40, font: 'HKBlack' }) + (l ? txt(0, -50, l, { fs: 30, font: 'HKBlack' }) : ''),
    voltmeter: l => `<circle r="36" fill="#FFFDF4" stroke="${INK}" stroke-width="7"/>` + txt(0, 13, 'V', { fs: 40, font: 'HKBlack' }) + (l ? txt(0, -50, l, { fs: 30, font: 'HKBlack' }) : ''),
  };
  const circuit = (o = {}) => {
    const W = o.w || 760, H = o.h || 520, m = 70;
    const pos = c => {
      const k = c.at === undefined ? .5 : c.at;
      return c.side === 'bottom' ? [m + k * (W - 2 * m), H - m, 0] : c.side === 'left' ? [m, m + k * (H - 2 * m), 90]
        : c.side === 'right' ? [W - m, m + k * (H - 2 * m), 90] : [m + k * (W - 2 * m), m, 0];
    };
    let s = `<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    (o.comps || []).forEach(c => {
      const [x, y, r] = pos(c);
      s += `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-62" y="-14" width="124" height="28" fill="#FFFDF4" stroke="none"/>${COMP[c.type](r ? '' : c.label)}</g>`;
      if (r && c.label) s += txt(c.side === 'left' ? x - 60 : x + 60, y + 10, c.label, { fs: 30, font: 'HKBlack', anchor: c.side === 'left' ? 'end' : 'start' });
    });
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  };

  // ------------------------------------------------------------ simple clay objects
  const crate = (o = {}) => `<svg viewBox="0 0 220 200" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="200" height="180" rx="18" fill="${o.color || '#E0A55E'}" stroke="${INK}" stroke-width="7"/>
      <path d="M10 70 L210 70 M10 130 L210 130" stroke="${INK}" stroke-opacity=".35" stroke-width="5"/>${txt(110, 118, o.text || '2 kg', { fs: o.fs || 46, font: 'HKBlack' })}</svg>`;
  const ball = (o = {}) => `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><circle cx="60" cy="60" r="52" fill="${o.color || '#E2483D'}" stroke="${INK}" stroke-width="7"/><ellipse cx="42" cy="40" rx="16" ry="10" fill="#fff" opacity=".6"/></svg>`;
  const car = (o = {}) => `<svg viewBox="0 0 360 200" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 130 L20 95 Q30 70 80 66 L120 30 Q140 18 200 18 L250 22 Q280 26 300 66 L330 74 Q346 80 346 100 L346 130Z" fill="${o.color || '#4A6FD8'}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M134 40 L196 34 L196 66 L112 66Z M212 34 L246 36 Q262 42 276 66 L212 66Z" fill="#BFE6FF" stroke="${INK}" stroke-width="5"/>
      <circle class="wh" cx="95" cy="138" r="36" fill="#3B3F52" stroke="${INK}" stroke-width="6"/><circle cx="95" cy="138" r="13" fill="#C9C9D6"/>
      <circle class="wh" cx="275" cy="138" r="36" fill="#3B3F52" stroke="${INK}" stroke-width="6"/><circle cx="275" cy="138" r="13" fill="#C9C9D6"/></svg>`;
  const atom = (o = {}) => `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
      ${[0, 60, 120].map(a => `<ellipse cx="150" cy="150" rx="130" ry="46" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="4" transform="rotate(${a} 150 150)"/>`).join('')}
      ${[[140, 140, '#E2483D'], [160, 145, '#8E96A8'], [148, 162, '#E2483D'], [158, 128, '#8E96A8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}" stroke="${INK}" stroke-width="4"/>`).join('')}
      ${[[280, 150], [85, 37], [85, 263]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#4A6FD8" stroke="${INK}" stroke-width="4"/>`).join('')}</svg>`;
  const magnet = (o = {}) => `<svg viewBox="0 0 320 120" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="150" height="100" rx="10" fill="#E2483D" stroke="${INK}" stroke-width="7"/>
      <rect x="160" y="10" width="150" height="100" rx="10" fill="#4A6FD8" stroke="${INK}" stroke-width="7"/>${txt(85, 78, 'N', { fs: 60, font: 'HKBlack', fill: '#fff' })}${txt(235, 78, 'S', { fs: 60, font: 'HKBlack', fill: '#fff' })}</svg>`;
  const thermo = (o = {}) => `<svg viewBox="0 0 120 420" xmlns="http://www.w3.org/2000/svg"><rect x="38" y="10" width="44" height="330" rx="22" fill="#FFFDF4" stroke="${INK}" stroke-width="7"/>
      <rect class="lvl" x="50" y="${330 - (o.level || .5) * 300}" width="20" height="${(o.level || .5) * 300 + 20}" fill="#E2483D"/><circle cx="60" cy="360" r="46" fill="#E2483D" stroke="${INK}" stroke-width="7"/></svg>`;
  const beaker = (o = {}) => `<svg viewBox="0 0 300 320" xmlns="http://www.w3.org/2000/svg"><path d="M40 20 L40 290 Q40 306 56 306 L244 306 Q260 306 260 290 L260 20" fill="#FFFFFF" fill-opacity=".5" stroke="${INK}" stroke-width="7"/>
      <path d="M46 ${306 - (o.level || .6) * 280} L254 ${306 - (o.level || .6) * 280} L254 290 Q254 300 244 300 L56 300 Q46 300 46 290Z" fill="${o.color || '#7FC8F8'}" opacity=".85"/>${o.text ? txt(150, 230, o.text, { fs: 40, font: 'HKBlack' }) : ''}</svg>`;
  const planet = (o = {}) => `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg"><circle cx="150" cy="150" r="130" fill="${o.color || '#4FA3E0'}" stroke="${INK}" stroke-width="7"/>
      <path d="M70 110 Q110 80 140 110 Q160 150 120 170 Q80 170 70 110Z M180 170 Q220 150 240 190 Q220 240 180 220Z" fill="#6CC28A" stroke="${INK}" stroke-width="4"/><ellipse cx="100" cy="80" rx="34" ry="18" fill="#fff" opacity=".5"/></svg>`;

  // Hong Kong double-decker bus (side view, facing right) and a lorry (facing right)
  const bus = (o = {}) => {
    const c = o.color || '#E2483D';
    const win = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="70" rx="12" fill="#BFE6FF" stroke="${INK}" stroke-width="5"/>`;
    return `<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">
      <rect x="12" y="20" width="612" height="340" rx="40" fill="${c}" stroke="${INK}" stroke-width="8"/>
      <rect x="12" y="188" width="612" height="34" fill="#FFF3D6" stroke="${INK}" stroke-width="5"/>
      ${[40, 170, 300, 430].map(x => win(x, 60, 110)).join('')}<rect x="552" y="60" width="62" height="96" rx="14" fill="#BFE6FF" stroke="${INK}" stroke-width="5"/>
      ${[40, 170, 300].map(x => win(x, 246, 110)).join('')}<rect x="440" y="240" width="76" height="114" rx="8" fill="#BFE6FF" stroke="${INK}" stroke-width="5"/>
      <rect x="540" y="246" width="74" height="86" rx="14" fill="#BFE6FF" stroke="${INK}" stroke-width="5"/>
      <circle cx="130" cy="362" r="46" fill="#3B3F52" stroke="${INK}" stroke-width="7"/><circle cx="130" cy="362" r="16" fill="#C9C9D6"/>
      <circle cx="500" cy="362" r="46" fill="#3B3F52" stroke="${INK}" stroke-width="7"/><circle cx="500" cy="362" r="16" fill="#C9C9D6"/>
      <ellipse cx="160" cy="44" rx="80" ry="10" fill="#fff" opacity=".35"/></svg>`;
  };
  const truck = (o = {}) => `<svg viewBox="0 0 520 280" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="20" width="320" height="200" rx="16" fill="${o.box || '#F2A600'}" stroke="${INK}" stroke-width="8"/>
      <path d="M340 70 L430 70 Q470 74 492 130 L506 150 L506 220 L340 220Z" fill="${o.color || '#3FAE6B'}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M362 90 L424 90 Q448 96 462 140 L362 140Z" fill="#BFE6FF" stroke="${INK}" stroke-width="5"/>
      ${[90, 230, 430].map(x => `<circle cx="${x}" cy="226" r="40" fill="#3B3F52" stroke="${INK}" stroke-width="7"/><circle cx="${x}" cy="226" r="14" fill="#C9C9D6"/>`).join('')}
      ${o.text ? txt(170, 142, o.text, { fs: 64, font: 'HKBlack' }) : ''}</svg>`;

  // ------------------------------------------------------------ free-form vector / force diagram (pixel coords, y down)
  // opt: {w,h,bare, items:[
  //   {t:'arrow', a:[x,y], b:[x,y], color, w, label, lp:[dx,dy], fs, dash}
  //   {t:'line', pts:[[x,y]..], color, w, dash, fill, close}
  //   {t:'text', x, y, text, fs, color, anchor}
  //   {t:'arc', c:[x,y], r, a0, a1, color, label, lp:[dx,dy]}      (degrees, 0 = +x, counter-clockwise on screen)
  //   {t:'box', c:[x,y], w, h, rot, color, text, fs}               (clay crate centred at c, rotated rot deg)
  //   {t:'dot', c:[x,y], r, color, label, lp}]}
  const diagram = (o = {}) => {
    const W = o.w || 900, H = o.h || 600;
    let s = o.bare ? '' : `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="28" fill="#FFFDF4" stroke="${INK}" stroke-width="6"/>`;
    const lab = (x, y, t, c, fs, anchor) => { const light = /^#(fff|ffffff)$/i.test(c || ''); return txt(x, y, t, { fs: fs || 34, font: 'HKBlack', fill: c || INK, anchor: anchor || 'middle', extra: ` stroke="${light ? INK : '#fff'}" stroke-width="${light ? 5 : 8}" paint-order="stroke"` }); };
    (o.items || []).forEach(it => {
      const c = it.color || '#E2483D';
      if (it.t === 'arrow') {
        const [x1, y1] = it.a, [x2, y2] = it.b, w = it.w || 10, L = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1);
        const hs = Math.min(w * 3.2, L * 0.45), ex = x2 - Math.cos(ang) * hs * 0.8, ey = y2 - Math.sin(ang) * hs * 0.8;
        if (!it.dash) s += `<path d="M${x1} ${y1} L${ex} ${ey}" stroke="${INK}" stroke-width="${w + 6}" stroke-linecap="round"/>`;
        s += `<path d="M${x1} ${y1} L${ex} ${ey}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${it.dash ? ' stroke-dasharray="16 12"' : ''}/>`;
        s += arrowHead(x2, y2, ang * 180 / Math.PI, hs, c);
        if (it.label) { const [dx, dy] = it.lp || [0, -24]; s += lab((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, it.label, c, it.fs); }
      } else if (it.t === 'line') {
        const d = it.pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (it.close ? 'Z' : '');
        s += `<path d="${d}" fill="${it.fill || 'none'}" stroke="${it.color || INK}" stroke-width="${it.w || 6}" stroke-linejoin="round" stroke-linecap="round"${it.dash ? ' stroke-dasharray="14 10"' : ''}/>`;
      } else if (it.t === 'text') {
        s += lab(it.x, it.y, it.text, it.color, it.fs, it.anchor);
      } else if (it.t === 'arc') {
        const [cx, cy] = it.c, r = it.r || 60, a0 = (it.a0 || 0) * Math.PI / 180, a1 = (it.a1 || 30) * Math.PI / 180;
        const P = a => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
        const [sx, sy] = P(a0), [ex2, ey2] = P(a1);
        s += `<path d="M${sx} ${sy} A${r} ${r} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 > a0 ? 0 : 1} ${ex2} ${ey2}" fill="none" stroke="${it.color || INK}" stroke-width="5"/>`;
        if (it.label) { const am = (a0 + a1) / 2, [dx, dy] = it.lp || [0, 0]; s += lab(cx + (r + 34) * Math.cos(am) + dx, cy - (r + 34) * Math.sin(am) + 12 + dy, it.label, it.color, it.fs || 32); }
      } else if (it.t === 'box') {
        const [cx, cy] = it.c, bw = it.w || 160, bh = it.h || 120;
        s += `<g transform="translate(${cx} ${cy}) rotate(${-(it.rot || 0)})"><rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="14" fill="${it.color || '#E0A55E'}" stroke="${INK}" stroke-width="6"/>
          <path d="M${-bw / 2} ${-bh / 6} L${bw / 2} ${-bh / 6} M${-bw / 2} ${bh / 6} L${bw / 2} ${bh / 6}" stroke="${INK}" stroke-opacity=".3" stroke-width="4"/>${it.text ? txt(0, (it.fs || 40) * 0.36, it.text, { fs: it.fs || 40, font: 'HKBlack' }) : ''}</g>`;
      } else if (it.t === 'dot') {
        const [cx, cy] = it.c;
        s += `<circle cx="${cx}" cy="${cy}" r="${it.r || 12}" fill="${it.color || '#FFD84D'}" stroke="${INK}" stroke-width="5"/>`;
        if (it.label) { const [dx, dy] = it.lp || [0, -26]; s += lab(cx + dx, cy + dy, it.label, INK, it.fs); }
      }
    });
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${s}</svg>`;
  };

  window.ART = Object.assign(window.ART || {}, { graph, arrow, lens, circuit, crate, ball, car, atom, magnet, thermo, beaker, planet, diagram, bus, truck });

  // ------------------------------------------------------------ dynamic (per-frame) elements
  // Each fn(el, tl, opt) receives local time tl = t - at (≥0) and must be deterministic.
  const dyn = {};
  // travelling sine wave: {w,h,A,lambda,f,color,dots}
  dyn.wave = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 300, A = o.A || 80, lam = o.lambda || 300, f = o.f || 0.5, cy = H / 2;
    let d = '';
    for (let x = 0; x <= W; x += 6) d += (x ? 'L' : 'M') + x + ' ' + (cy - A * Math.sin(2 * Math.PI * (x / lam - f * tl))).toFixed(1);
    const dots = (o.dots || []).map(x => `<circle cx="${x}" cy="${(cy - A * Math.sin(2 * Math.PI * (x / lam - f * tl))).toFixed(1)}" r="14" fill="#FFD84D" stroke="${INK}" stroke-width="4"/>`).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><path d="M0 ${cy} L${W} ${cy}" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/>
      <path d="${d}" fill="none" stroke="${o.color || '#4A6FD8'}" stroke-width="9" stroke-linecap="round"/>${dots}</svg>`;
  };
  // projectile: {u, angle(deg), g, scale(px per m), w, h, slow, h0}
  dyn.projectile = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 600, g = o.g || 9.81, k = o.scale || 30, a = (o.angle || 45) * Math.PI / 180;
    const ux = o.u * Math.cos(a), uy = o.u * Math.sin(a), h0 = o.h0 || 0;
    const tf = (uy + Math.sqrt(uy * uy + 2 * g * h0)) / g;
    const tt = Math.min(tl / (o.slow || 1), tf);
    const P = t => [60 + ux * t * k, H - 60 - (h0 + uy * t - g * t * t / 2) * k];
    let d = '';
    for (let i = 0; i <= 60; i++) { const [x, y] = P(tt * i / 60); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    const [bx, by] = P(tt);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><path d="M20 ${H - 60} L${W - 20} ${H - 60}" stroke="${INK}" stroke-width="6"/>
      <path d="${d}" fill="none" stroke="#E2483D" stroke-width="6" stroke-dasharray="14 10"/>
      ${o.vectors ? `<path d="M${bx} ${by} L${bx + ux * 4} ${by}" stroke="#4A6FD8" stroke-width="7"/><path d="M${bx} ${by} L${bx} ${by - (uy - g * tt) * 4}" stroke="#3FAE6B" stroke-width="7"/>` : ''}
      <circle cx="${bx}" cy="${by}" r="22" fill="#FFD84D" stroke="${INK}" stroke-width="6"/></svg>`;
  };
  // number counter: {from,to,dur,dp,unit,fs,color}
  dyn.counter = (el, tl, o) => {
    const k = Math.min(1, tl / (o.dur || 1.5)), e = 1 - Math.pow(1 - k, 3);
    const v = (o.from || 0) + ((o.to || 0) - (o.from || 0)) * e;
    el.textContent = v.toFixed(o.dp || 0) + (o.unit ? ' ' + o.unit : '');
  };
  // marker moving along a graph curve with guide lines: graph opt + {trace:{curve:0,dur:3}}
  dyn.graphTrace = (el, tl, o) => {
    const g = graphParts(o), c = o.curves[o.trace.curve || 0];
    const pts = c.pts;
    const k = Math.min(1, tl / (o.trace.dur || 3));
    // walk along polyline by x
    const xA = pts[0][0], xB = pts[pts.length - 1][0], x = xA + (xB - xA) * k;
    let y = pts[0][1];
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [p0, p1] = [pts[i - 1], pts[i]]; y = p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / Math.max(1e-9, p1[0] - p0[0]); break; }
    const mk = `<path d="M${g.X(x)} ${g.Y(0)} L${g.X(x)} ${g.Y(y)} L${g.X(o.x[0])} ${g.Y(y)}" fill="none" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/>
      <circle cx="${g.X(x)}" cy="${g.Y(y)}" r="14" fill="#FFD84D" stroke="${INK}" stroke-width="5"/>`;
    el.innerHTML = `<svg viewBox="0 0 ${g.W} ${g.H}" xmlns="http://www.w3.org/2000/svg">${g.s}${mk}</svg>`;
  };
  // electrons drifting round a rectangular loop: {w,h,n,speed,m}
  dyn.current = (el, tl, o) => {
    const W = o.w || 760, H = o.h || 520, m = o.m || 70, per = 2 * (W - 2 * m) + 2 * (H - 2 * m), n = o.n || 14;
    const at = s => { s = ((s % per) + per) % per; const a = W - 2 * m, b = H - 2 * m;
      return s < a ? [m + s, m] : s < a + b ? [W - m, m + s - a] : s < 2 * a + b ? [W - m - (s - a - b), H - m] : [m, H - m - (s - 2 * a - b)]; };
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${Array.from({ length: n }, (_, i) => { const [x, y] = at(i * per / n + tl * (o.speed || 80)); return `<circle cx="${x}" cy="${y}" r="10" fill="#FFD84D" stroke="${INK}" stroke-width="3"/>`; }).join('')}</svg>`;
  };
  // vertical throw from the ground: {u, g, scale(px per m), w, h, slow, vec(bool), tmax}
  //   real kinematics: y = ut − ½gt², v = u − gt; ball returns to ground at 2u/g and stays there
  dyn.vthrow = (el, tl, o) => {
    const W = o.w || 400, H = o.h || 800, g = o.g || 9.81, u = o.u || 15, k = o.scale || 40, gy = H - 50, cx = W / 2;
    const tf = 2 * u / g, tr = tl / (o.slow || 1), t = Math.min(o.loop ? tr % (tf + o.loop) : tr, tf);
    const y = u * t - g * t * t / 2, v = u - g * t, by = gy - y * k;
    const top = gy - u * u / (2 * g) * k;
    let s = `<path d="M20 ${gy} L${W - 20} ${gy}" stroke="${INK}" stroke-width="8"/>`;
    s += `<path d="M${cx - 120} ${top} L${cx + 120} ${top}" stroke="#8E96A8" stroke-width="4" stroke-dasharray="12 10"/>` + txt(cx + 128, top + 10, `H`, { fs: 34, font: 'HKBlack', anchor: 'start' });
    s += `<circle cx="${cx}" cy="${by - 26}" r="26" fill="#FFD84D" stroke="${INK}" stroke-width="6"/>`;
    if (o.vec) {
      const L = v * 9;   // velocity arrow (px per m/s)
      if (Math.abs(L) > 14) s += `<path d="M${cx + 50} ${by - 26} L${cx + 50} ${by - 26 - L}" stroke="#3FAE6B" stroke-width="10" stroke-linecap="round"/>` + arrowHead(cx + 50, by - 26 - L - (L > 0 ? 12 : -12), L > 0 ? -90 : 90, 24, '#3FAE6B') + txt(cx + 74, by - 20 - L / 2, 'v', { fs: 36, font: 'HKBlack', fill: '#3FAE6B', anchor: 'start' });
      s += `<path d="M${cx - 50} ${by - 26} L${cx - 50} ${by + 40}" stroke="#E2483D" stroke-width="10" stroke-linecap="round"/>` + arrowHead(cx - 50, by + 52, 90, 24, '#E2483D') + txt(cx - 74, by + 26, 'g', { fs: 36, font: 'HKBlack', fill: '#E2483D', anchor: 'end' });
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${s}</svg>`;
  };
  // runner going once round an oval track (trail drawn): {w,h,dur,color}
  dyn.track = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 500, cx = W / 2, cy = H / 2, rx = W / 2 - 60, ry = H / 2 - 60, k = Math.min(1, tl / (o.dur || 3));
    const P = a => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    const a0 = Math.PI / 2;       // start at bottom centre
    let d = '';
    for (let i = 0; i <= 80; i++) { const [x, y] = P(a0 - 2 * Math.PI * k * i / 80); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    const [bx, by] = P(a0 - 2 * Math.PI * k), [sx, sy] = P(a0);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <ellipse cx="${cx}" cy="${cy}" rx="${rx + 40}" ry="${ry + 40}" fill="#E36B4F" stroke="${INK}" stroke-width="6"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 40}" ry="${ry - 40}" fill="#6CC28A" stroke="${INK}" stroke-width="6"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/>
      <path d="M${sx} ${sy - 44} L${sx} ${sy + 44}" stroke="#fff" stroke-width="10"/>
      <path d="${d}" fill="none" stroke="${o.color || '#FFD84D'}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="${bx}" cy="${by}" r="24" fill="#4A6FD8" stroke="${INK}" stroke-width="6"/></svg>`;
  };
  const svgWrap = (W, H, s) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${s}</svg>`;
  const vArrow = (x1, y1, x2, y2, c, w = 9) => {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 10) return '';
    const ang = Math.atan2(y2 - y1, x2 - x1), hs = Math.min(w * 3, L * 0.5);
    return `<path d="M${x1} ${y1} L${x2 - Math.cos(ang) * hs * 0.8} ${y2 - Math.sin(ang) * hs * 0.8}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` + arrowHead(x2, y2, ang * 180 / Math.PI, hs, c);
  };
  const lbl = (x, y, t, c, fs = 34) => txt(x, y, t, { fs, font: 'HKBlack', fill: c || INK, extra: ' stroke="#fff" stroke-width="8" paint-order="stroke"' });

  // horizontal throw from height h0 (m) at u (m/s); optional simultaneous drop, strobe dots, v components
  //   {w,h,h0,u,scale(px/m),slow,drop,vec,strobe(dt s),loop(pause s)}  — x = ut, y = h0 − ½gt² (real)
  dyn.hthrow = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 900, g = 9.81, k = o.scale || 35, h0 = o.h0 || 20, u = o.u || 5;
    const gy = H - 40, x0 = 150, tf = Math.sqrt(2 * h0 / g), tr = tl / (o.slow || 1);
    const t = Math.min(o.loop ? tr % (tf + o.loop) : tr, tf);
    const P = tt => [x0 + u * tt * k, gy - (h0 - g * tt * tt / 2) * k];
    let s = `<rect x="20" y="${gy - h0 * k}" width="${x0 - 20}" height="${h0 * k}" fill="#C9C3D9" stroke="${INK}" stroke-width="6"/>`;
    for (let yy = gy - h0 * k + 40; yy < gy - 20; yy += 70) s += `<rect x="45" y="${yy}" width="30" height="34" fill="#BFE6FF" stroke="${INK}" stroke-width="3"/><rect x="95" y="${yy}" width="30" height="34" fill="#BFE6FF" stroke="${INK}" stroke-width="3"/>`;
    s += `<path d="M10 ${gy} L${W - 10} ${gy}" stroke="${INK}" stroke-width="8"/>`;
    let d = ''; for (let i = 0; i <= 50; i++) { const [x, y] = P(t * i / 50); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="#E2483D" stroke-width="5" stroke-dasharray="12 9"/>`;
    if (o.strobe) for (let ts = o.strobe; ts < t; ts += o.strobe) {
      const [x, y] = P(ts); s += `<circle cx="${x}" cy="${y}" r="10" fill="#FFD84D" opacity=".6"/>`;
      if (o.drop) s += `<circle cx="${x0 - 30}" cy="${y}" r="10" fill="#8ED1FC" opacity=".6"/><path d="M${x0 - 30} ${y} L${x} ${y}" stroke="#8E96A8" stroke-width="2" stroke-dasharray="6 6"/>`;
    }
    const [bx, by] = P(t);
    if (o.drop) s += `<circle cx="${x0 - 30}" cy="${by}" r="20" fill="#8ED1FC" stroke="${INK}" stroke-width="5"/>`;
    s += `<circle cx="${bx}" cy="${by}" r="20" fill="#FFD84D" stroke="${INK}" stroke-width="5"/>`;
    if (o.vec) { const c = o.vk || 9; s += vArrow(bx, by, bx + u * c, by, '#4A6FD8') + vArrow(bx, by, bx, by + g * t * c, '#3FAE6B'); }
    el.innerHTML = svgWrap(W, H, s);
  };

  // 1-D collision on a track: {w,h, m1,m2, u1,u2, v1,v2, tc, slow, kind:'ball'|'cart', stick, loop, scale(px per m/s·s)}
  //   positions follow the given velocities before/after tc (velocities from momentum conservation in the spec)
  dyn.collide = (el, tl, o) => {
    const W = o.w || 960, H = o.h || 360, k = o.scale || 90, tc = o.tc || 1.6, tr = tl / (o.slow || 1);
    const T = o.loop ? tr % (tc + 3 + o.loop) : tr, cart = o.kind === 'cart';
    const r1 = cart ? 110 + 15 * o.m1 : 70 + 10 * o.m1, r2 = cart ? 110 + 15 * o.m2 : 70 + 10 * o.m2;
    const xc = W * (o.xc || 0.45), gy = H - 60;
    const x1 = T < tc ? xc - r1 - (tc - T) * o.u1 * k : xc - r1 + (T - tc) * o.v1 * k;
    const x2 = T < tc ? xc + r2 + (T - tc) * (o.u2 || 0) * k : xc + r2 + (T - tc) * o.v2 * k;
    const body = (x, r, m, c) => cart
      ? `<rect x="${x - r}" y="${gy - 110}" width="${2 * r}" height="90" rx="14" fill="${c}" stroke="${INK}" stroke-width="6"/>
         <circle cx="${x - r * 0.55}" cy="${gy - 14}" r="16" fill="#3B3F52" stroke="${INK}" stroke-width="5"/><circle cx="${x + r * 0.55}" cy="${gy - 14}" r="16" fill="#3B3F52" stroke="${INK}" stroke-width="5"/>
         ${txt(x, gy - 52, m + ' kg', { fs: 44, font: 'HKBlack' })}`
      : `<circle cx="${x}" cy="${gy - r}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="6"/>${txt(x, gy - r + 14, m + ' kg', { fs: 38, font: 'HKBlack' })}`;
    const vy = cart ? gy - 150 : gy - Math.max(r1, r2) * 2 - 40;
    const vtag = (x, v) => Math.abs(v) < 1e-9 ? lbl(x, vy, '靜止', '#8E96A8', 40) : lbl(x, vy, (v < 0 ? '← ' : '') + Math.abs(v) + ' m s⁻¹' + (v > 0 ? ' →' : ''), '#E2483D', 42);
    const after = T >= tc;
    let s = `<path d="M10 ${gy} L${W - 10} ${gy}" stroke="${INK}" stroke-width="8"/>`;
    s += body(x1, r1, o.m1, '#4A6FD8') + body(x2, r2, o.m2, '#F2A600');
    if (after && o.stick) s += vtag((x1 + x2) / 2, o.v1);
    else s += vtag(x1, after ? o.v1 : o.u1) + vtag(x2, after ? o.v2 : (o.u2 || 0));
    if (after && T - tc < 0.35) s += `<g opacity="${1 - (T - tc) / 0.35}">${[0, 60, 120, 180, 240, 300].map(a => `<path d="M${xc + 30 * Math.cos(a * Math.PI / 180)} ${gy - 60 + 30 * Math.sin(a * Math.PI / 180)} L${xc + 60 * Math.cos(a * Math.PI / 180)} ${gy - 60 + 60 * Math.sin(a * Math.PI / 180)}" stroke="#FFD84D" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>`;
    el.innerHTML = svgWrap(W, H, s);
  };

  // uniform circular motion (top view): {w,h, R(px), v(m/s), r(m), slow, vel, acc, string, cut(s), ghosts, loop}
  //   angle = (v/r)·t (real ω); after `cut` the ball leaves along the tangent at speed v
  dyn.circle = (el, tl, o) => {
    const W = o.w || 800, H = o.h || 800, cx = W / 2, cy = H / 2, R = o.R || 280, w = o.v / o.r, tr = tl / (o.slow || 1);
    const ppm = R / o.r;                                       // px per metre
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8E96A8" stroke-width="4" stroke-dasharray="14 12"/><circle cx="${cx}" cy="${cy}" r="12" fill="${INK}"/>`;
    const pos = th => [cx + R * Math.cos(th), cy - R * Math.sin(th)];
    const tan = th => [-Math.sin(th), -Math.cos(th)];         // screen-space unit tangent (counter-clockwise)
    if (o.ghosts) for (let i = 0; i < 6; i++) {
      const th = i * Math.PI / 3 + 0.3, [x, y] = pos(th), [tx, ty] = tan(th);
      s += vArrow(x, y, x + tx * 110, y + ty * 110, '#4A6FD8', 7) + `<circle cx="${x}" cy="${y}" r="16" fill="#FFD84D" stroke="${INK}" stroke-width="4" opacity=".55"/>`;
    }
    const cut = o.cut != null && tr > o.cut;
    const tUse = cut ? o.cut : tr, th = w * tUse;
    let [bx, by] = pos(th); const [tx, ty] = tan(th);
    if (cut) { const d = (tr - o.cut) * o.v * ppm; s += `<path d="M${bx} ${by} L${bx + tx * d} ${by + ty * d}" stroke="#E2483D" stroke-width="5" stroke-dasharray="12 9"/>`; bx += tx * d; by += ty * d; }
    if (o.string !== false && !cut) s += `<path d="M${cx} ${cy} L${bx} ${by}" stroke="#7A5A3A" stroke-width="6"/>`;
    if (o.vel) s += vArrow(bx, by, bx + tx * 150, by + ty * 150, '#4A6FD8') + lbl(bx + tx * 175, by + ty * 175, 'v', '#4A6FD8', 40);
    if (o.acc && !cut) { const ux = (cx - bx) / R, uy = (cy - by) / R; s += vArrow(bx, by, bx + ux * 130, by + uy * 130, '#E2483D') + lbl(bx + ux * 165, by + uy * 165 + 12, o.accLabel || 'a', '#E2483D', 36); }
    s += `<circle cx="${bx}" cy="${by}" r="26" fill="#FFD84D" stroke="${INK}" stroke-width="6"/>`;
    el.innerHTML = svgWrap(W, H, s);
  };

  // satellite in circular orbit round the Earth: {w,h, Rp (earth px), rp (orbit px), T (display s per orbit), force, rline, label}
  dyn.orbit = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 900, cx = W / 2, cy = H / 2, Rp = o.Rp || 220, rp = o.rp || 330, th = 2 * Math.PI * tl / (o.T || 6) + (o.th0 || 0);
    const sx = cx + rp * Math.cos(th), sy = cy - rp * Math.sin(th);
    let s = `<circle cx="${cx}" cy="${cy}" r="${rp}" fill="none" stroke="#8E96A8" stroke-width="4" stroke-dasharray="14 12"/>
      <circle cx="${cx}" cy="${cy}" r="${Rp}" fill="#4A8BD8" stroke="${INK}" stroke-width="7"/>
      <path d="M${cx - Rp * 0.6} ${cy - Rp * 0.3} q${Rp * 0.3} ${-Rp * 0.35} ${Rp * 0.55} ${-Rp * 0.05} q${Rp * 0.1} ${Rp * 0.35} ${-Rp * 0.2} ${Rp * 0.45} q${-Rp * 0.3} ${Rp * 0.05} ${-Rp * 0.35} ${-Rp * 0.4}z" fill="#6CC28A" stroke="${INK}" stroke-width="4"/>
      <path d="M${cx + Rp * 0.15} ${cy + Rp * 0.2} q${Rp * 0.35} ${-Rp * 0.1} ${Rp * 0.45} ${Rp * 0.25} q${-Rp * 0.1} ${Rp * 0.3} ${-Rp * 0.4} ${Rp * 0.2}z" fill="#6CC28A" stroke="${INK}" stroke-width="4"/>
      <circle cx="${cx}" cy="${cy}" r="8" fill="${INK}"/>`;
    if (o.rline) s += `<path d="M${cx} ${cy} L${sx} ${sy}" stroke="#E2483D" stroke-width="5" stroke-dasharray="10 8"/>` + lbl((cx + sx) / 2 - 20 * Math.sin(th), (cy + sy) / 2 - 20 * Math.cos(th), 'r', '#E2483D', 42);
    if (o.force) { const ux = (cx - sx) / rp, uy = (cy - sy) / rp; s += vArrow(sx, sy, sx + ux * 110, sy + uy * 110, '#E2483D'); }
    if (o.vel) s += vArrow(sx, sy, sx - Math.sin(th) * 120, sy - Math.cos(th) * 120, '#4A6FD8');
    s += `<g transform="translate(${sx} ${sy}) rotate(${-th * 180 / Math.PI})"><rect x="-14" y="-14" width="28" height="28" rx="4" fill="#E8E8F0" stroke="${INK}" stroke-width="4"/>
      <rect x="-52" y="-9" width="34" height="18" fill="#4A6FD8" stroke="${INK}" stroke-width="3"/><rect x="18" y="-9" width="34" height="18" fill="#4A6FD8" stroke="${INK}" stroke-width="3"/></g>`;
    if (o.label) s += lbl(sx, sy - 40, o.label, INK, 32);
    el.innerHTML = svgWrap(W, H, s);
  };
  // gas / solid particles in a box: {w,h,n,speed(px/s),r,seed,color,box(bool),vib(bool: vibrate about lattice),hit(bool flash wall hits)}
  //   positions are analytic (reflect off walls) so every frame is deterministic
  dyn.particles = (el, tl, o) => {
    const W = o.w || 600, H = o.h || 600, n = o.n || 24, r = o.r || 14, sp = o.speed == null ? 160 : o.speed;
    let seed = o.seed || 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const fold = (x, lo, hi) => { const L = hi - lo, m = ((x - lo) % (2 * L) + 2 * L) % (2 * L); return lo + (m <= L ? m : 2 * L - m); };
    let s = o.box === false ? '' : `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="18" fill="${o.fill || '#FFFDF4'}" stroke="${INK}" stroke-width="8"/>`;
    const cols = Math.ceil(Math.sqrt(n * W / H)), rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      let x, y;
      if (o.vib) {
        const gx = (i % cols + 0.5) * (W - 40) / cols + 20, gy = (Math.floor(i / cols) + 0.5) * (H - 40) / rows + 20, ph = rnd() * 6.28, ph2 = rnd() * 6.28;
        const a = sp / 40; x = gx + a * Math.sin(tl * 14 + ph); y = gy + a * Math.cos(tl * 11 + ph2);
      } else {
        const x0 = r + 10 + rnd() * (W - 2 * r - 20), y0 = r + 10 + rnd() * (H - 2 * r - 20), th = rnd() * 6.283, k = 0.6 + rnd() * 0.8;
        x = fold(x0 + Math.cos(th) * sp * k * tl, r + 8, W - r - 8); y = fold(y0 + Math.sin(th) * sp * k * tl, r + 8, H - r - 8);
      }
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${o.color || '#4A8BD8'}" stroke="${INK}" stroke-width="4"/>`;
    }
    el.innerHTML = svgWrap(W, H, s);
  };
  // particle wave: a row of particles, y = A sin(2π(x/λ − f t)) for transverse; x-displacement for longitudinal
  //   {w,h,kind:'trans'|'long', n, A, lambda, f, mark(index of red particle), lines(bool rest lines), labels(bool crest/trough or C/R)}
  dyn.pwave = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 360, n = o.n || 24, A = o.A || 60, lam = o.lambda || 320, f = o.f || 0.5, cy = H / 2;
    const ph = x => 2 * Math.PI * (x / lam - f * tl), gap = (W - 60) / (n - 1);
    let s = '';
    if (o.kind === 'long') {
      for (let i = 0; i < n; i++) {
        const x0 = 30 + i * gap, x = x0 - A * Math.sin(ph(x0)), red = i === o.mark;
        if (o.lines !== false) s += `<path d="M${x0} ${cy + 70} L${x0} ${cy + 84}" stroke="#8E96A8" stroke-width="3"/>`;
        s += `<path d="M${x} ${cy - 60} L${x} ${cy + 60}" stroke="${red ? '#E2483D' : '#4A6FD8'}" stroke-width="${red ? 12 : 8}" stroke-linecap="round"/>`;
      }
      if (o.labels) {   // compression where displacement gradient most negative: −A·2π/λ·cos(ph)·(−1)… find densest spots numerically
        for (let x0 = 30; x0 < W - 30; x0 += 4) {
          const d1 = Math.cos(ph(x0)), d0 = Math.cos(ph(x0 - 4)), d2 = Math.cos(ph(x0 + 4));
          if (d1 > d0 && d1 >= d2 && d1 > 0.98) s += lbl(x0 - A * Math.sin(ph(x0)), cy - 80, '密', '#E2483D', 36);
          if (d1 < d0 && d1 <= d2 && d1 < -0.98) s += lbl(x0 - A * Math.sin(ph(x0)), cy - 80, '疏', '#2C4594', 36);
        }
      }
    } else {
      s += `<path d="M10 ${cy} L${W - 10} ${cy}" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/>`;
      let d = ''; for (let x = 10; x <= W - 10; x += 6) d += (x > 10 ? 'L' : 'M') + x + ' ' + (cy - A * Math.sin(ph(x))).toFixed(1);
      s += `<path d="${d}" fill="none" stroke="#C9D3F0" stroke-width="5"/>`;
      for (let i = 0; i < n; i++) {
        const x = 30 + i * gap, y = cy - A * Math.sin(ph(x)), red = i === o.mark;
        if (red) s += `<path d="M${x} ${cy - A - 18} L${x} ${cy + A + 18}" stroke="#E2483D" stroke-width="3" stroke-dasharray="6 6"/>`;
        s += `<circle cx="${x}" cy="${y.toFixed(1)}" r="${red ? 18 : 13}" fill="${red ? '#E2483D' : '#4A6FD8'}" stroke="${INK}" stroke-width="4"/>`;
      }
      if (o.labels) for (let x = 30; x < W - 30; x += 3) {
        const v = Math.sin(ph(x)), vp = Math.sin(ph(x - 3)), vn = Math.sin(ph(x + 3));
        if (v >= vp && v >= vn && v > 0.99) s += lbl(x, cy - A - 30, '波峰', '#E2483D', 34);
        if (v <= vp && v <= vn && v < -0.99) s += lbl(x, cy + A + 56, '波谷', '#2C4594', 34);
      }
    }
    if (o.arrow !== false) s += vArrow(W - 200, 26, W - 40, 26, '#3FAE6B', 8) + lbl(W - 260, 38, '傳播', '#2B7A4B', 30);
    el.innerHTML = svgWrap(W, H, s);
  };

  // standing wave on a string fixed at both ends: y = 2A sin(kx) cos(ωt); optional component travelling waves
  //   {w,h,A,loops(harmonic),f,parts(bool),labels(bool N/A),ghost(bool envelope)}
  dyn.standing = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 360, A = o.A || 60, m = o.loops || 1, f = o.f || 0.6, cy = H / 2, L = W - 60, x0 = 30;
    const k = Math.PI * m / L, w = 2 * Math.PI * f;
    const path = fn => { let d = ''; for (let i = 0; i <= 180; i++) { const x = L * i / 180; d += (i ? 'L' : 'M') + (x0 + x).toFixed(1) + ' ' + (cy - fn(x)).toFixed(1); } return d; };
    let s = `<path d="M${x0} ${cy} L${x0 + L} ${cy}" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/>`;
    if (o.ghost !== false) s += `<path d="${path(x => 2 * A * Math.sin(k * x))}" fill="none" stroke="#C9D3F0" stroke-width="4" stroke-dasharray="8 8"/><path d="${path(x => -2 * A * Math.sin(k * x))}" fill="none" stroke="#C9D3F0" stroke-width="4" stroke-dasharray="8 8"/>`;
    if (o.parts) {
      s += `<path d="${path(x => A * Math.sin(k * x - w * tl))}" fill="none" stroke="#E2483D" stroke-width="4" opacity=".7"/>`;
      s += `<path d="${path(x => A * Math.sin(k * x + w * tl))}" fill="none" stroke="#3FAE6B" stroke-width="4" opacity=".7"/>`;
    }
    s += `<path d="${path(x => 2 * A * Math.sin(k * x) * Math.cos(w * tl))}" fill="none" stroke="#4A6FD8" stroke-width="10" stroke-linecap="round"/>`;
    s += `<rect x="${x0 - 22}" y="${cy - 60}" width="22" height="120" fill="${INK}"/><rect x="${x0 + L}" y="${cy - 60}" width="22" height="120" fill="${INK}"/>`;
    if (o.labels) for (let j = 0; j <= m; j++) {
      const x = x0 + L * j / m; s += `<circle cx="${x}" cy="${cy}" r="12" fill="#FFD84D" stroke="${INK}" stroke-width="4"/>` + lbl(x, cy + 2 * A + 56, 'N', INK, 40);
      if (j < m) { const xa = x0 + L * (j + 0.5) / m; s += lbl(xa, cy - 2 * A - 24, 'A', '#E2483D', 40); }
    }
    el.innerHTML = svgWrap(W, H, s);
  };

  // ripple tank, top view. {w,h, mode:'plane'|'refract'|'slit'|'two', lambda(px), lambda2(px, shallow), f, gap(px), sep(px), boundary(y), marks:[{x,y,label,color}]}
  dyn.ripple = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 800, lam = o.lambda || 60, f = o.f || 0.8, ph = (f * tl) % 1;
    let s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="18" fill="#D9F0FF" stroke="${INK}" stroke-width="8"/>`;
    s += `<defs><clipPath id="rp${o.id || 0}"><rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="14"/></clipPath></defs><g clip-path="url(#rp${o.id || 0})">`;
    const line = (x1, y1, x2, y2, c = '#2C6FB5', w = 6) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const mode = o.mode || 'plane';
    if (mode === 'plane') {
      for (let y = H - (ph * lam); y > -lam; y -= lam) s += line(20, y, W - 20, y);
    } else if (mode === 'refract') {
      // waves travel up; boundary y = by; shallow region above, inclined at angle (deg): fronts bend toward normal
      const by = o.boundary || H / 2, l2 = o.lambda2 || lam * 2 / 3;
      s += `<rect x="0" y="0" width="${W}" height="${by}" fill="#A9D8F5"/>` + line(0, by, W, by, '#5A5F73', 6);
      for (let y = by + ((H - by) - ph * lam) % lam; y < H; y += lam) s += line(20, y, W - 20, y, '#2C6FB5', 8);
      for (let y = by - ph * l2; y > 0; y -= l2) s += line(20, y, W - 20, y, '#2C6FB5', 8);
    } else if (mode === 'slit') {
      // plane waves from bottom up to a barrier at y = by with a gap; circular-ish fronts beyond (amplitude spreads more for narrow gaps)
      const by = o.boundary || H * 0.55, g = o.gap || lam, cx = W / 2;
      for (let y = by + ((H - by) - ph * lam) % lam; y < H; y += lam) s += line(20, y, W - 20, y);
      const spread = Math.min(1, lam / g);       // 1 → semicircles; small → mostly straight
      for (let r = (ph * lam) % lam; r < by + 40; r += lam) {
        if (r < 4) continue;
        if (spread > 0.6) s += `<path d="M${cx - r} ${by} A${r} ${r} 0 0 1 ${cx + r} ${by}" fill="none" stroke="#2C6FB5" stroke-width="6"/>`;
        else { const half = g / 2; s += line(cx - half, by - r, cx + half, by - r) + `<path d="M${cx - half} ${by - r} q${-r * 0.35} ${r * 0.15} ${-r * 0.5} ${r * 0.5}" fill="none" stroke="#2C6FB5" stroke-width="5" opacity=".6"/><path d="M${cx + half} ${by - r} q${r * 0.35} ${r * 0.15} ${r * 0.5} ${r * 0.5}" fill="none" stroke="#2C6FB5" stroke-width="5" opacity=".6"/>`; }
      }
      s += `<rect x="0" y="${by - 10}" width="${cx - g / 2}" height="20" fill="${INK}"/><rect x="${cx + g / 2}" y="${by - 10}" width="${W - cx - g / 2}" height="20" fill="${INK}"/>`;
    } else if (mode === 'two') {
      const sep = o.sep || 200, sy = o.sy || H - 80, s1 = W / 2 - sep / 2, s2 = W / 2 + sep / 2;
      for (let r = (ph * lam) % lam; r < H * 1.6; r += lam) {
        if (r < 4) continue;
        s += `<circle cx="${s1}" cy="${sy}" r="${r}" fill="none" stroke="#2C6FB5" stroke-width="4"/><circle cx="${s2}" cy="${sy}" r="${r}" fill="none" stroke="#E2483D" stroke-width="4"/>`;
      }
      s += `<circle cx="${s1}" cy="${sy}" r="16" fill="#2C6FB5" stroke="${INK}" stroke-width="4"/><circle cx="${s2}" cy="${sy}" r="16" fill="#E2483D" stroke="${INK}" stroke-width="4"/>`;
    }
    s += '</g>';
    (o.marks || []).forEach(m => { s += `<circle cx="${m.x}" cy="${m.y}" r="16" fill="${m.color || '#FFD84D'}" stroke="${INK}" stroke-width="5"/>` + (m.label ? lbl(m.x + (m.dx || 0), m.y + (m.dy || -30), m.label, INK, 38) : ''); });
    el.innerHTML = svgWrap(W, H, s);
  };

  // refraction / total internal reflection at a horizontal boundary; denser medium below.
  //   {w,h,n1(below),n2(above),a0,a1(deg incidence),delay,dur, crit(bool show c label), lab1, lab2}
  dyn.tir = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 640, cx = W / 2, cy = o.by || H * 0.45, L = Math.min(W, H) * 0.6, n1 = o.n1 || 1.5, n2 = o.n2 || 1;
    const k = Math.max(0, Math.min(1, (tl - (o.delay || 0)) / (o.dur || 1e-6))), ia = (o.a0 + (o.a1 - o.a0) * k) * Math.PI / 180;
    const sr = n1 * Math.sin(ia) / n2, isC = o.crit && Math.abs(sr - 1) < 0.004, tirOn = sr > 1 && !isC, ra = isC ? Math.PI / 2 : (tirOn ? 0 : Math.asin(Math.min(1, sr)));
    let s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="24" fill="#FFFDF4" stroke="${INK}" stroke-width="6"/>`;
    s += `<rect x="8" y="${cy}" width="${W - 16}" height="${H - cy - 12}" rx="0" fill="#BFE6FF"/><path d="M8 ${cy} L${W - 8} ${cy}" stroke="#5A5F73" stroke-width="6"/>`;
    s += `<path d="M${cx} ${cy - L * 0.85} L${cx} ${cy + L * 0.85}" stroke="${INK}" stroke-width="4" stroke-dasharray="12 10"/>`;
    const P = (a, len, up) => [cx + Math.sin(a) * len, cy + (up ? -1 : 1) * Math.cos(a) * len];
    const [sx, sy] = [cx - Math.sin(ia) * L, cy + Math.cos(ia) * L];
    s += vArrow(sx, sy, cx, cy, '#E2483D', 10);
    const [fx, fy] = P(ia, L, false);
    s += `<g opacity="${tirOn ? 1 : 0.35}">` + vArrow(cx, cy, fx, fy, '#E2483D', tirOn ? 10 : 6) + '</g>';
    if (!tirOn) { const [rx, ry] = P(ra, L, true); s += vArrow(cx, cy, rx, ry, '#E2483D', 10); }
    const arc = (a0, a1, r, up) => { const p0 = [cx + Math.sin(a0) * r, cy + (up ? -1 : 1) * Math.cos(a0) * r], p1 = [cx + Math.sin(a1) * r, cy + (up ? -1 : 1) * Math.cos(a1) * r]; return `<path d="M${p0[0]} ${p0[1]} A${r} ${r} 0 0 ${up ? 1 : 0} ${p1[0]} ${p1[1]}" fill="none" stroke="${INK}" stroke-width="5"/>`; };
    // incidence angle is measured on the lower-left side: from normal (pointing down) to the incident ray
    s += `<path d="M${cx} ${cy + 110} A110 110 0 0 1 ${cx - Math.sin(ia) * 110} ${cy + Math.cos(ia) * 110}" fill="none" stroke="${INK}" stroke-width="5"/>`;
    const deg = v => (v * 180 / Math.PI).toFixed(1).replace(/\.0$/, '');
    s += lbl(cx - 190, cy + 200, (isC ? 'c = ' : 'i = ') + deg(ia) + '°', '#A3271F', 46);
    if (!tirOn) s += arc(0, ra, 90, true) + lbl(cx + 230, cy - 200, 'r = ' + deg(ra) + '°', '#1F6FA8', 46);
    else s += lbl(cx, cy - 140, '全內反射！', '#A3271F', 56);
    s += lbl(110, cy - 30, o.lab2 || '空氣', '#5A5F73', 42) + lbl(110, cy + 64, o.lab1 || '玻璃', '#1F6FA8', 42);
    el.innerHTML = svgWrap(W, H, s);
  };
  // optical fibre (straight): core band, light zig-zags by TIR; a bright pulse runs along. {w,h,ang(deg from normal),speed(px/s),bounces}
  dyn.fibre = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 360, y0 = H * 0.28, y1 = H * 0.72, ang = (o.ang || 70) * Math.PI / 180, dx = (y1 - y0) * Math.tan(ang);
    let s = `<rect x="6" y="${H * 0.12}" width="${W - 12}" height="${H * 0.76}" rx="${H * 0.2}" fill="#E7E2F4" stroke="${INK}" stroke-width="6"/>`;
    s += `<rect x="6" y="${y0}" width="${W - 12}" height="${y1 - y0}" fill="#BFE6FF" stroke="${INK}" stroke-width="4"/>`;
    const pts = [[16, (y0 + y1) / 2]]; let x = 16 + dx / 2, top = true;
    while (x < W - 16) { pts.push([x, top ? y0 : y1]); x += dx; top = !top; }
    const last = pts[pts.length - 1], dir = top ? -1 : 1; pts.push([W - 16, last[1] + dir * (W - 16 - last[0]) / Math.tan(ang)]);
    const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
    let d = (tl * (o.speed || 500)) % (tot + 200), path = `M${pts[0][0]} ${pts[0][1]}`, hx = pts[0][0], hy = pts[0][1];
    for (let i = 1; i < pts.length && d > 0; i++) { const t = Math.min(1, d / seg[i - 1]); hx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t; hy = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t; path += ` L${hx} ${hy}`; d -= seg[i - 1]; }
    s += `<path d="${path}" fill="none" stroke="#F2A600" stroke-width="8" stroke-linejoin="round"/><circle cx="${hx}" cy="${hy}" r="16" fill="#FFE34D" stroke="#E2483D" stroke-width="5"/>`;
    if (o.labels !== false) s += lbl(W / 2, H * 0.12 - 14, '包層（n 細）', '#5B3FA8', 36) + lbl(W / 2, H * 0.88 + 44, '中間：纖芯（n 大）', '#1F6FA8', 36);
    el.innerHTML = svgWrap(W, H, s);
  };

  // charges flowing along a polyline: {w,h,path:[[x,y]..], closed(bool), n, speed(px/s, negative = reverse), color, r}
  dyn.flow = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 600, P = o.path || [[0, 0], [W, 0]], pts = o.closed ? P.concat([P[0]]) : P;
    const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
    const at = d => { d = ((d % tot) + tot) % tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const t = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; } d -= seg[i]; } return pts[pts.length - 1]; };
    const n = o.n || 16, sp = o.speed == null ? 120 : o.speed, r = o.r || 11;
    let s = '';
    for (let i = 0; i < n; i++) { const [x, y] = at(i * tot / n + tl * sp); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${o.color || '#FFD84D'}" stroke="${INK}" stroke-width="3"/>` + (o.sign ? `<text x="${x.toFixed(1)}" y="${(y + r * 0.45).toFixed(1)}" font-size="${r * 1.4}" text-anchor="middle" fill="#fff" font-family="HKBlack">${o.sign}</text>` : ''); }
    el.innerHTML = svgWrap(W, H, s);
  };

  // rotating coil between magnet poles (end-on view) + optional emf-time trace.
  //   {w,h,f(rev/s),mode:'ac'|'dc'|'motor', graph(bool), gx:{dur, amp}, ghost:{f, amp}, delay}
  dyn.gen = (el, tl, o) => {
    const W = o.w || 900, H = o.h || (o.graph ? 900 : 480), t = Math.max(0, tl - (o.delay || 0)), f = o.f || 0.5;
    const cx = W / 2, cy = 230, R = 150, phi = 2 * Math.PI * f * t;
    const fl = !!o.flip, cL = fl ? '#4A7DFF' : '#E2483D', cR = fl ? '#E2483D' : '#4A7DFF';
    let s = `<rect x="20" y="90" width="120" height="280" rx="18" fill="${cL}" stroke="${INK}" stroke-width="6"/><rect x="${W - 140}" y="90" width="120" height="280" rx="18" fill="${cR}" stroke="${INK}" stroke-width="6"/>`;
    s += txt(80, 250, fl ? 'S' : 'N', { fs: 64, font: 'HKBlack', fill: '#fff' }) + txt(W - 80, 250, fl ? 'N' : 'S', { fs: 64, font: 'HKBlack', fill: '#fff' });
    for (const y of [130, 230, 330]) s += `<path d="M150 ${y} L${W - 150} ${y}" stroke="#C9B8E8" stroke-width="4" stroke-dasharray="14 12"/>` + (fl ? arrowHead(170, y, 180, 18, '#B9A6E0') : arrowHead(W - 170, y, 0, 18, '#B9A6E0'));
    const ex = R * Math.sin(phi), ey = -R * Math.cos(phi);
    s += `<path d="M${cx - ex} ${cy - ey} L${cx + ex} ${cy + ey}" stroke="#C98A4B" stroke-width="16" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="10" fill="${INK}"/>`;
    const ends = [[cx + ex, cy + ey], [cx - ex, cy - ey]];
    ends.forEach(([x, y], i) => {
      let into = i === 0 ? Math.sin(phi) >= 0 : Math.sin(phi) < 0;          // generator: current sign follows emf
      if (o.mode === 'motor') into = x < cx;                                 // commutator keeps left side ⊗
      s += `<circle cx="${x}" cy="${y}" r="26" fill="#FFFDF4" stroke="${INK}" stroke-width="5"/>` +
           (into ? `<path d="M${x - 13} ${y - 13} L${x + 13} ${y + 13} M${x + 13} ${y - 13} L${x - 13} ${y + 13}" stroke="${INK}" stroke-width="5"/>` : `<circle cx="${x}" cy="${y}" r="8" fill="${INK}"/>`);
      if (o.mode === 'motor') s += vArrow(x, y + (into ? -32 : 32), x, y + (into ? -130 : 130), '#E2483D', 9);
    });
    if (o.graph) {
      const g = o.gx || {}, gx0 = 90, gx1 = W - 30, gy = 650, A = g.amp || 150, dur = g.dur || 4, sx = (gx1 - gx0) / dur;
      s += `<path d="M${gx0} ${gy - 210} L${gx0} ${gy + 210} M${gx0} ${gy} L${gx1} ${gy}" stroke="${INK}" stroke-width="5"/>` + lbl(gx0 + 30, gy - 216, 'ε', INK, 40) + lbl(gx1 - 10, gy + 50, 't', INK, 40);
      const fn = (ff, aa, tt) => { const v = Math.sin(2 * Math.PI * ff * tt); return gy - aa * (o.mode === 'dc' ? Math.abs(v) : v); };
      const t0 = Math.max(0, t - dur);                                       // scroll once the trace fills the axis
      if (o.ghost) { let d = ''; for (let i = 0; i <= 240; i++) { const tt = t0 + dur * i / 240; d += (i ? ' L' : 'M') + (gx0 + (tt - t0) * sx).toFixed(1) + ' ' + fn(o.ghost.f, o.ghost.amp, tt).toFixed(1); } s += `<path d="${d}" fill="none" stroke="#8E96A8" stroke-width="5" stroke-dasharray="12 10"/>`; }
      let d = '';
      for (let i = 0; i <= 240; i++) { const tt = t0 + (t - t0) * i / 240; d += (i ? ' L' : 'M') + (gx0 + (tt - t0) * sx).toFixed(1) + ' ' + fn(f, A, tt).toFixed(1); }
      s += `<path d="${d}" fill="none" stroke="#E2483D" stroke-width="7"/><circle cx="${gx0 + (t - t0) * sx}" cy="${fn(f, A, t)}" r="12" fill="#FFD84D" stroke="${INK}" stroke-width="4"/>`;
    }
    el.innerHTML = svgWrap(W, H, s);
  };

  // Kepler orbit: ellipse (semi-major a px, ecc e), Sun at right focus; planet moves per Kepler's equation.
  //   {w,h,a,e,T(s),sweep:[[t0,t1],..] (fractions of period, shaded areas), labels(bool), axis(bool)}
  dyn.kepler = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 640, a = o.a || 360, e = o.e || 0.6, b = a * Math.sqrt(1 - e * e), cx = W / 2, cy = H / 2, fx = cx + a * e;
    const pos = M => { let E = M; for (let i = 0; i < 12; i++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return [cx + a * Math.cos(E), cy - b * Math.sin(E)]; };
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="#8E96A8" stroke-width="5" stroke-dasharray="14 10"/>`;
    for (const [t0, t1] of (o.sweep || [])) {
      let d = `M${fx} ${cy}`; for (let i = 0; i <= 40; i++) { const [x, y] = pos(2 * Math.PI * (t0 + (t1 - t0) * i / 40)); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
      s += `<path d="${d} Z" fill="#FFD84D" fill-opacity="0.55" stroke="#F2A600" stroke-width="3"/>`;
    }
    if (o.axis) s += `<path d="M${cx - a} ${cy} L${cx + a} ${cy}" stroke="#5B3FA8" stroke-width="4"/>` + lbl(cx - a / 2, cy - 18, 'a', '#5B3FA8', 46) + `<circle cx="${cx - a * e}" cy="${cy}" r="8" fill="#8E96A8"/>`;
    s += `<circle cx="${fx}" cy="${cy}" r="44" fill="#FFC93C" stroke="#F2A600" stroke-width="6"/>`;
    const [px, py] = pos(2 * Math.PI * tl / (o.T || 8));
    s += `<circle cx="${px}" cy="${py}" r="24" fill="#4A8BD8" stroke="${INK}" stroke-width="5"/>`;
    if (o.labels) s += lbl(cx + a - 10, cy + 70, '近日點：快', '#A3271F', 38) + lbl(cx - a + 30, cy + 70, '遠日點：慢', '#1F6FA8', 38);
    el.innerHTML = svgWrap(W, H, s);
  };
  // retrograde: heliocentric top view (Earth inner fast, Mars outer slow) + apparent Mars position on a sky strip.
  //   {w,h,T(s, Earth period), lines(bool)}
  dyn.retro = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 900, cx = W / 2, cy = 560, rE = 150, rM = 260, TE = o.T || 8, TM = TE * 1.88;
    const ang = t => [2 * Math.PI * t / TE - 0.6, 2 * Math.PI * t / TM + 0.35];
    const P = (r, th) => [cx + r * Math.cos(th), cy - r * Math.sin(th)];
    const skyY = 110, skyX = t => { const [ae, am] = ang(t), [ex, ey] = P(rE, ae), [mx, my] = P(rM, am); const dir = Math.atan2(-(my - ey), mx - ex); return cx - (dir - Math.PI / 2) * 420; };
    let s = `<rect x="20" y="30" width="${W - 40}" height="160" rx="20" fill="#1E1A2E"/>`;
    for (let i = 0; i < 18; i++) s += `<circle cx="${40 + (i * 97) % (W - 80)}" cy="${50 + (i * 53) % 120}" r="3" fill="#fff"/>`;
    let d = ''; const t0 = Math.max(0, tl - 10);
    for (let i = 0; i <= 120; i++) { const t = t0 + (tl - t0) * i / 120, x = skyX(t), y = skyY + 30 * Math.sin(2 * Math.PI * t / TE); d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="#FF8A5C" stroke-width="5"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${rE}" fill="none" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/><circle cx="${cx}" cy="${cy}" r="${rM}" fill="none" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="40" fill="#FFC93C" stroke="#F2A600" stroke-width="5"/>`;
    const [ae, am] = ang(tl), [ex, ey] = P(rE, ae), [mx, my] = P(rM, am);
    if (o.lines !== false) { const k = 3; s += `<path d="M${ex} ${ey} L${ex + (mx - ex) * k} ${ey + (my - ey) * k}" stroke="#E2483D" stroke-width="3" stroke-dasharray="8 8"/>`; }
    s += `<circle cx="${ex}" cy="${ey}" r="20" fill="#4A8BD8" stroke="${INK}" stroke-width="4"/><circle cx="${mx}" cy="${my}" r="18" fill="#E2483D" stroke="${INK}" stroke-width="4"/>`;
    s += lbl(ex, ey + 50, '地球', '#1F6FA8', 34) + lbl(mx, my - 32, '火星', '#A3271F', 34) + lbl(cx, 225, '天空中火星嘅位置', '#5B3FA8', 34);
    el.innerHTML = svgWrap(W, H, s);
  };
  // epicycle (geocentric): Earth centre, deferent + epicycle; planet traces loops. {w,h,T(s)}
  dyn.epicycle = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 900, cx = W / 2, cy = H / 2, R = 270, r = 90, T = o.T || 12;
    const P = t => { const a = 2 * Math.PI * t / T, b = 2 * Math.PI * t / (T / 5); return [cx + R * Math.cos(a) + r * Math.cos(b), cy - R * Math.sin(a) - r * Math.sin(b), cx + R * Math.cos(a), cy - R * Math.sin(a)]; };
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8E96A8" stroke-width="4" stroke-dasharray="12 10"/>`;
    let d = ''; for (let i = 0; i <= 300; i++) { const [x, y] = P(tl * i / 300); d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="#FF8A5C" stroke-width="5"/>`;
    const [px, py, qx, qy] = P(tl);
    s += `<circle cx="${qx}" cy="${qy}" r="${r}" fill="none" stroke="#5B3FA8" stroke-width="4"/><path d="M${cx} ${cy} L${qx} ${qy} L${px} ${py}" fill="none" stroke="#5B3FA8" stroke-width="3"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="46" fill="#4A8BD8" stroke="${INK}" stroke-width="6"/><circle cx="${px}" cy="${py}" r="20" fill="#E2483D" stroke="${INK}" stroke-width="4"/>`;
    s += lbl(cx, cy + 90, '地球', '#1F6FA8', 38) + lbl(qx, qy - r - 20, '本輪', '#5B3FA8', 34);
    el.innerHTML = svgWrap(W, H, s);
  };

  // alpha scattering off one nucleus (Coulomb repulsion, numerically integrated once, deterministic).
  //   {w,h, bs:[impact params px, signed], v(px/s), d0(px, head-on closest approach), stagger(s), mode:'rutherford'|'pudding'}
  const SCAT = {};
  dyn.scatter = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 700, cx = W / 2, cy = H / 2, v0 = o.v || 520, d0 = o.d0 || 12, K = d0 * v0 * v0 / 2, st = o.stagger || 0.35;
    const bs = o.bs || [-260, -180, -110, -60, -25, -8, 2, 14, 40, 90, 150, 220, 290];
    const key = JSON.stringify([W, H, v0, d0, bs, o.mode]);
    if (!SCAT[key]) SCAT[key] = bs.map(b => {
      const pts = []; let x = -cx + 10, y = b, vx = v0, vy = 0; const dt = 0.0005;
      for (let i = 0; i < 9000; i++) {
        if (i % 33 === 0) pts.push([cx + x, cy + y]);
        if (o.mode !== 'pudding') { const r2 = x * x + y * y, r = Math.sqrt(r2), a = K / r2; vx += a * x / r * dt; vy += a * y / r * dt; }
        x += vx * dt; y += vy * dt; if (Math.abs(x) > cx + 40 || Math.abs(y) > cy + 40) { pts.push([cx + x, cy + y]); break; }
      }
      return pts;
    });
    let s = '';
    if (o.mode === 'pudding') {
      s += `<circle cx="${cx}" cy="${cy}" r="230" fill="#FFB7C5" fill-opacity="0.55" stroke="#E2483D" stroke-width="5"/>`;
      [[-120, -90], [60, -150], [140, 20], [-40, 60], [-150, 110], [70, 140], [10, -40]].forEach(([dx, dy]) => s += `<circle cx="${cx + dx}" cy="${cy + dy}" r="16" fill="#4A6FD8" stroke="${INK}" stroke-width="4"/>`);
      s += lbl(cx, cy + 290, '正電荷平均散開', '#A3271F', 36);
    }
    SCAT[key].forEach((pts, j) => {
      const t = tl - j * st; if (t <= 0) return;
      const n = Math.min(pts.length, Math.floor(t * 60) + 1), seg = pts.slice(0, n);
      const [ex, ey] = seg[seg.length - 1], [sx, sy] = seg[0];
      const ang = Math.abs(Math.atan2(ey - cy - (seg[Math.max(0, n - 3)][1] - cy), 1)) ;
      const back = ex < sx + 200 && n === pts.length, big = Math.abs(ey - (sy)) > 120;
      const c = o.mode === 'pudding' ? '#3FAE6B' : back ? '#E2483D' : big ? '#F2A600' : '#3FAE6B';
      s += `<path d="${seg.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="5" stroke-opacity="0.8"/>`;
      if (n < pts.length) s += `<circle cx="${ex}" cy="${ey}" r="11" fill="#FFD84D" stroke="${INK}" stroke-width="3"/>`;
    });
    if (o.mode !== 'pudding') s += `<circle cx="${cx}" cy="${cy}" r="14" fill="#E2483D" stroke="${INK}" stroke-width="4"/>` + lbl(cx + 10, cy + 60, '原子核（+）', '#A3271F', 36);
    s += lbl(80, 40, 'α', '#B37A00', 50);
    el.innerHTML = svgWrap(W, H, s);
  };
  // classical electron spiralling into the nucleus while radiating. {w,h,R(px),T(s to fall),turns}
  dyn.spiral = (el, tl, o) => {
    const W = o.w || 800, H = o.h || 800, cx = W / 2, cy = H / 2, R = o.R || 320, T = o.T || 5, N = o.turns || 6;
    const P = t => { const u = Math.min(t / T, 1), r = 30 + (R - 30) * (1 - u), a = 2 * Math.PI * N * u; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8E96A8" stroke-width="3" stroke-dasharray="10 8"/>`;
    let d = ''; for (let i = 0; i <= 200; i++) { const [x, y] = P(tl * i / 200); d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="#7A5CE0" stroke-width="4" stroke-opacity="0.7"/>`;
    for (let k = 0; k < 4; k++) { const ph = ((tl * 0.9 + k / 4) % 1); if (tl < T) s += `<circle cx="${cx}" cy="${cy}" r="${R * 0.4 + ph * R * 0.8}" fill="none" stroke="#F2A600" stroke-width="4" stroke-opacity="${(1 - ph) * 0.6}"/>`; }
    s += `<circle cx="${cx}" cy="${cy}" r="30" fill="#E2483D" stroke="${INK}" stroke-width="5"/>`;
    const [ex, ey] = P(tl); s += `<circle cx="${ex}" cy="${ey}" r="16" fill="#4A6FD8" stroke="${INK}" stroke-width="4"/>`;
    if (tl >= T) s += lbl(cx, cy - 60, '跌入核！', '#A3271F', 50);
    el.innerHTML = svgWrap(W, H, s);
  };
  // photoelectric: photons (wavy arrows) hit a metal plate; electrons fly off if f >= f0.
  //   {w,h, rate(photons/s), col(color), emit(bool), ke(px/s electron speed), label}
  dyn.photo = (el, tl, o) => {
    const W = o.w || 900, H = o.h || 600, px = W - 220, rate = o.rate || 3, n = Math.floor(tl * rate) + 1, c = o.col || '#7B3FD8';
    let s = `<rect x="${px}" y="60" width="60" height="${H - 120}" rx="12" fill="#AEB6C8" stroke="${INK}" stroke-width="6"/>` + lbl(px + 30, H - 20, o.label || '金屬', INK, 36);
    for (let i = 0; i < n; i++) {
      const t0 = i / rate, t = tl - t0, y = 110 + ((i * 137) % (H - 220)), fly = 1.1;
      if (t < fly) { const x = 40 + (px - 80) * t / fly; let d = ''; for (let k = 0; k <= 30; k++) { const xx = x - 150 + k * 5; d += (k ? ' L' : 'M') + xx.toFixed(1) + ' ' + (y + 14 * Math.sin(xx / (o.wl || 10))).toFixed(1); } s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` + `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`; }
      else if (o.emit !== false) { const te = t - fly, ex = px - 20 - (o.ke || 260) * te, ey = y - 0.6 * (o.ke || 260) * te * ((i % 3) - 1) * 0.5; if (ex > -20) s += `<circle cx="${ex}" cy="${ey}" r="13" fill="#4A6FD8" stroke="${INK}" stroke-width="4"/>` + lbl(ex, ey + 5, '−', '#fff', 24); }
    }
    el.innerHTML = svgWrap(W, H, s);
  };
  window.PHY = { dyn, graphParts };
})();
