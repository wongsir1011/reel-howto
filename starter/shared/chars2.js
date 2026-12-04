// Clay art, part 2: a parametric chibi person + props for the full DSE set.
// Same look as chars.js: radial-gradient fills, soft outline, white shine.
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
        const id = 'cq' + (GID++);
        items.push(`<radialGradient id="${id}" cx="34%" cy="28%" r="85%"><stop offset="0" stop-color="${light(c)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dark(c)}"/></radialGradient>`);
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
  const hide = on => on ? '' : ' style="opacity:0"';

  // ------------------------------------------------------------------ person
  // opt: robe, belt, skin, hair, hat (topknot|cap|wings|helmet|crown|guan|bun|straw|short|bald|futou|none),
  //      beard (long|goatee|full|mustache|none), face (smile|o|sad|flat|grin), eyes (open|happy|closed),
  //      hold (fan|cup|scroll|sword|brush|pointer|axe|book|stick|none), lhold, angry, old, shadow, label
  // animatable classes: .p-arm .p-larm .p-eo .p-ec .p-eh .p-m-smile .p-m-o .p-m-sad .p-m-flat .p-m-grin .p-tears .p-sweat .p-zz
  function person(opt = {}) {
    const D = Defs();
    const sh = !!opt.shadow;
    const F = c => sh ? D.f('#3A3550') : D.f(c);
    const robeC = opt.robe || '#4A7BC8';
    const robe = F(robeC), skin = F(opt.skin || SKIN), belt = F(opt.belt || '#E2B13C');
    const hairC = opt.hair || (opt.old ? '#E9E6EF' : '#2B2B3A');
    const hair = F(hairC);
    const hat = opt.hat || 'short';
    const face = opt.face || 'smile', eyes = opt.eyes || 'open';
    // held items, drawn at hand (238,398) / (62,398)
    const item = (k, x, y, side) => {
      switch (k) {
        case 'fan': return `<path d="M${x} ${y} L${x + 6} ${y - 40}" stroke="#8B5A2B" stroke-opacity="1" stroke-width="8"/>
          <path d="M${x + 6} ${y - 40} Q${x - 50} ${y - 90} ${x - 20} ${y - 150} Q${x + 10} ${y - 170} ${x + 40} ${y - 150} Q${x + 66} ${y - 90} ${x + 6} ${y - 40}Z" fill="${F('#F4F1E8')}"/>
          <path d="M${x + 6} ${y - 46} L${x + 4} ${y - 150} M${x + 6} ${y - 50} L${x - 26} ${y - 130} M${x + 6} ${y - 50} L${x + 36} ${y - 130}" stroke="#C9C1D6" stroke-opacity="1" stroke-width="4"/>`;
        case 'cup': return `<path d="M${x - 22} ${y - 30} L${x + 22} ${y - 30} L${x + 14} ${y + 4} L${x - 14} ${y + 4}Z" fill="${F('#E8B23A')}"/>${shine(x - 8, y - 22, 6, 4, .6)}`;
        case 'scroll': return `<rect x="${x - 16}" y="${y - 70}" width="32" height="110" rx="12" fill="${F('#F4E6C4')}"/><rect x="${x - 22}" y="${y - 78}" width="44" height="16" rx="8" fill="${F('#8B5A2B')}"/><rect x="${x - 22}" y="${y + 30}" width="44" height="16" rx="8" fill="${F('#8B5A2B')}"/>`;
        case 'sword': return `<path d="M${x} ${y} L${x + 10} ${y - 170}" stroke="#C9D2E3" stroke-opacity="1" stroke-width="14"/><path d="M${x - 20} ${y - 14} L${x + 22} ${y - 8}" stroke="#8B5A2B" stroke-opacity="1" stroke-width="12"/>`;
        case 'brush': return `<path d="M${x} ${y + 10} L${x + 8} ${y - 90}" stroke="#8B5A2B" stroke-opacity="1" stroke-width="10"/><path d="M${x - 2} ${y + 10} Q${x + 2} ${y + 50} ${x + 6} ${y + 10}Z" fill="#2B2140"/>`;
        case 'pointer': return `<path d="M${x + 4} ${y - 4} L${x + 60} ${y - 140}" stroke="#8B5A2B" stroke-opacity="1" stroke-width="10"/><circle cx="${x + 60}" cy="${y - 142}" r="10" fill="#E2483D"/>`;
        case 'axe': return `<path d="M${x} ${y + 20} L${x + 6} ${y - 120}" stroke="#8B5A2B" stroke-opacity="1" stroke-width="12"/><path d="M${x + 4} ${y - 120} Q${x + 70} ${y - 140} ${x + 64} ${y - 70} Q${x + 30} ${y - 90} ${x + 6} ${y - 84}Z" fill="${F('#B9C3D6')}"/>`;
        case 'book': return `<rect x="${x - 36}" y="${y - 60}" width="72" height="90" rx="8" fill="${F('#E2483D')}"/><rect x="${x - 26}" y="${y - 48}" width="52" height="18" rx="6" fill="#FFF" stroke="none" opacity=".8"/>`;
        case 'stick': return `<path d="M${x} ${y + 60} L${x + 4} ${y - 100}" stroke="#8B5A2B" stroke-opacity="1" stroke-width="10"/>`;
        case 'thorns': return `<g transform="rotate(${side > 0 ? -20 : 20} ${x} ${y})">${[-14, 0, 14].map(d => `<path d="M${x + d} ${y + 60} L${x + d * 2} ${y - 110}" stroke="#7A5230" stroke-opacity="1" stroke-width="9"/>`).join('')}<path d="M${x - 24} ${y - 10} L${x + 24} ${y - 14}" stroke="#C9A35A" stroke-opacity="1" stroke-width="8"/></g>`;
        default: return '';
      }
    };
    const hats = {
      short: `<path d="M78 162 Q74 86 150 82 Q226 86 222 162 Q200 122 150 120 Q100 122 78 162Z" fill="${hair}"/>`,
      none: '',
      bald: `<path d="M76 190 Q70 150 86 132 L96 176Z M224 190 Q230 150 214 132 L204 176Z" fill="${hair}"/>`,
      topknot: `<path d="M78 162 Q74 86 150 82 Q226 86 222 162 Q200 122 150 120 Q100 122 78 162Z" fill="${hair}"/>
        <circle cx="150" cy="70" r="28" fill="${hair}"/>${shine(140, 60, 9, 6, .35)}<path d="M112 72 L188 66" stroke="#E2B13C" stroke-opacity="1" stroke-width="7"/>`,
      cap: `<path d="M76 164 Q72 80 150 76 Q228 80 224 164 Q196 124 150 124 Q104 124 76 164Z" fill="${F('#2B2B3A')}"/>
        <rect x="112" y="46" width="76" height="52" rx="22" fill="${F('#2B2B3A')}"/>${shine(134, 60, 14, 7, .35)}`,
      wings: `<path d="M-20 150 L90 140 L90 158 L-20 166Z" fill="${F('#2B2B3A')}"/><path d="M320 150 L210 140 L210 158 L320 166Z" fill="${F('#2B2B3A')}"/>
        <path d="M76 164 Q72 80 150 76 Q228 80 224 164 Q196 124 150 124 Q104 124 76 164Z" fill="${F('#2B2B3A')}"/>
        <rect x="112" y="46" width="76" height="52" rx="22" fill="${F('#2B2B3A')}"/>${shine(134, 60, 14, 7, .35)}`,
      futou: `<path d="M86 120 Q60 200 70 250 L86 248 Q82 200 100 140Z M214 120 Q240 200 230 250 L214 248 Q218 200 200 140Z" fill="${F('#2B2B3A')}"/>
        <path d="M76 164 Q72 80 150 76 Q228 80 224 164 Q196 124 150 124 Q104 124 76 164Z" fill="${F('#2B2B3A')}"/>
        <rect x="114" y="50" width="72" height="48" rx="22" fill="${F('#2B2B3A')}"/>${shine(134, 62, 14, 7, .35)}`,
      helmet: `<path d="M68 196 Q56 120 80 96 L94 190Z M232 196 Q244 120 220 96 L206 190Z" fill="${F('#B33A2E')}"/>
        <path d="M68 160 Q66 64 150 60 Q234 64 232 160 Q196 130 150 130 Q104 130 68 160Z" fill="${F('#B33A2E')}"/>
        <path d="M80 150 Q150 118 220 150" fill="none" stroke="#F2C14E" stroke-opacity="1" stroke-width="10"/>
        <path d="M150 62 Q138 20 150 0 Q172 24 158 62Z" fill="${F('#E2483D')}"/>${shine(118, 88, 18, 10, .4)}`,
      crown: `<path d="M92 128 L104 70 L126 104 L150 58 L174 104 L196 70 L208 128Z" fill="${F('#F2C14E')}"/>
        <path d="M82 166 Q78 112 150 110 Q222 112 218 166 Q196 134 150 134 Q104 134 82 166Z" fill="${hair}"/>${shine(140, 80, 8, 6, .5)}`,
      guan: `<path d="M206 110 Q262 150 250 236 L234 232 Q240 170 196 128Z" fill="${F('#5E8FD8')}"/>
        <path d="M74 166 Q70 76 150 70 Q230 76 226 166 Q196 128 150 128 Q104 128 74 166Z" fill="${F('#5E8FD8')}"/>
        <path d="M96 96 L204 96 M90 118 L210 118" stroke="#2F5FA8" stroke-opacity="1" stroke-width="6"/>${shine(120, 88, 16, 8, .45)}`,
      bun: `<circle cx="150" cy="62" r="40" fill="${hair}"/>${shine(136, 48, 12, 8, .35)}
        <path d="M72 200 Q60 100 150 88 Q240 100 228 200 Q214 150 196 130 Q150 150 104 130 Q86 150 72 200Z" fill="${hair}"/>
        <path d="M72 196 Q66 250 84 276 L96 270 Q86 236 90 200Z M228 196 Q234 250 216 276 L204 270 Q214 236 210 200Z" fill="${hair}"/>
        <path d="M176 44 L214 30" stroke="#E2B13C" stroke-opacity="1" stroke-width="7"/><circle cx="214" cy="30" r="10" fill="${F('#E2483D')}"/>`,
      straw: `<path d="M20 150 Q150 30 280 150 Q150 128 20 150Z" fill="${F('#D9B45A')}"/>${shine(120, 100, 30, 10, .35)}`,
    };
    const beards = {
      none: '',
      mustache: `<path d="M120 236 Q150 222 180 236 Q164 248 150 242 Q136 248 120 236Z" fill="${hair}"/>`,
      goatee: `<path d="M120 236 Q150 222 180 236 Q164 248 150 242 Q136 248 120 236Z" fill="${hair}"/><path d="M136 246 Q150 300 164 246Z" fill="${hair}"/>`,
      long: `<path d="M118 236 Q150 222 182 236 Q166 250 150 244 Q134 250 118 236Z" fill="${hair}"/><path d="M126 246 Q150 370 174 246Z" fill="${hair}"/>`,
      full: `<path d="M82 196 Q84 286 150 300 Q216 286 218 196 Q196 236 150 238 Q104 236 82 196Z" fill="${hair}"/>`,
    };
    const beard = opt.beard || 'none';
    const mouthY = beard === 'full' ? 222 : 218;
    const brow = opt.angry
      ? `<path d="M104 160 L140 172 M196 160 L160 172" fill="none" stroke-width="9" stroke-opacity=".95"/>`
      : opt.old ? `<path d="M106 164 Q122 156 138 164 M162 164 Q178 156 194 164" fill="none" stroke="${hairC}" stroke-opacity="1" stroke-width="9"/>` : '';
    const lab = opt.label ? `<rect x="104" y="380" width="92" height="56" rx="12" fill="${F('#FFFDF2')}"/><text x="150" y="424" text-anchor="middle" font-family="HKSerif" font-size="40" fill="#2B2140" stroke="none">${opt.label}</text>` : '';
    return svg('0 0 300 480', D, G(`
      ${hat === 'bun' ? '' : ''}
      <path d="M92 282 Q150 262 208 282 L238 474 L62 474 Z" fill="${robe}"/>
      ${shine(118, 318, 22, 12, .3)}
      <path d="M128 280 L150 340 L172 280" fill="${F(opt.inner || '#FFFFFF')}"/>
      <rect x="90" y="388" width="120" height="24" rx="10" fill="${belt}"/>
      ${lab}
      <g class="p-larm" style="transform-box:view-box;transform-origin:96px 292px">
        <path d="M96 290 Q52 320 50 384 L80 392 Q80 346 106 318 Z" fill="${robe}"/>
        ${item(opt.lhold, 62, 398, -1)}
        <circle cx="64" cy="396" r="18" fill="${skin}"/>
      </g>
      <g class="p-arm" style="transform-box:view-box;transform-origin:204px 292px">
        <path d="M204 290 Q248 320 250 384 L220 392 Q220 346 194 318 Z" fill="${robe}"/>
        ${item(opt.hold, 238, 398, 1)}
        <circle cx="236" cy="396" r="18" fill="${skin}"/>
      </g>
      <rect x="134" y="236" width="32" height="44" fill="${skin}"/>
      <ellipse cx="150" cy="168" rx="74" ry="80" fill="${skin}"/>
      ${shine(124, 120, 26, 16, .45)}
      ${hats[hat] || ''}
      ${brow}
      <g class="p-eo"${hide(eyes === 'open')}><ellipse cx="124" cy="184" rx="9" ry="11" fill="#2B2140" stroke="none"/><ellipse cx="176" cy="184" rx="9" ry="11" fill="#2B2140" stroke="none"/>${shine(127, 180, 3, 3, .9)}${shine(179, 180, 3, 3, .9)}</g>
      <g class="p-eh"${hide(eyes === 'happy')}><path d="M112 188 Q124 174 136 188 M164 188 Q176 174 188 188" fill="none" stroke-width="7" stroke-opacity=".9"/></g>
      <g class="p-ec"${hide(eyes === 'closed')}><path d="M112 184 Q124 194 136 184 M164 184 Q176 194 188 184" fill="none" stroke-width="7" stroke-opacity=".9"/></g>
      <ellipse cx="102" cy="210" rx="13" ry="8" fill="#F29B8B" opacity=".6" stroke="none"/>
      <ellipse cx="198" cy="210" rx="13" ry="8" fill="#F29B8B" opacity=".6" stroke="none"/>
      ${beards[beard] || ''}
      <path class="p-m-smile" d="M132 ${mouthY} Q150 ${mouthY + 16} 168 ${mouthY}" fill="none" stroke-width="6" stroke-opacity=".9"${hide(face === 'smile')}/>
      <path class="p-m-grin" d="M128 ${mouthY - 4} Q150 ${mouthY + 26} 172 ${mouthY - 4}Z" fill="#7A2E2E"${hide(face === 'grin')}/>
      <ellipse class="p-m-o" cx="150" cy="${mouthY + 6}" rx="11" ry="14" fill="#7A2E2E"${hide(face === 'o')}/>
      <path class="p-m-sad" d="M134 ${mouthY + 10} Q150 ${mouthY - 4} 166 ${mouthY + 10}" fill="none" stroke-width="6" stroke-opacity=".9"${hide(face === 'sad')}/>
      <path class="p-m-flat" d="M136 ${mouthY + 4} L164 ${mouthY + 4}" fill="none" stroke-width="6" stroke-opacity=".9"${hide(face === 'flat')}/>
      <g class="p-tears"${hide(opt.tears)}><path d="M118 196 Q110 226 118 236 Q126 226 118 196Z M182 196 Q174 226 182 236 Q190 226 182 196Z" fill="#8FD3FF" stroke="#3A8CC9"/></g>
      <g class="p-sweat"${hide(opt.sweat)}><path d="M226 110 Q214 136 226 146 Q238 136 226 110Z" fill="#8FD3FF" stroke="#3A8CC9"/></g>
      <g class="p-zz"${hide(opt.zz)}><text x="220" y="80" font-family="HKBlack" font-size="54" fill="#4A6FD8" stroke="none">Z</text><text x="256" y="40" font-family="HKBlack" font-size="38" fill="#4A6FD8" stroke="none">z</text></g>
    `));
  }

  // ------------------------------------------------------------------ props
  const P = {};
  P.gourd = (o = {}) => { const D = Defs(), c = D.f(o.color || '#E9C25A');
    return svg('0 0 300 380', D, G(`<path d="M150 20 Q170 6 186 14" fill="none" stroke="#6B8E3A" stroke-opacity="1" stroke-width="10"/>
      <ellipse cx="150" cy="96" rx="56" ry="62" fill="${c}"/><ellipse cx="150" cy="250" rx="122" ry="118" fill="${c}"/>
      ${shine(110, 196, 34, 22, .5)}${shine(130, 70, 14, 10, .5)}<path d="M150 150 Q140 250 150 360" fill="none" stroke-opacity=".25"/>
      ${o.face ? `<ellipse cx="116" cy="250" rx="9" ry="11" fill="#2B2140" stroke="none"/><ellipse cx="184" cy="250" rx="9" ry="11" fill="#2B2140" stroke="none"/><path d="M134 278 Q150 294 166 278" fill="none" stroke-width="6" stroke-opacity=".9"/>` : ''}`)); };
  P.tree = (o = {}) => { const D = Defs(), tr = D.f('#8B5A2B'), lf = D.f(o.leaf || '#5DBB6B');
    return svg('0 0 460 520', D, G(`<path d="M200 520 Q214 420 170 360 Q140 320 120 330 L132 300 Q180 300 210 340 Q220 260 180 220 L206 206 Q250 270 240 340 Q280 280 340 280 L344 306 Q290 312 262 370 Q246 430 270 520Z" fill="${tr}"/>
      <circle cx="140" cy="200" r="100" fill="${lf}"/><circle cx="280" cy="150" r="120" fill="${lf}"/><circle cx="360" cy="260" r="80" fill="${lf}"/><circle cx="210" cy="250" r="90" fill="${lf}"/>
      ${shine(240, 90, 40, 20, .35)}${shine(110, 150, 26, 14, .35)}
      <circle cx="232" cy="420" r="10" fill="#5A3A1E" stroke="none"/><circle cx="214" cy="460" r="7" fill="#5A3A1E" stroke="none"/>`)); };
  P.pine = () => { const D = Defs(), g = D.f('#2E8B57');
    return svg('0 0 240 420', D, G(`<rect x="106" y="300" width="28" height="120" rx="8" fill="${D.f('#8B5A2B')}"/>
      <path d="M120 10 L200 150 L40 150Z M120 90 L220 240 L20 240Z M120 170 L234 320 L6 320Z" fill="${g}"/>${shine(96, 110, 16, 10, .3)}`)); };
  P.bamboo = (o = {}) => { const D = Defs(), g = D.f('#6CC28A');
    return svg('0 0 260 520', D, G([40, 120, 200].map((x, i) => `<rect x="${x}" y="${20 + i * 30}" width="34" height="${500 - i * 30}" rx="14" fill="${g}"/>` +
      [140, 280, 420].map(y => `<path d="M${x} ${y + i * 10} L${x + 34} ${y + i * 10}" stroke-opacity=".6"/>`).join('') +
      `<path d="M${x + 34} ${100 + i * 40} Q${x + 80} ${70 + i * 40} ${x + 100} ${100 + i * 40} Q${x + 70} ${110 + i * 40} ${x + 34} ${104 + i * 40}Z" fill="${g}"/>`).join(''))); };
  P.jar = (o = {}) => { const D = Defs();
    return svg('0 0 240 280', D, G(`<rect x="40" y="70" width="160" height="190" rx="40" fill="${D.f(o.color || '#8FD3FF')}"/>
      <rect x="54" y="30" width="132" height="54" rx="18" fill="${D.f('#E2483D')}"/>${shine(80, 110, 20, 30, .5)}
      <rect x="66" y="140" width="108" height="70" rx="14" fill="${D.f('#FFFDF2')}"/>
      <text x="120" y="190" text-anchor="middle" font-family="HKSerif" font-size="40" fill="#2B2140" stroke="none">${o.text || '秘方'}</text>`)); };
  P.boat = (o = {}) => { const D = Defs();
    return svg('0 0 420 300', D, G(`${o.sail === false ? '' : `<path d="M200 30 L200 200" stroke="#8B5A2B" stroke-opacity="1" stroke-width="10"/><path d="M206 40 Q300 110 206 190Z" fill="${D.f(o.sailc || '#FFFDF2')}"/>`}
      <path d="M20 190 L400 190 Q370 280 210 280 Q60 280 20 190Z" fill="${D.f(o.color || '#B5763A')}"/>${shine(120, 214, 60, 10, .35)}
      ${o.flag ? `<text x="250" y="140" font-family="HKSerif" font-size="64" fill="#E2483D" stroke="none">${o.flag}</text>` : ''}`)); };
  P.bi = () => { const D = Defs();
    return svg('0 0 300 300', D, G(`<circle cx="150" cy="150" r="140" fill="${D.f('#7FD6B0')}"/><circle cx="150" cy="150" r="46" fill="#FFFFFF" fill-opacity=".0"/>
      <circle cx="150" cy="150" r="46" fill="${D.f('#CFF3E2')}"/>${shine(96, 86, 40, 22, .6)}
      ${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${150 + 95 * Math.cos(a * Math.PI / 180)}" cy="${150 + 95 * Math.sin(a * Math.PI / 180)}" r="10" fill="#4FB98C" stroke="none"/>`).join('')}`)); };
  P.pillar = () => { const D = Defs();
    return svg('0 0 180 760', D, G(`<rect x="10" y="0" width="160" height="40" rx="10" fill="${D.f('#E8B23A')}"/>
      <rect x="30" y="40" width="120" height="680" fill="${D.f('#C8372D')}"/>${shine(64, 200, 12, 120, .3)}
      <rect x="10" y="720" width="160" height="40" rx="10" fill="${D.f('#E8B23A')}"/>`)); };
  P.fou = () => { const D = Defs();
    return svg('0 0 260 240', D, G(`<path d="M60 40 L200 40 L230 150 Q130 250 30 150Z" fill="${D.f('#A9673A')}"/><ellipse cx="130" cy="40" rx="76" ry="18" fill="${D.f('#7A4A2A')}"/>${shine(90, 90, 20, 30, .35)}
      <path d="M60 110 L210 110" stroke-opacity=".4"/>`)); };
  P.fish = (o = {}) => { const D = Defs();
    return svg('0 0 340 200', D, G(`<path d="M300 100 L340 40 L340 160Z" fill="${D.f(o.color || '#FF9C5A')}"/>
      <ellipse cx="170" cy="100" rx="140" ry="76" fill="${D.f(o.color || '#FF9C5A')}"/>${shine(120, 64, 50, 16, .5)}
      <circle cx="80" cy="86" r="14" fill="#fff"/><circle cx="78" cy="86" r="7" fill="#2B2140" stroke="none"/>
      <path d="M150 60 Q130 100 150 140 M190 60 Q170 100 190 140" fill="none" stroke-opacity=".35"/>`)); };
  P.paw = () => { const D = Defs(), c = D.f('#8A5A3A');
    return svg('0 0 300 300', D, G(`<ellipse cx="150" cy="190" rx="100" ry="90" fill="${c}"/>${[[60, 90], [120, 50], [185, 50], [245, 90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="40" fill="${c}"/>`).join('')}
      <ellipse cx="150" cy="200" rx="56" ry="46" fill="${D.f('#E9A07A')}"/>${shine(110, 150, 30, 16, .35)}`)); };
  P.heart = (o = {}) => { const D = Defs();
    return svg('0 0 300 280', D, G(`<path d="M150 270 Q20 170 20 90 Q20 20 90 20 Q130 20 150 60 Q170 20 210 20 Q280 20 280 90 Q280 170 150 270Z" fill="${D.f(o.color || '#FF6B7A')}"/>${shine(90, 80, 34, 20, .55)}
      ${o.text ? `<text x="150" y="170" text-anchor="middle" font-family="HKSerif" font-size="${o.fs || 90}" fill="#FFFFFF" stroke="none">${o.text}</text>` : ''}`)); };
  P.lantern = (o = {}) => { const D = Defs();
    return svg('0 0 200 300', D, G(`<path d="M100 0 L100 40" stroke="#8B5A2B" stroke-opacity="1" stroke-width="6"/><rect x="60" y="34" width="80" height="20" rx="6" fill="${D.f('#E8B23A')}"/>
      <ellipse cx="100" cy="140" rx="90" ry="96" fill="${D.f(o.color || '#E2483D')}"/>${shine(64, 96, 22, 30, .45)}
      <path d="M100 46 Q40 140 100 234 M100 46 Q160 140 100 234" fill="none" stroke-opacity=".35"/>
      <rect x="60" y="226" width="80" height="20" rx="6" fill="${D.f('#E8B23A')}"/><path d="M80 246 L76 296 M100 246 L100 300 M120 246 L124 296" stroke="#E8B23A" stroke-opacity="1" stroke-width="6"/>
      ${o.text ? `<text x="100" y="164" text-anchor="middle" font-family="HKSerif" font-size="64" fill="#FFE27A" stroke="none">${o.text}</text>` : ''}`)); };
  P.moon = () => { const D = Defs();
    return svg('0 0 300 300', D, G(`<circle cx="150" cy="150" r="130" fill="${D.f('#FFF0A8')}"/>${shine(104, 96, 40, 24, .6)}
      <circle cx="190" cy="180" r="18" fill="#F0D670" stroke="none" opacity=".6"/><circle cx="110" cy="200" r="12" fill="#F0D670" stroke="none" opacity=".6"/>
      <ellipse cx="116" cy="150" rx="9" ry="11" fill="#2B2140" stroke="none"/><ellipse cx="184" cy="150" rx="9" ry="11" fill="#2B2140" stroke="none"/><path d="M130 184 Q150 198 170 184" fill="none" stroke-width="6" stroke-opacity=".8"/>`)); };
  P.winepot = () => { const D = Defs();
    return svg('0 0 240 300', D, G(`<path d="M80 60 L160 60 L150 100 Q230 140 220 220 Q200 290 120 290 Q40 290 20 220 Q10 140 90 100Z" fill="${D.f('#5EA0D8')}"/>
      <rect x="76" y="30" width="88" height="34" rx="10" fill="${D.f('#E2483D')}"/>${shine(70, 170, 20, 34, .45)}
      <rect x="70" y="160" width="100" height="76" rx="12" fill="${D.f('#FFFDF2')}"/><text x="120" y="216" text-anchor="middle" font-family="HKSerif" font-size="52" fill="#2B2140" stroke="none">酒</text>`)); };
  P.waves = (o = {}) => { const D = Defs(), c = D.f(o.color || '#4FA3E0');
    return svg('0 0 1080 300', D, G(`<path d="M0 120 Q90 40 180 120 Q270 200 360 120 Q450 40 540 120 Q630 200 720 120 Q810 40 900 120 Q990 200 1080 120 L1080 300 L0 300Z" fill="${c}"/>
      ${[90, 450, 810].map(x => `<path d="M${x - 40} 80 Q${x} 10 ${x + 50} 70 Q${x + 20} 50 ${x} 80Z" fill="#FFFFFF"/>`).join('')}
      ${shine(300, 160, 120, 14, .3)}`)); };
  P.leaf = (o = {}) => { const D = Defs();
    return svg('0 0 200 200', D, G(`<path d="M100 190 L100 150 M100 150 Q10 140 20 70 Q40 90 50 60 Q70 80 100 10 Q130 80 150 60 Q160 90 180 70 Q190 140 100 150Z" fill="${D.f(o.color || '#E8A23A')}"/>
      <path d="M100 150 L100 40 M100 110 L60 80 M100 110 L140 80" fill="none" stroke-opacity=".4"/>`)); };
  P.horse = (o = {}) => { const D = Defs(), c = D.f(o.color || '#C98A4A');
    return svg('0 0 450 340', D, G(`<rect x="110" y="200" width="30" height="130" rx="12" fill="${c}"/><rect x="290" y="200" width="30" height="130" rx="12" fill="${c}"/>
      <rect x="150" y="210" width="28" height="120" rx="12" fill="${c}"/><rect x="250" y="210" width="28" height="120" rx="12" fill="${c}"/>
      <ellipse cx="215" cy="190" rx="140" ry="70" fill="${c}"/>${shine(170, 150, 50, 14, .35)}
      <path d="M310 180 Q320 110 350 84 L392 108 Q372 140 362 206Z" fill="${c}"/><ellipse cx="392" cy="112" rx="54" ry="30" fill="${c}" transform="rotate(35 392 112)"/>
      <path d="M346 70 L354 40 L368 74Z" fill="${c}"/>
      <path d="M340 86 Q316 130 310 176" fill="none" stroke="${o.mane || '#5A3A1E'}" stroke-opacity="1" stroke-width="18"/>
      <path d="M80 170 Q30 200 50 260" fill="none" stroke="${o.mane || '#5A3A1E'}" stroke-opacity="1" stroke-width="18"/>
      <circle cx="382" cy="96" r="7" fill="#2B2140" stroke="none"/>${o.tired ? `<path d="M370 116 Q382 128 394 120" fill="none" stroke-width="4"/>` : ''}`)); };
  P.worm = () => { const D = Defs(), c = D.f('#E98A8A');
    return svg('0 0 320 160', D, G(`<path d="M20 110 Q60 40 110 100 Q160 160 210 90 Q250 40 290 80" fill="none" stroke="${LINE}" stroke-opacity=".55" stroke-width="50"/>
      <path d="M20 110 Q60 40 110 100 Q160 160 210 90 Q250 40 290 80" fill="none" stroke="${c}" stroke-opacity="1" stroke-width="42"/>
      <circle cx="286" cy="72" r="5" fill="#2B2140" stroke="none"/><circle cx="300" cy="80" r="5" fill="#2B2140" stroke="none"/>`)); };
  P.crab = () => { const D = Defs(), c = D.f('#E2483D');
    return svg('0 0 340 260', D, G(`${[0, 1, 2, 3].map(i => `<path d="M${110 - i * 6} ${150 + i * 18} L${40 - i * 4} ${180 + i * 22}" stroke="#C8372D" stroke-opacity="1" stroke-width="12"/><path d="M${230 + i * 6} ${150 + i * 18} L${300 + i * 4} ${180 + i * 22}" stroke="#C8372D" stroke-opacity="1" stroke-width="12"/>`).join('')}
      <ellipse cx="170" cy="160" rx="110" ry="70" fill="${c}"/>${shine(130, 130, 34, 14, .45)}
      <circle cx="60" cy="70" r="40" fill="${c}"/><circle cx="280" cy="70" r="40" fill="${c}"/><path d="M50 50 L80 60 M290 50 L260 60" stroke-width="10"/>
      <circle cx="140" cy="100" r="16" fill="#fff"/><circle cx="200" cy="100" r="16" fill="#fff"/><circle cx="140" cy="100" r="7" fill="#2B2140" stroke="none"/><circle cx="200" cy="100" r="7" fill="#2B2140" stroke="none"/>
      <path d="M144 190 Q170 176 196 190" fill="none" stroke-width="6" stroke-opacity=".8"/>`)); };
  P.plant = (o = {}) => { const D = Defs(), c = D.f(o.color || '#3F7AD8');
    return svg('0 0 240 300', D, G(`${[-40, -14, 14, 40].map((a, i) => `<ellipse cx="120" cy="${130 - i % 2 * 20}" rx="22" ry="${90 + i % 2 * 16}" fill="${c}" transform="rotate(${a} 120 220)"/>`).join('')}
      ${shine(104, 80, 6, 26, .4)}<path d="M60 210 L180 210 L164 300 L76 300Z" fill="${D.f('#C98A4A')}"/>`)); };
  P.ice = () => { const D = Defs();
    return svg('0 0 240 240', D, G(`<rect x="20" y="20" width="200" height="200" rx="34" fill="${D.f('#BFE6FF')}" fill-opacity=".95"/>${shine(80, 70, 40, 20, .7)}
      <path d="M60 170 L100 130 M150 70 L180 50" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="8"/>`)); };
  P.dog = () => { const D = Defs(), c = D.f('#E0A55E');
    return svg('0 0 320 300', D, G(`<ellipse cx="170" cy="210" rx="110" ry="70" fill="${c}"/><rect x="90" y="230" width="34" height="66" rx="12" fill="${c}"/><rect x="220" y="230" width="34" height="66" rx="12" fill="${c}"/>
      <path d="M270 190 Q320 150 300 120" fill="none" stroke="${LINE}" stroke-opacity=".55" stroke-width="22"/><path d="M270 190 Q320 150 300 120" fill="none" stroke="#E0A55E" stroke-opacity="1" stroke-width="14"/>
      <circle cx="90" cy="120" r="76" fill="${c}"/>${shine(66, 84, 22, 14, .45)}
      <path d="M30 70 Q10 150 40 170 L60 100Z M150 70 Q170 150 140 170 L120 100Z" fill="${D.f('#9A6532')}"/>
      <ellipse cx="66" cy="120" rx="8" ry="10" fill="#2B2140" stroke="none"/><ellipse cx="114" cy="120" rx="8" ry="10" fill="#2B2140" stroke="none"/>
      <ellipse cx="90" cy="150" rx="16" ry="11" fill="#2B2140" stroke="none"/><path d="M90 168 Q80 196 96 196" fill="#FF7A8A" stroke-width="3"/>`)); };
  P.phone = () => { const D = Defs();
    return svg('0 0 160 280', D, G(`<rect x="10" y="10" width="140" height="260" rx="26" fill="${D.f('#3B3F52')}"/><rect x="24" y="36" width="112" height="196" rx="10" fill="${D.f('#7FD0FF')}"/>
      <rect x="36" y="56" width="88" height="16" rx="6" fill="#fff" stroke="none" opacity=".8"/><rect x="36" y="86" width="60" height="16" rx="6" fill="#fff" stroke="none" opacity=".8"/><circle cx="80" cy="252" r="9" fill="#888" stroke="none"/>`)); };
  P.bed = () => { const D = Defs();
    return svg('0 0 460 260', D, G(`<rect x="20" y="120" width="420" height="80" rx="20" fill="${D.f('#B5763A')}"/><rect x="20" y="60" width="40" height="190" rx="12" fill="${D.f('#8B5A2B')}"/>
      <rect x="400" y="100" width="40" height="150" rx="12" fill="${D.f('#8B5A2B')}"/><rect x="60" y="96" width="340" height="50" rx="20" fill="${D.f('#FFFDF2')}"/>
      <rect x="160" y="80" width="240" height="70" rx="26" fill="${D.f('#8FB8F0')}"/>${shine(240, 96, 50, 10, .4)}`)); };
  P.hammock = () => { const D = Defs();
    return svg('0 0 520 220', D, G(`<path d="M10 40 Q260 260 510 40" fill="none" stroke="#8B5A2B" stroke-opacity="1" stroke-width="8"/>
      <path d="M40 60 Q260 230 480 60 Q260 170 40 60Z" fill="${D.f('#F2A65A')}"/><path d="M80 80 Q260 200 440 80" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="10"/>`)); };
  P.book = (o = {}) => { const D = Defs();
    return svg('0 0 300 360', D, G(`<rect x="30" y="20" width="240" height="320" rx="22" fill="${D.f(o.color || '#E2483D')}"/><rect x="30" y="20" width="36" height="320" rx="12" fill="${D.f(dark(o.color || '#E2483D', .2))}"/>
      ${shine(120, 60, 50, 14, .4)}<rect x="88" y="90" width="150" height="190" rx="14" fill="${D.f('#FFFDF2')}"/>
      <text x="163" y="${o.text && o.text.length > 2 ? 210 : 220}" text-anchor="middle" font-family="HKSerif" font-size="${o.fs || (o.text && o.text.length > 2 ? 56 : 92)}" fill="#2B2140" stroke="none" ${o.text && o.text.length > 2 ? 'writing-mode="tb" y="110"' : ''}>${o.text || '書'}</text>`)); };
  P.compass = () => { const D = Defs();
    return svg('0 0 260 260', D, G(`<circle cx="130" cy="130" r="118" fill="${D.f('#E8B23A')}"/><circle cx="130" cy="130" r="92" fill="${D.f('#FFFDF2')}"/>
      <path d="M130 50 L150 130 L130 210 L110 130Z" fill="#E2483D"/><path d="M130 130 L150 130 L130 210 L110 130Z" fill="#4A6FD8"/><circle cx="130" cy="130" r="12" fill="#2B2140" stroke="none"/>`)); };
  P.bulb = (o = {}) => { const D = Defs();
    return svg('0 0 220 300', D, G(`${o.on === false ? '' : `<circle cx="110" cy="110" r="106" fill="#FFF3A0" opacity=".55" stroke="none"/>`}
      <circle cx="110" cy="110" r="84" fill="${D.f(o.on === false ? '#C9C9D6' : '#FFE04D')}"/>${shine(80, 80, 24, 16, .7)}
      <rect x="74" y="186" width="72" height="70" rx="12" fill="${D.f('#8E96A8')}"/><path d="M74 210 L146 210 M74 232 L146 232" stroke-opacity=".5"/>`)); };
  P.sword = () => { const D = Defs();
    return svg('0 0 120 420', D, G(`<path d="M60 10 L80 60 L80 300 L40 300 L40 60Z" fill="${D.f('#D5DEEE')}"/>${shine(52, 140, 6, 80, .6)}
      <rect x="10" y="296" width="100" height="24" rx="10" fill="${D.f('#E8B23A')}"/><rect x="46" y="320" width="28" height="80" rx="10" fill="${D.f('#7A4A2A')}"/>`)); };
  P.city = (o = {}) => { const D = Defs(), c = D.f(o.color || '#C9A87A');
    return svg('0 0 300 260', D, G(`<rect x="20" y="90" width="260" height="160" rx="10" fill="${c}"/>
      ${[20, 80, 140, 200, 250].map(x => `<rect x="${x}" y="70" width="30" height="30" fill="${c}"/>`).join('')}
      <path d="M120 250 L120 180 Q150 150 180 180 L180 250Z" fill="${D.f('#5A3A1E')}"/>${shine(80, 120, 40, 10, .3)}
      ${o.text ? `<rect x="96" y="104" width="108" height="56" rx="10" fill="${D.f('#FFFDF2')}"/><text x="150" y="148" text-anchor="middle" font-family="HKSerif" font-size="44" fill="#2B2140" stroke="none">${o.text}</text>` : ''}`)); };
  P.letter = (o = {}) => { const D = Defs();
    return svg('0 0 420 300', D, G(`<rect x="10" y="10" width="400" height="280" rx="20" fill="${D.f('#FFFDF2')}"/><path d="M10 20 L210 160 L410 20" fill="none"/>
      <circle cx="210" cy="160" r="34" fill="${D.f('#E2483D')}"/><text x="210" y="176" text-anchor="middle" font-family="HKSerif" font-size="40" fill="#fff" stroke="none">${o.seal || '信'}</text>`)); };
  P.flower = (o = {}) => { const D = Defs(), c = D.f(o.color || '#FF8FB1');
    return svg('0 0 200 300', D, G(`<path d="M100 300 Q96 220 100 150" stroke="#4FA572" stroke-opacity="1" stroke-width="10" fill="none"/><path d="M100 230 Q140 200 160 220 Q130 250 100 236Z" fill="${D.f('#6CC28A')}"/>
      ${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${100 + 42 * Math.cos(a * Math.PI / 180)}" cy="${100 + 42 * Math.sin(a * Math.PI / 180)}" rx="38" ry="38" fill="${c}"/>`).join('')}
      <circle cx="100" cy="100" r="28" fill="${D.f('#FFD84D')}"/>${shine(90, 90, 8, 6, .6)}`)); };
  P.lotus = () => { const D = Defs();
    return svg('0 0 300 200', D, G(`<ellipse cx="150" cy="150" rx="140" ry="44" fill="${D.f('#5DBB6B')}"/>${shine(110, 136, 40, 8, .35)}
      <path d="M150 140 Q110 60 150 20 Q190 60 150 140Z" fill="${D.f('#FF9CC0')}"/><path d="M150 140 Q90 100 100 50 Q140 80 150 140Z M150 140 Q210 100 200 50 Q160 80 150 140Z" fill="${D.f('#FFB6D0')}"/>`)); };
  P.firework = (o = {}) => { const c = o.color || '#FFD84D';
    return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6;
      return `<path d="M${150 + 40 * Math.cos(a)} ${150 + 40 * Math.sin(a)} L${150 + 130 * Math.cos(a)} ${150 + 130 * Math.sin(a)}" stroke="${c}" stroke-width="12" stroke-linecap="round"/><circle cx="${150 + 142 * Math.cos(a)}" cy="${150 + 142 * Math.sin(a)}" r="9" fill="#fff"/>`; }).join('')}</svg>`; };
  P.star = (o = {}) => { const D = Defs();
    return svg('0 0 200 200', D, G(`<path d="M100 10 L124 74 L192 76 L138 118 L158 186 L100 146 L42 186 L62 118 L8 76 L76 74Z" fill="${D.f(o.color || '#FFD84D')}"/>${shine(84, 70, 16, 10, .6)}`)); };
  P.coin = (o = {}) => { const D = Defs();   // big glowing character disc
    return svg('0 0 300 300', D, G(`${o.glow ? `<circle cx="150" cy="150" r="146" fill="${o.glow}" opacity=".45" stroke="none"/>` : ''}
      <circle cx="150" cy="150" r="124" fill="${D.f(o.color || '#E2483D')}"/>${shine(108, 96, 40, 22, .5)}
      <text x="150" y="${150 + (o.fs || 150) * .36}" text-anchor="middle" font-family="HKSerif" font-size="${o.fs || 150}" fill="${o.fg || '#FFFFFF'}" stroke="none">${o.text || '仁'}</text>`)); };
  P.menu = (o = {}) => { const D = Defs();
    return svg('0 0 420 520', D, G(`<rect x="10" y="10" width="400" height="500" rx="30" fill="${D.f('#FFFDF2')}"/><rect x="10" y="10" width="400" height="100" rx="30" fill="${D.f('#E2483D')}"/>
      <text x="210" y="80" text-anchor="middle" font-family="HKBlack" font-size="56" fill="#fff" stroke="none">${o.title || 'MENU'}</text>`)); };
  P.arrow = (o = {}) => `<svg viewBox="0 0 300 140" xmlns="http://www.w3.org/2000/svg"><path d="M14 70 L210 70" stroke="#2B2140" stroke-width="34" stroke-linecap="round"/><path d="M190 14 L290 70 L190 126Z" fill="#2B2140"/>
      <path d="M14 70 L210 70" stroke="${o.color || '#E2483D'}" stroke-width="20" stroke-linecap="round"/><path d="M200 34 L268 70 L200 106Z" fill="${o.color || '#E2483D'}"/></svg>`;
  P.cross = () => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><path d="M30 30 L170 170 M170 30 L30 170" stroke="#2B2140" stroke-width="44" stroke-linecap="round"/><path d="M30 30 L170 170 M170 30 L30 170" stroke="#E2483D" stroke-width="28" stroke-linecap="round"/></svg>`;
  P.tick = () => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><path d="M24 104 L80 160 L178 40" fill="none" stroke="#2B2140" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 104 L80 160 L178 40" fill="none" stroke="#3FAE6B" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  P.spring = () => { const D = Defs();
    return svg('0 0 520 260', D, G(`<ellipse cx="130" cy="150" rx="110" ry="70" fill="${D.f('#9A9AAE')}"/><ellipse cx="380" cy="190" rx="130" ry="60" fill="${D.f('#8A8AA0')}"/>
      ${shine(100, 110, 30, 12, .4)}<path d="M0 60 Q140 40 250 110 Q340 170 520 150" fill="none" stroke="#7FD0FF" stroke-opacity="1" stroke-width="36"/>
      <path d="M0 60 Q140 40 250 110 Q340 170 520 150" fill="none" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="8" stroke-dasharray="30 40" class="flow"/>`)); };
  P.drum = (o = {}) => { const D = Defs();   // 瑟/樂器 stand-in: a zither
    return svg('0 0 460 160', D, G(`<path d="M20 60 Q230 20 440 60 L440 120 Q230 90 20 120Z" fill="${D.f('#A9673A')}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M40 ${70 + i * 7} Q230 ${36 + i * 7} 420 ${70 + i * 7}" fill="none" stroke="#FFF2C4" stroke-opacity="1" stroke-width="3"/>`).join('')}`)); };
  P.smoke = () => { const D = Defs();
    return svg('0 0 300 300', D, G(`<circle cx="110" cy="190" r="70" fill="${D.f('#9A96A8')}"/><circle cx="190" cy="160" r="80" fill="${D.f('#B4B0C2')}"/><circle cx="150" cy="90" r="60" fill="${D.f('#C9C6D6')}"/>`)); };
  P.house = (o = {}) => { const D = Defs();
    return svg('0 0 420 360', D, G(`<path d="M20 150 L210 20 L400 150Z" fill="${D.f(o.roof || '#5A6272')}"/><rect x="50" y="150" width="320" height="200" fill="${D.f(o.wall || '#F4E6C4')}"/>
      <rect x="90" y="190" width="100" height="90" rx="8" fill="${D.f(o.win || '#3B3F66')}"/><path d="M140 190 L140 280 M90 235 L190 235" stroke-opacity=".6"/>
      <rect x="240" y="210" width="90" height="140" rx="8" fill="${D.f('#8B5A2B')}"/>${shine(140, 110, 40, 10, .3)}`)); };
  P.window = () => { const D = Defs();
    return svg('0 0 300 340', D, G(`<rect x="10" y="10" width="280" height="320" rx="20" fill="${D.f('#8B5A2B')}"/><rect x="34" y="34" width="232" height="272" rx="10" fill="${D.f('#3B4A7A')}"/>
      <path d="M150 34 L150 306 M34 170 L266 170" stroke="#8B5A2B" stroke-opacity="1" stroke-width="14"/>`)); };
  P.xp = (o = {}) => `<div style="width:100%;height:100%;background:#2B2140;border-radius:30px;padding:12px;box-shadow:0 10px 0 #120c20"><div class="xpfill" style="height:100%;width:${o.v || 10}%;border-radius:20px;background:linear-gradient(90deg,#3FAE6B,#9BE07A)"></div></div>`;

  window.ART = Object.assign(window.ART || {}, { person }, P);
})();
