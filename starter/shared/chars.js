// Clay-style ("仿 3D 黏土風") SVG characters & props for 《一條片睇明六國論》
// Each shape gets a radial gradient (light top-left → dark bottom-right) + soft outline;
// containers with class "clay" add a soft drop shadow (see style.css).
(function () {
  let GID = 0;
  const hex = c => c.replace('#', '').match(/../g).map(x => parseInt(x, 16));
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (c, w, k) => toHex(hex(c).map((v, i) => v + (hex(w)[i] - v) * k));
  const light = (c, k = .38) => mix(c, '#FFFFFF', k);
  const dark = (c, k = .28) => mix(c, '#1E1430', k);

  function Defs() {
    const items = [];
    return {
      f(c) {
        const id = 'cg' + (GID++);
        items.push(`<radialGradient id="${id}" cx="34%" cy="28%" r="85%">
          <stop offset="0" stop-color="${light(c)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dark(c)}"/></radialGradient>`);
        return `url(#${id})`;
      },
      out() { return `<defs>${items.join('')}</defs>`; },
    };
  }
  const LINE = '#3B2E5A';
  const G = inner => `<g stroke="${LINE}" stroke-opacity=".55" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
  const SKIN = '#F6CFA9';
  const shine = (cx, cy, rx, ry, o = .55) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" opacity="${o}" stroke="none"/>`;
  const svg = (vb, D, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${D.out()}${body}</svg>`;

  // ------------------------------------------------------------ 蘇洵 (北宋書生, 展角幞頭)
  function suxun(opt = {}) {
    const D = Defs();
    const robe = D.f(opt.robe || '#4A7BC8'), skin = D.f(SKIN), hat = D.f('#2B2B3A'), beard = D.f('#4A3A35');
    const report = opt.report ? `
      <g class="sx-report">
        <rect x="250" y="330" width="120" height="150" rx="10" fill="${D.f('#FFF6DC')}" transform="rotate(8 310 405)"/>
        <rect x="266" y="352" width="88" height="14" rx="6" fill="#E2483D" stroke="none" transform="rotate(8 310 405)"/>
        <path d="M268 392 L350 404 M266 416 L346 428 M264 440 L330 450" stroke="#B9B2C6" stroke-width="7" transform="rotate(8 310 405)"/>
      </g>` : '';
    return svg('0 0 460 640', D, G(`
      <path d="M130 300 Q200 278 270 300 L320 632 L80 632 Z" fill="${robe}"/>
      <path d="M170 296 L200 380 L230 296" fill="${D.f('#FFFFFF')}"/>
      <rect x="110" y="450" width="180" height="30" rx="12" fill="${D.f('#E2B13C')}"/>
      <path d="M138 308 Q84 390 120 478 L164 462 Q142 396 170 336 Z" fill="${robe}"/>
      <circle cx="144" cy="474" r="22" fill="${skin}"/>
      <g class="sx-arm" style="transform-box:view-box;transform-origin:262px 312px">
        <path d="M262 306 Q330 300 372 250 L392 278 Q344 338 268 352 Z" fill="${robe}"/>
        <circle cx="386" cy="262" r="22" fill="${skin}"/>
        <path d="M392 258 L452 120" stroke="#8B5A2B" stroke-opacity="1" stroke-width="10"/>
        <circle cx="452" cy="118" r="10" fill="#E2483D"/>
      </g>
      ${report}
      <rect x="182" y="250" width="36" height="40" fill="${skin}"/>
      <ellipse cx="200" cy="190" rx="84" ry="92" fill="${skin}"/>
      ${shine(170, 140, 30, 18, .45)}
      <path d="M-30 150 L120 140 L120 160 L-30 168 Z" fill="${hat}"/>
      <path d="M430 150 L280 140 L280 160 L430 168 Z" fill="${hat}"/>
      <path d="M116 168 Q112 70 200 66 Q288 70 284 168 Q250 132 200 132 Q150 132 116 168Z" fill="${hat}"/>
      <rect x="160" y="40" width="80" height="50" rx="20" fill="${hat}"/>
      ${shine(180, 60, 18, 8, .35)}
      <path d="M150 178 Q168 168 186 176 M214 176 Q232 168 250 178" fill="none" stroke-width="7" stroke-opacity=".9"/>
      <ellipse cx="170" cy="204" rx="9" ry="11" fill="#2B2140" stroke="none"/>
      <ellipse cx="230" cy="204" rx="9" ry="11" fill="#2B2140" stroke="none"/>
      ${shine(173, 200, 3, 3, .9)}${shine(233, 200, 3, 3, .9)}
      <ellipse cx="146" cy="232" rx="14" ry="8" fill="#F29B8B" opacity=".6" stroke="none"/>
      <ellipse cx="254" cy="232" rx="14" ry="8" fill="#F29B8B" opacity=".6" stroke="none"/>
      <path d="M168 248 Q200 236 232 248 Q216 262 200 256 Q184 262 168 248Z" fill="${beard}"/>
      <path class="sx-beard" d="M180 262 Q200 372 220 262 Z" fill="${beard}"/>
    `));
  }

  // ------------------------------------------------------------ 秦大佬
  function qin(opt = {}) {
    const D = Defs();
    const armor = D.f('#3E4452'), skin = D.f('#EDC39A'), gold = D.f('#E8B23A');
    return svg('0 0 520 680', D, G(`
      <path d="M90 300 Q260 250 430 300 L470 672 L50 672 Z" fill="${armor}"/>
      <path d="M150 330 Q260 300 370 330 L380 470 Q260 500 140 470 Z" fill="${D.f('#5A6272')}"/>
      ${shine(220, 360, 60, 18, .25)}
      <path d="M200 380 L320 380 M196 420 L324 420" stroke="#2A2E38" stroke-width="6"/>
      <circle cx="110" cy="320" r="62" fill="${armor}"/><circle cx="410" cy="320" r="62" fill="${armor}"/>
      ${shine(92, 298, 20, 12, .35)}${shine(392, 298, 20, 12, .35)}
      <path d="M70 340 Q30 440 70 520 L120 506 Q96 440 124 380 Z" fill="${armor}"/>
      <circle cx="94" cy="520" r="32" fill="${skin}"/>
      <g class="qn-hand" style="transform-box:view-box;transform-origin:430px 360px">
        <path d="M440 340 Q510 390 486 470 L440 466 Q456 410 410 380 Z" fill="${armor}"/>
        <ellipse cx="470" cy="486" rx="48" ry="26" fill="${skin}"/>
        ${shine(456, 478, 16, 6, .5)}
      </g>
      <ellipse cx="260" cy="200" rx="110" ry="112" fill="${skin}"/>
      ${shine(220, 140, 34, 20, .4)}
      <path d="M140 170 Q140 50 260 44 Q380 50 380 170 Q340 120 260 118 Q180 120 140 170Z" fill="${armor}"/>
      <path d="M250 20 Q260 -10 270 20 L270 50 L250 50Z" fill="#E2483D"/>
      <rect x="212" y="66" width="96" height="64" rx="14" fill="${gold}"/>
      <text x="260" y="118" text-anchor="middle" font-family="HKSerif" font-size="56" fill="#3B2E5A" stroke="none">秦</text>
      <path d="M178 176 L240 192 M342 176 L280 192" fill="none" stroke-width="12" stroke-opacity=".95"/>
      <ellipse cx="214" cy="214" rx="11" ry="12" fill="#2B2140" stroke="none"/>
      <ellipse cx="306" cy="214" rx="11" ry="12" fill="#2B2140" stroke="none"/>
      <path class="qn-mouth" d="M222 266 Q260 290 298 266" fill="none" stroke-width="8" stroke-opacity=".9"/>
      <path d="M200 250 Q260 236 320 250" fill="none" stroke="#3A2A24" stroke-opacity="1" stroke-width="10"/>
    `));
  }

  // ------------------------------------------------------------ Q 版國王
  function king(opt = {}) {
    const D = Defs();
    const c = opt.color || '#3FAE6B';
    const robe = D.f(c), skin = D.f(SKIN), gold = D.f('#F2C14E');
    const land = opt.land ? `
      <g class="k-land">${landPath(D, 90, 250, 1)}</g>` : '';
    const arms = opt.land
      ? `<path d="M60 300 Q40 270 80 250 L96 272 Q80 282 92 300Z" fill="${robe}"/><path d="M200 300 Q220 270 180 250 L164 272 Q180 282 168 300Z" fill="${robe}"/>`
      : `<path d="M62 300 Q30 340 52 384 L80 376 Q68 344 86 314 Z" fill="${robe}"/><path d="M198 300 Q230 340 208 384 L180 376 Q192 344 174 314 Z" fill="${robe}"/>
         <circle cx="64" cy="384" r="14" fill="${skin}"/><circle cx="196" cy="384" r="14" fill="${skin}"/>`;
    return svg('0 0 260 440', D, G(`
      <path d="M70 280 Q130 260 190 280 L214 432 L46 432 Z" fill="${robe}"/>
      ${shine(110, 310, 22, 12, .3)}
      ${arms}
      <circle cx="130" cy="180" r="84" fill="${skin}"/>
      ${shine(104, 136, 26, 16, .45)}
      <path d="M62 112 L82 40 L108 84 L130 30 L152 84 L178 40 L198 112 Z" fill="${gold}"/>
      <text x="130" y="104" text-anchor="middle" font-family="HKSerif" font-size="46" fill="#7A2E2E" stroke="none">${opt.name || '韓'}</text>
      <g class="k-eyes">
        <ellipse cx="102" cy="186" rx="12" ry="15" fill="#2B2140" stroke="none"/>
        <ellipse cx="158" cy="186" rx="12" ry="15" fill="#2B2140" stroke="none"/>
        ${shine(106, 180, 4, 4, .95)}${shine(162, 180, 4, 4, .95)}
      </g>
      <path class="k-closed" d="M90 190 Q102 198 114 190 M146 190 Q158 198 170 190" fill="none" stroke-width="6" stroke-opacity=".9" style="opacity:0"/>
      <ellipse cx="80" cy="214" rx="14" ry="8" fill="#F29B8B" opacity=".65" stroke="none"/>
      <ellipse cx="180" cy="214" rx="14" ry="8" fill="#F29B8B" opacity=".65" stroke="none"/>
      <path class="k-m-smile" d="M112 222 Q130 238 148 222" fill="none" stroke-width="6" stroke-opacity=".9"/>
      <ellipse class="k-m-o" cx="130" cy="230" rx="12" ry="15" fill="#7A2E2E" style="opacity:0"/>
      <path class="k-m-worry" d="M112 232 Q130 218 148 232" fill="none" stroke-width="6" stroke-opacity=".9" style="opacity:0"/>
      <g class="k-sweat" style="opacity:0"><path d="M206 130 Q196 152 206 160 Q216 152 206 130Z" fill="#8FD3FF" stroke="#3A8CC9"/></g>
      ${land}
    `));
  }

  function landPath(D, x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0 L36 0 Q40 -18 56 -18 Q72 -18 76 0 L110 0 L110 30 Q128 34 128 48 Q128 62 110 66 L110 96 L0 96 Z" fill="${D.f('#5DBB63')}"/>
      ${shine(30, 20, 18, 8, .4)}
      <circle cx="30" cy="60" r="5" fill="#2E7D32" stroke="none"/><circle cx="64" cy="42" r="5" fill="#2E7D32" stroke="none"/><circle cx="84" cy="74" r="5" fill="#2E7D32" stroke="none"/>
    </g>`;
  }
  function land() { const D = Defs(); return svg('-10 -30 150 140', D, G(landPath(D, 0, 0, 1))); }

  // ------------------------------------------------------------ 戰國地圖（秦 in the west grows）
  function warmap() {
    const D = Defs();
    const st = [
      ['qin', '秦', '#3E4452', 'M60 140 Q180 80 330 120 L360 300 Q350 470 300 560 Q170 600 70 540 Q30 340 60 140Z', 190, 360, 120],
      ['yan', '燕', '#E9A23B', 'M560 70 Q700 50 840 90 L830 220 Q700 240 570 210 Z', 700, 175, 64],
      ['zhao', '趙', '#4FA3E0', 'M380 120 Q470 100 560 110 L570 260 Q480 290 380 280 Z', 475, 220, 64],
      ['qi', '齊', '#B07BD8', 'M620 240 Q740 230 850 260 L840 420 Q730 440 630 410 Z', 735, 355, 70],
      ['wei', '魏', '#F06D6D', 'M390 300 Q500 290 600 300 L610 420 Q500 440 400 430 Z', 500, 390, 64],
      ['han', '韓', '#5DBB63', 'M370 440 Q440 440 500 450 L496 530 Q430 540 372 530 Z', 435, 510, 52],
      ['chu', '楚', '#F2C14E', 'M330 560 Q480 520 700 470 Q820 480 840 600 Q700 700 420 700 Q330 650 330 560Z', 600, 630, 84],
    ];
    const shapes = st.map(([id, , c, d]) => `<path class="m-${id}" d="${d}" fill="${D.f(c)}" stroke="#FFFFFF" stroke-width="8" stroke-opacity="1" style="transform-box:fill-box;transform-origin:30% 50%"/>`).join('');
    const labels = st.map(([id, n, , , x, y, fs]) => `<text class="ml-${id}" x="${x}" y="${y}" text-anchor="middle" font-family="HKBlack" font-size="${fs}" fill="#FFFFFF" stroke="#3B2E5A" stroke-width="8" paint-order="stroke">${n}</text>`).join('');
    return svg('0 0 900 760', D, `<rect width="900" height="760" rx="56" fill="${D.f('#BFE6F5')}"/>${shapes}${labels}`);
  }

  // ------------------------------------------------------------ props
  function moneybag() {
    const D = Defs();
    return svg('0 0 200 220', D, G(`
      <path d="M70 60 Q100 80 130 60 L120 40 Q100 50 80 40 Z" fill="${D.f('#C9953C')}"/>
      <path d="M78 64 Q10 120 30 180 Q50 214 100 214 Q150 214 170 180 Q190 120 122 64 Z" fill="${D.f('#E2B13C')}"/>
      ${shine(70, 110, 20, 26, .45)}
      <text x="100" y="178" text-anchor="middle" font-family="HKBlack" font-size="72" fill="#8A5A12" stroke="none">$</text>`));
  }

  function wood() {
    const D = Defs();
    const log = (y, r) => `<g transform="rotate(${r} 130 ${y})"><rect x="20" y="${y - 18}" width="220" height="36" rx="18" fill="${D.f('#A0673A')}"/><ellipse cx="236" cy="${y}" rx="14" ry="18" fill="${D.f('#E8C08A')}"/></g>`;
    return svg('0 0 270 160', D, G(log(50, -6) + log(84, 4) + log(118, -2)));
  }

  function fire() {
    const D = Defs();
    return svg('0 0 300 340', D, G(`
      <path d="M150 10 Q210 90 250 150 Q300 240 240 300 Q200 336 150 336 Q100 336 60 300 Q0 240 50 150 Q80 110 100 60 Q120 110 140 120 Q130 60 150 10Z" fill="${D.f('#FF7A2F')}"/>
      <path d="M150 120 Q190 180 210 230 Q220 290 150 300 Q80 290 90 230 Q100 190 130 170 Q140 200 150 200 Q140 160 150 120Z" fill="${D.f('#FFD34D')}"/>
      <ellipse cx="128" cy="236" rx="8" ry="10" fill="#3B2E5A" stroke="none"/><ellipse cx="172" cy="236" rx="8" ry="10" fill="#3B2E5A" stroke="none"/>
      <path d="M126 262 Q150 284 174 262" fill="none" stroke-width="6" stroke-opacity=".9"/>`));
  }

  function pillow() {
    const D = Defs();
    return svg('0 0 300 140', D, G(`<path d="M20 40 Q150 0 280 40 Q300 70 280 100 Q150 140 20 100 Q0 70 20 40Z" fill="${D.f('#FFFFFF')}"/>${shine(110, 46, 40, 10, .7)}`));
  }

  function bowl() {
    const D = Defs();
    return svg('0 0 160 110', D, G(`
      <circle cx="56" cy="36" r="16" fill="${D.f('#D9A066')}"/><circle cx="84" cy="30" r="16" fill="${D.f('#D9A066')}"/><circle cx="108" cy="40" r="16" fill="${D.f('#D9A066')}"/>
      <path d="M14 46 L146 46 Q140 104 80 104 Q20 104 14 46Z" fill="${D.f('#E2483D')}"/>${shine(50, 62, 16, 6, .4)}`));
  }

  function official(opt = {}) {
    const D = Defs();
    const robe = D.f(opt.robe || '#C0392B'), skin = D.f(SKIN), hat = D.f('#2B2B3A');
    return svg('0 0 300 460', D, G(`
      <path d="M90 250 Q150 232 210 250 L236 452 L64 452 Z" fill="${robe}"/>
      <path d="M200 270 Q260 300 268 340 L240 352 Q230 318 196 300Z" fill="${robe}"/><circle cx="262" cy="346" r="16" fill="${skin}"/>
      <path d="M100 270 Q50 300 46 340 L74 352 Q80 318 110 300Z" fill="${robe}"/><circle cx="54" cy="346" r="16" fill="${skin}"/>
      <circle cx="150" cy="160" r="76" fill="${skin}"/>${shine(126, 120, 22, 14, .45)}
      <path d="M-10 108 L90 102 L90 118 L-10 122Z" fill="${hat}"/><path d="M310 108 L210 102 L210 118 L310 122Z" fill="${hat}"/>
      <path d="M86 122 Q84 50 150 46 Q216 50 214 122 Q190 96 150 96 Q110 96 86 122Z" fill="${hat}"/>
      <path d="M120 150 Q130 144 140 150 M160 150 Q170 144 180 150" fill="none" stroke-width="6" stroke-opacity=".9"/>
      <ellipse cx="130" cy="168" rx="7" ry="9" fill="#2B2140" stroke="none"/><ellipse cx="170" cy="168" rx="7" ry="9" fill="#2B2140" stroke="none"/>
      <path d="M132 204 Q150 194 168 204" fill="none" stroke-width="6" stroke-opacity=".9"/>
      <g class="of-sweat" style="opacity:0"><path d="M226 110 Q214 136 226 146 Q238 136 226 110Z" fill="#8FD3FF" stroke="#3A8CC9"/><path d="M76 120 Q66 140 76 148 Q86 140 76 120Z" fill="#8FD3FF" stroke="#3A8CC9"/></g>`));
  }

  function cart() {
    const D = Defs();
    const box = (x, y) => `<rect x="${x}" y="${y}" width="80" height="56" rx="10" fill="${D.f('#C9D1DA')}"/><text x="${x + 40}" y="${y + 42}" text-anchor="middle" font-family="HKBlack" font-size="34" fill="#4A5568" stroke="none">銀</text>`;
    const roll = (x, y, c) => `<rect x="${x}" y="${y}" width="56" height="70" rx="12" fill="${D.f(c)}"/><text x="${x + 28}" y="${y + 48}" text-anchor="middle" font-family="HKBlack" font-size="30" fill="#FFFFFF" stroke="none">絹</text>`;
    return svg('0 0 420 300', D, G(`
      ${box(40, 70)}${box(126, 70)}${roll(214, 56, '#E86A92')}${roll(274, 56, '#6AA6E8')}${box(84, 14)}
      <rect x="20" y="128" width="360" height="70" rx="16" fill="${D.f('#A0673A')}"/>
      <path d="M380 150 L414 120" stroke="#6B4320" stroke-opacity="1" stroke-width="12"/>
      <circle class="ct-w1" cx="100" cy="230" r="44" fill="${D.f('#6B4320')}"/><circle cx="100" cy="230" r="12" fill="#E8C08A"/>
      <circle class="ct-w2" cx="300" cy="230" r="44" fill="${D.f('#6B4320')}"/><circle cx="300" cy="230" r="12" fill="#E8C08A"/>`));
  }

  function sign(a = '遼', b = '西夏') {
    const D = Defs();
    return svg('0 0 280 360', D, G(`
      <rect x="128" y="60" width="24" height="300" rx="8" fill="${D.f('#8B5A2B')}"/>
      <path d="M40 70 L220 70 L260 110 L220 150 L40 150Z" fill="${D.f('#FFF6DC')}"/>
      <path d="M40 170 L220 170 L260 210 L220 250 L40 250Z" fill="${D.f('#FFF6DC')}"/>`)
      + `<text x="140" y="128" text-anchor="middle" font-family="HKBlack" font-size="54" fill="#3B2E5A">${a}</text>
         <text x="140" y="228" text-anchor="middle" font-family="HKBlack" font-size="54" fill="#3B2E5A">${b}</text>`);
  }

  function rays(color = 'rgba(255,255,255,.32)', n = 16) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
      s += `<path d="M0 0 L${Math.cos(a0) * 1600} ${Math.sin(a0) * 1600} L${Math.cos(a1) * 1600} ${Math.sin(a1) * 1600} Z" fill="${color}"/>`;
    }
    return `<svg viewBox="-1600 -1600 3200 3200" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }

  function cloud(fill = '#FFFFFF') {
    const D = Defs();
    return svg('0 0 260 130', D, `<path d="M40 110 Q0 110 10 78 Q20 46 60 56 Q70 14 120 20 Q170 24 176 58 Q220 42 240 76 Q256 110 220 110 Z" fill="${D.f(fill)}"/>`);
  }


  // ------------------------------------------------------------ 遷客騷人 (moody scholar)
  function sao(opt = {}) {
    const D = Defs();
    const robe = D.f(opt.robe || '#8EC5E8'), skin = D.f(SKIN), hat = D.f('#3B4A6B');
    return svg('0 0 300 460', D, G(`
      <path d="M90 250 Q150 232 210 250 L236 452 L64 452 Z" fill="${robe}"/>${shine(120, 290, 20, 10, .35)}
      <g class="sa-arm" style="transform-box:view-box;transform-origin:205px 270px">
        <path d="M200 266 Q262 280 270 230 L246 220 Q240 252 196 252Z" fill="${robe}"/><circle cx="262" cy="222" r="16" fill="${skin}"/>
        <g class="sa-cup" style="opacity:0"><path d="M246 180 L282 180 L276 212 L252 212Z" fill="${D.f('#F2C14E')}"/></g>
      </g>
      <path d="M100 270 Q50 300 46 340 L74 352 Q80 318 110 300Z" fill="${robe}"/><circle cx="54" cy="346" r="16" fill="${skin}"/>
      <circle cx="150" cy="160" r="76" fill="${skin}"/>${shine(124, 118, 22, 14, .45)}
      <path d="M78 140 Q80 70 150 64 Q220 70 222 140 Q196 108 150 108 Q104 108 78 140Z" fill="${hat}"/>
      <path d="M200 92 Q240 110 236 160" fill="none" stroke="#3B4A6B" stroke-opacity="1" stroke-width="10"/>
      <g class="sa-eyes"><ellipse cx="126" cy="166" rx="8" ry="10" fill="#2B2140" stroke="none"/><ellipse cx="174" cy="166" rx="8" ry="10" fill="#2B2140" stroke="none"/></g>
      <path class="sa-happyeyes" d="M114 168 Q126 156 138 168 M162 168 Q174 156 186 168" fill="none" stroke-width="6" stroke-opacity=".9" style="opacity:0"/>
      <path class="sa-m-flat" d="M136 204 L164 204" fill="none" stroke-width="6" stroke-opacity=".9"/>
      <path class="sa-m-sad" d="M130 210 Q150 194 170 210" fill="none" stroke-width="6" stroke-opacity=".9" style="opacity:0"/>
      <path class="sa-m-happy" d="M126 196 Q150 228 174 196 Z" fill="#7A2E2E" style="opacity:0"/>
      <g class="sa-tears" style="opacity:0">
        <path d="M116 180 Q106 206 116 216 Q126 206 116 180Z" fill="#8FD3FF" stroke="#3A8CC9"/>
        <path d="M184 180 Q174 206 184 216 Q194 206 184 180Z" fill="#8FD3FF" stroke="#3A8CC9"/>
      </g>`));
  }

  // ------------------------------------------------------------ 古仁人 (calm sage)
  function sage() {
    const D = Defs();
    const robe = D.f('#EDE7DA'), skin = D.f(SKIN), beard = D.f('#F4F4F4');
    return svg('0 0 300 480', D, G(`
      <path d="M86 250 Q150 230 214 250 L244 472 L56 472 Z" fill="${robe}"/>${shine(120, 300, 22, 12, .5)}
      <path d="M150 250 L150 472" stroke="#C9BFA8" stroke-width="6"/>
      <path d="M96 280 Q120 360 150 362 Q180 360 204 280" fill="none" stroke="#C9BFA8" stroke-width="10"/>
      <ellipse cx="150" cy="366" rx="40" ry="22" fill="${skin}"/>
      <circle cx="150" cy="160" r="76" fill="${skin}"/>${shine(124, 116, 22, 14, .45)}
      <path d="M90 120 Q96 66 150 62 Q204 66 210 120 Q184 100 150 100 Q116 100 90 120Z" fill="${D.f('#DADADA')}"/>
      <rect x="132" y="40" width="36" height="36" rx="10" fill="${D.f('#5A4A3A')}"/>
      <path d="M108 140 Q124 132 140 140 M160 140 Q176 132 192 140" fill="none" stroke="#FFFFFF" stroke-opacity="1" stroke-width="9"/>
      <path d="M114 166 Q126 176 138 166 M162 166 Q174 176 186 166" fill="none" stroke-width="6" stroke-opacity=".9"/>
      <path d="M110 196 Q150 186 190 196 Q186 300 150 320 Q114 300 110 196Z" fill="${beard}"/>
      <path d="M136 206 Q150 214 164 206" fill="none" stroke-width="5" stroke-opacity=".8"/>`));
  }

  // ------------------------------------------------------------ 岳陽樓
  function tower() {
    const D = Defs();
    const red = D.f('#D94F3D'), gold = D.f('#F2C14E'), roof = D.f('#3E6B5A'), wall = D.f('#F5E6C8');
    const roofP = (y, w) => `<path d="M${300 - w} ${y + 40} Q${300 - w - 30} ${y + 20} ${300 - w - 50} ${y + 8} Q${300 - w + 20} ${y + 18} ${300 - w * .55} ${y} L${300 + w * .55} ${y} Q${300 + w - 20} ${y + 18} ${300 + w + 50} ${y + 8} Q${300 + w + 30} ${y + 20} ${300 + w} ${y + 40} Z" fill="${roof}"/>`;
    return svg('0 0 600 640', D, G(`
      <rect x="120" y="560" width="360" height="70" rx="10" fill="${D.f('#B8A27A')}"/>
      <rect x="170" y="420" width="260" height="140" fill="${wall}"/>
      <path d="M190 430 L190 560 M250 430 L250 560 M350 430 L350 560 M410 430 L410 560" stroke="#D94F3D" stroke-opacity="1" stroke-width="16"/>
      ${roofP(380, 180)}
      <rect x="200" y="290" width="200" height="100" fill="${wall}"/>
      <path d="M220 296 L220 390 M300 296 L300 390 M380 296 L380 390" stroke="#D94F3D" stroke-opacity="1" stroke-width="14"/>
      ${roofP(250, 150)}
      <rect x="230" y="170" width="140" height="90" fill="${wall}"/>
      <path d="M250 176 L250 260 M350 176 L350 260" stroke="#D94F3D" stroke-opacity="1" stroke-width="12"/>
      ${roofP(120, 120)}
      <circle cx="300" cy="96" r="18" fill="${gold}"/>
      <rect x="250" y="300" width="100" height="40" rx="6" fill="${red}"/>`)
      + `<text x="300" y="331" text-anchor="middle" font-family="HKSerif" font-size="28" fill="#FFE79A">岳陽樓</text>`);
  }

  function lake() {
    const D = Defs();
    let waves = '';
    for (let i = 0; i < 9; i++) waves += `<path d="M${i * 130 - 20} 60 Q${i * 130 + 25} 30 ${i * 130 + 70} 60 T${i * 130 + 160} 60" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="8"/>`;
    return svg('0 0 1080 200', D, `<rect width="1080" height="200" fill="${D.f('#4FB3D9')}"/>${waves}<g transform="translate(60 70)">${waves}</g>`);
  }

  function sun() {
    const D = Defs();
    let r = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; r += `<path d="M${100 + Math.cos(a) * 70} ${100 + Math.sin(a) * 70} L${100 + Math.cos(a) * 96} ${100 + Math.sin(a) * 96}" stroke="#F2A541" stroke-width="12" stroke-linecap="round"/>`; }
    return svg('0 0 200 200', D, `${r}<circle cx="100" cy="100" r="56" fill="${D.f('#FFD34D')}" stroke="#E2A23B" stroke-width="5"/>`);
  }

  function raincloud() {
    const D = Defs();
    let drops = '';
    for (let i = 0; i < 9; i++) drops += `<path class="drop" d="M${30 + i * 26} ${130 + (i % 3) * 18} l-10 34" stroke="#6AA6E8" stroke-width="7" stroke-linecap="round"/>`;
    return svg('0 0 280 220', D, `<path d="M40 110 Q0 110 10 78 Q20 46 60 56 Q70 14 120 20 Q170 24 176 58 Q220 42 240 76 Q256 110 220 110 Z" fill="${D.f('#8A94A6')}"/>${drops}`);
  }

  function painting() {
    const D = Defs();
    return svg('0 0 640 420', D, G(`
      <rect x="20" y="20" width="600" height="380" rx="10" fill="${D.f('#F6EBD0')}"/>
      <rect x="0" y="0" width="30" height="420" rx="12" fill="${D.f('#8B5A2B')}"/><rect x="610" y="0" width="30" height="420" rx="12" fill="${D.f('#8B5A2B')}"/>
      <path d="M40 300 Q200 270 320 300 T600 300 L600 380 L40 380Z" fill="#9DCBE0" stroke-opacity=".3"/>
      <path d="M60 300 L150 180 L240 300Z M380 300 L470 200 L560 300Z" fill="#B7CFA8" stroke-opacity=".3"/>
      <path d="M270 300 L270 220 L370 220 L370 300Z" fill="#E7B8A0"/><path d="M250 225 Q320 190 390 225Z" fill="#5E8A78"/>
      <circle cx="520" cy="90" r="30" fill="#F2A541" stroke-opacity=".3"/>`)
      + `<text x="110" y="90" font-family="HKSerif" font-size="40" fill="#7A4E26">洞庭晚秋圖</text>`);
  }

  function palace() {
    const D = Defs();
    return svg('0 0 420 280', D, G(`
      <rect x="60" y="140" width="300" height="120" fill="${D.f('#F5E6C8')}"/>
      <path d="M90 150 L90 260 M170 150 L170 260 M250 150 L250 260 M330 150 L330 260" stroke="#D94F3D" stroke-opacity="1" stroke-width="16"/>
      <path d="M20 150 Q60 110 120 92 L300 92 Q360 110 400 150Z" fill="${D.f('#F2C14E')}"/>
      <path d="M100 92 Q140 60 210 50 Q280 60 320 92Z" fill="${D.f('#F2C14E')}"/>`));
  }

  function cottage() {
    const D = Defs();
    return svg('0 0 420 280', D, G(`
      <rect x="90" y="130" width="240" height="130" fill="${D.f('#C9A06A')}"/>
      <path d="M50 140 L210 40 L370 140Z" fill="${D.f('#E8C25A')}"/>
      <rect x="180" y="170" width="70" height="90" rx="6" fill="${D.f('#7A4E26')}"/>`));
  }

  function pawn(c = '#8EC5E8') {
    const D = Defs();
    return svg('0 0 120 200', D, G(`<path d="M30 110 Q60 96 90 110 L104 196 L16 196Z" fill="${D.f(c)}"/><circle cx="60" cy="66" r="40" fill="${D.f(SKIN)}"/>${shine(48, 50, 12, 8, .5)}
      <ellipse cx="48" cy="70" rx="5" ry="6" fill="#2B2140" stroke="none"/><ellipse cx="72" cy="70" rx="5" ry="6" fill="#2B2140" stroke="none"/>`));
  }

  window.ART = Object.assign(window.ART || {}, { sao, sage, tower, lake, sun, raincloud, painting, palace, cottage, pawn });

  // ------------------------------------------------------------ 西山 (mountain with a face) & 培塿 (little mounds)
  function hill(opt = {}) {
    const D = Defs();
    const crown = opt.crown ? `<path d="M230 70 L250 20 L272 56 L300 6 L328 56 L350 20 L370 70 Z" fill="${D.f('#F2C14E')}"/>` : '';
    return svg('0 0 600 520', D, G(`
      ${crown}
      <path d="M20 510 Q120 300 220 150 Q300 60 380 150 Q480 300 580 510 Z" fill="${D.f('#5DBB63')}"/>
      <path d="M240 130 Q300 70 360 130 Q330 150 300 140 Q270 152 240 130Z" fill="#FFFFFF" stroke-opacity=".3"/>
      ${shine(240, 230, 40, 70, .25)}
      <ellipse cx="260" cy="300" rx="12" ry="15" fill="#2B2140" stroke="none"/><ellipse cx="340" cy="300" rx="12" ry="15" fill="#2B2140" stroke="none"/>
      ${shine(264, 294, 4, 4, .95)}${shine(344, 294, 4, 4, .95)}
      <ellipse cx="226" cy="336" rx="18" ry="9" fill="#F29B8B" opacity=".6" stroke="none"/><ellipse cx="374" cy="336" rx="18" ry="9" fill="#F29B8B" opacity=".6" stroke="none"/>
      <path d="M270 340 Q300 366 330 340" fill="none" stroke-width="7" stroke-opacity=".9"/>
      <path d="M90 470 Q130 440 170 470 M420 470 Q460 440 500 470" fill="none" stroke="#2E7D32" stroke-opacity=".8" stroke-width="8"/>`));
  }

  function mound(opt = {}) {
    const D = Defs();
    return svg('0 0 200 140', D, G(`
      <path d="M10 136 Q40 40 100 30 Q160 40 190 136 Z" fill="${D.f(opt.color || '#C9A06A')}"/>${shine(80, 66, 18, 10, .35)}
      <ellipse cx="84" cy="86" rx="6" ry="7" fill="#2B2140" stroke="none"/><ellipse cx="116" cy="86" rx="6" ry="7" fill="#2B2140" stroke="none"/>
      <path d="M90 108 Q100 102 110 108" fill="none" stroke-width="5" stroke-opacity=".9"/>`));
  }

  window.ART = Object.assign(window.ART || {}, { hill, mound });

  window.ART = Object.assign(window.ART || {}, { suxun, qin, king, land, warmap, moneybag, wood, fire, pillow, bowl, official, cart, sign, rays, cloud });
})();
