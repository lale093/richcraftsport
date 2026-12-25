/* วาดเสื้อจำลองเป็น SVG: jersey({style,pattern,colors,...}) คืนค่าเป็นสตริง <svg> */
(() => {
  'use strict';
  let uid = 0;

  const NECK = {
    round: { front: 'C166 74 234 74 252 38', trim: 'M148 38 C166 74 234 74 252 38' },
    v: { front: 'L200 96 L252 38', trim: 'M148 38 L200 96 L252 38' },
    polo: { front: 'L200 88 L252 38', trim: '' },
  };
  const BACK_NECK = 'C170 52 230 52 252 38';

  function shapes(style, back) {
    if (style === 'tank') {
      const neck = back ? 'C162 66 238 66 250 32' : 'C160 116 240 116 250 32';
      return {
        body: `M150 32 ${neck} L278 36 C270 104 284 138 314 154 L310 404 Q200 420 90 404 L86 154 C116 138 130 104 122 36 Z`,
        sleeve: '',
        trims: `M150 32 ${neck} M278 36 C270 104 284 138 314 154 M122 36 C130 104 116 138 86 154`,
      };
    }
    const n = NECK[style === 'long' ? 'round' : style];
    const neck = back ? BACK_NECK : n.front;
    return {
      body: `M148 38 ${neck} L308 62 C300 110 299 140 301 172 L307 402 Q200 418 93 402 L99 172 C101 140 100 110 92 62 Z`,
      sleeve: style === 'long'
        ? 'M94 61 C66 74 54 112 42 200 L20 352 L60 360 C76 292 90 226 101 168 C102 130 101 96 94 61 Z'
        : 'M94 61 C70 74 52 100 16 170 L70 204 C82 184 94 168 101 150 C102 120 101 90 94 61 Z',
      cuff: style === 'long' ? 'M22 340 L62 348' : 'M20 163 L75 197',
      trims: back ? `M148 38 ${BACK_NECK}` : n.trim,
    };
  }

  /* ลายพิมพ์ ใช้สี [พื้น, สีรอง, สีเน้น] */
  const PATTERNS = {
    stripes: ([, b, c]) => [40, 104, 168, 232, 296, 360].map((x, i) => `<rect x="${x - 18}" y="0" width="32" height="440" fill="${b}"/><rect x="${x + 17}" y="0" width="3" height="440" fill="${c}" opacity="${i % 2 ? .4 : .9}"/>`).join(''),
    shards: ([, b, c]) => `<path d="M0 300 L170 180 L120 440 L0 440Z M400 150 L250 270 L330 440 L400 440Z" fill="${b}"/><path d="M60 440 L210 250 L180 440Z M400 90 L280 230 L400 190Z M0 250 L130 190 L0 330Z" fill="${c}"/><path d="M210 440 L300 280 L270 440Z M0 120 L90 170 L0 180Z" fill="${b}" opacity=".6"/>`,
    waves: ([, b, c]) => Array.from({ length: 11 }, (_, i) => { const y = 180 + i * 26; return `<path d="M-10 ${y} C80 ${y - 60} 130 ${y + 50} 210 ${y} S340 ${y - 60} 420 ${y}" fill="none" stroke="${i % 3 ? b : c}" stroke-width="${3 + i * 1.7}"/>`; }).join(''),
    mountains: ([, b, c]) => `<path d="M0 290 L70 220 L120 270 L200 170 L270 260 L330 205 L400 280 V440 H0Z" fill="${b}"/><path d="M0 350 L90 280 L150 340 L230 250 L310 340 L400 290 V440 H0Z" fill="${c}"/><path d="M0 400 L110 340 L190 390 L280 330 L400 400 V440 H0Z" fill="#000" opacity=".35"/>`,
    chevron: ([, b, c]) => [0, 1, 2, 3, 4].map(i => `<path d="M0 ${150 + i * 58} L200 ${245 + i * 58} L400 ${150 + i * 58} v${30 - i * 4} L200 ${275 + i * 54} L0 ${180 + i * 54}Z" fill="${i % 2 ? c : b}"/>`).join(''),
    sash: ([, b, c]) => `<path d="M0 60 L60 20 L400 340 V440 L330 440Z" fill="${b}"/><path d="M40 20 L64 6 L400 320 V344Z M0 82 L0 98 L320 440 H338Z" fill="${c}"/>`,
    camo: ([, b, c]) => `<g fill="${b}"><path d="M20 120c60-40 90 20 140 0s60 50 10 70-60 10-90 30-90-60-60-100zM240 60c50-20 120 10 130 60s-60 30-80 60-100-90-50-120zM60 290c50-30 70 20 120 10s80 60 20 80-60-10-100 10-90-70-40-100zM270 260c40-30 90 10 110 50s-50 90-90 60-60-80-20-110z"/></g><g fill="${c}"><path d="M150 210c30-20 70 0 90 20s-10 50-50 40-70-40-40-60zM20 220c20-10 50 10 40 40s-50 20-60 0 0-30 20-40zM310 190c30 0 60 30 40 50s-50 10-60-10 0-40 20-40zM200 370c30-20 60 0 60 30s-70 30-80 10 0-30 20-40z"/></g>`,
    halftone: ([, b, c]) => { let o = ''; for (let y = 0; y < 17; y++) for (let x = 0; x < 21; x++) { const r = Math.max(0, (y - 3) * .72 - Math.abs(x - 10) * .12); if (r > .5) o += `<circle cx="${x * 20 + (y % 2) * 10}" cy="${120 + y * 18}" r="${r.toFixed(1)}"/>`; } return `<g fill="${b}">${o}</g><path d="M0 418 H400 V440 H0Z" fill="${c}"/>`; },
    bolt: ([, b, c]) => `<path d="M400 0 L230 170 L300 180 L120 440 H400Z" fill="${b}"/><path d="M250 150 L212 172 L282 184 L96 440 H122 L306 178 L238 168 L400 12 V0Z" fill="${c}"/>`,
  };

  const crest = (x, y, c, k) => `<g transform="translate(${x} ${y})"><path d="M-14 -16 H14 V4 C14 14 6 19 0 22 C-6 19 -14 14 -14 4Z" fill="${c}" stroke="${k}" stroke-width="2"/><text y="6" text-anchor="middle" font-size="19" font-weight="700" fill="${k}">RC</text></g>`;

  window.jersey = function (o = {}) {
    const { style = 'round', pattern = 'stripes', colors = ['#0b0d12', '#1ba4de', '#f8b719'], text = 'RICHCRAFT', num = '10', back = false, ink = '#fff', label = '' } = o;
    const [base, , accent] = colors, id = 'j' + (++uid), s = shapes(style, back);
    const print = `<rect width="400" height="440" fill="${base}"/>${PATTERNS[pattern](colors)}`;
    const shade = `
      <rect width="400" height="440" fill="url(#${id}s)"/>
      <g filter="url(#${id}b)" fill="none" stroke-linecap="round">
        <path d="M112 160 C150 210 128 290 146 400 M288 160 C254 214 276 300 252 400" stroke="#000" stroke-opacity=".34" stroke-width="13"/>
        <path d="M134 150 C176 220 158 300 176 400 M264 150 C236 220 250 320 228 405" stroke="#fff" stroke-opacity=".17" stroke-width="12"/>
        <path d="M100 168 C140 160 160 140 172 118 M300 168 C262 160 240 142 230 120" stroke="#000" stroke-opacity=".28" stroke-width="9"/>
      </g>`;
    const sleeve = flip => !s.sleeve ? '' : `<g${flip ? ' transform="matrix(-1 0 0 1 400 0)"' : ''}>
      <g clip-path="url(#${id}l)">${print}<rect width="400" height="440" fill="url(#${id}a)"/>
      <path d="M94 62 C104 100 102 130 100 170" stroke="#000" stroke-opacity=".55" stroke-width="14" fill="none" filter="url(#${id}b)"/></g>
      <path d="${s.cuff}" stroke="${accent}" stroke-width="9"/></g>`;
    const outline = `stroke="${ink}" stroke-width="2.5"`;
    const front = `${crest(248, 124, accent, parseInt(accent.slice(3, 5), 16) < 110 ? '#fff' : '#0b0d12')}
      <text x="152" y="138" text-anchor="middle" font-size="36" fill="${accent}">${num}</text>
      <text x="200" y="216" text-anchor="middle" font-size="50" font-style="italic" fill="${ink}" stroke="#05060a" stroke-width="7" paint-order="stroke" textLength="${Math.min(178, text.length * 22)}" lengthAdjust="spacingAndGlyphs">${text}</text>`;
    const rear = `<text x="200" y="122" text-anchor="middle" font-size="${style === 'tank' ? 30 : 38}" fill="${ink}" stroke="#05060a" stroke-width="6" paint-order="stroke">${text}</text>
      <text x="200" y="272" text-anchor="middle" font-size="184" letter-spacing="6" fill="${ink}" stroke="${accent === '#ffffff' ? '#0b0d12' : accent}" stroke-width="12" paint-order="stroke">${num}</text>`;
    const polo = style !== 'polo' || back ? '' : `<path d="M200 88 V150" stroke="#000" stroke-opacity=".45" stroke-width="18"/><path d="M200 88 V150" stroke="${accent}" stroke-width="14"/>
      <g fill="#0b0d12" opacity=".7"><circle cx="200" cy="108" r="2.6"/><circle cx="200" cy="134" r="2.6"/></g>
      <path d="M146 34 C140 48 138 60 140 72 L176 102 L200 86Z M254 34 C260 48 262 60 260 72 L224 102 L200 86Z" fill="${accent}" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/>`;
    const tankBack = style === 'tank' ? 'M150 32 C162 66 238 66 250 32 C240 116 160 116 150 32Z' : 'M148 38 C168 24 232 24 252 38 L200 98Z';
    return `<svg class="jersey" viewBox="0 0 400 440" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
      <defs>
        <clipPath id="${id}c"><path d="${s.body}"/></clipPath>${s.sleeve ? `<clipPath id="${id}l"><path d="${s.sleeve}"/></clipPath>` : ''}
        <linearGradient id="${id}s"><stop offset=".2" stop-color="#000" stop-opacity=".55"/><stop offset=".36" stop-color="#000" stop-opacity="0"/><stop offset=".44" stop-color="#fff" stop-opacity=".12"/><stop offset=".66" stop-color="#000" stop-opacity=".04"/><stop offset=".8" stop-color="#000" stop-opacity=".6"/></linearGradient>
        <linearGradient id="${id}a" gradientUnits="userSpaceOnUse" x1="30" y1="80" x2="100" y2="190"><stop stop-color="#fff" stop-opacity=".14"/><stop offset=".45" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
        <filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      ${back ? '' : `<path d="${tankBack}" fill="#07080b"/><path d="${tankBack}" fill="${base}" opacity=".45"/>`}
      ${sleeve(false)}${sleeve(true)}
      <g clip-path="url(#${id}c)">${print}${back ? rear : front}${shade}</g>
      <path d="${s.trims}" fill="none" stroke="${accent}" stroke-width="9" stroke-linejoin="round"/>
      ${polo}
    </svg>`;
  };
})();
