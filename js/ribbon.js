/* ริบบิ้นเส้นด้าย: วาดบน canvas จากขอบสองเส้น เผยตามค่า progress 0..1 */
(() => {
  'use strict';
  const W = 1600, H = 900, STEPS = 150, STRANDS = 64;

  // [x, y] ของขอบ a และ b เรียงจากต้นถึงปลาย จุดที่ขอบไขว้กันคือจุดที่ริบบิ้นพลิก
  const SHAPES = {
    hero: {
      a: [[1240, -60], [1060, 170], [810, 300], [690, 430], [900, 440], [1180, 330], [1440, 340], [1330, 560], [960, 720], [560, 960]],
      b: [[1680, -40], [1360, 240], [930, 390], [720, 490], [900, 580], [1180, 470], [1400, 440], [1480, 640], [1240, 830], [1010, 980]],
    },
    s: {
      a: [[330, -60], [250, 160], [130, 420], [330, 590], [760, 480], [1180, 360], [1470, 420], [1330, 660], [1020, 960]],
      b: [[720, -60], [560, 200], [360, 420], [420, 510], [760, 650], [1170, 540], [1400, 490], [1560, 700], [1420, 960]],
    },
    loop: {
      a: [[-80, 350], [300, 290], [760, 280], [1160, 420], [1220, 640], [900, 700], [640, 560], [860, 340], [1680, 130]],
      b: [[-80, 580], [320, 500], [720, 440], [1040, 500], [1100, 580], [880, 590], [760, 540], [980, 480], [1680, 370]],
    },
    rise: {
      a: [[-80, 560], [260, 560], [560, 650], [860, 610], [1040, 380], [1280, 230], [1680, 30]],
      b: [[-80, 780], [300, 780], [600, 790], [960, 780], [1220, 560], [1400, 400], [1680, 290]],
    },
  };

  const cr = (p0, p1, p2, p3, t) => .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  function sample(pts) {
    const out = [], n = pts.length - 1;
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS * n, k = Math.min(n - 1, Math.floor(u)), t = u - k;
      const g = j => pts[Math.max(0, Math.min(n, j))];
      out.push([0, 1].map(d => cr(g(k - 1)[d], g(k)[d], g(k + 1)[d], g(k + 2)[d], t)));
    }
    return out;
  }
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  // เฉดของแต่ละเส้น: ทองเป็นหลัก แทรกเส้นฟ้าใกล้ขอบด้านหนึ่ง
  const DARK = [150, 82, 4], GOLD = [248, 176, 22], LIGHT = [255, 226, 122], BLUE = [27, 164, 222];
  const tone = i => {
    const r = Math.abs(Math.sin(i * 78.233) * 43758.5) % 1;
    if (i > 51 && i < 59) return mix(BLUE, [160, 226, 255], r * .45);
    return r < .5 ? mix(DARK, GOLD, .35 + r * 1.3) : mix(GOLD, LIGHT, (r - .5) * 1.5);
  };
  const COLORS = Array.from({ length: STRANDS }, (_, i) => tone(i));
  const cache = {};
  const get = name => cache[name] ||= (() => {
    const a = sample(SHAPES[name].a), b = sample(SHAPES[name].b);
    const w = a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]));
    return { a, b, w, max: Math.max(...w) };
  })();

  /* วาดช่วง from..to ของริบบิ้น โดยเผยถึง progress */
  window.drawRibbon = function (canvas, name, progress, from = 0, to = 1) {
    const cw = canvas.clientWidth, ch = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (!cw || !ch) return;
    const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    const ctx = canvas.getContext('2d'), { a, b, w, max } = get(name);
    // จอแคบ: ย่อแนวนอนน้อยกว่าสัดส่วนจริง ให้ริบบิ้นล้นขอบจอแทนการถูกบีบ
    const sx = Math.max(cw / W, .46), sy = Math.max(ch / H, .5);
    ctx.setTransform(dpr * sx, 0, 0, dpr * sy, dpr * (cw - W * sx) / 2, dpr * (ch - H * sy) / 2);
    ctx.clearRect(-W * 2, -H * 2, W * 5, H * 5);
    const s0 = Math.floor(from * STEPS), s1 = Math.floor(Math.min(to, progress) * STEPS);
    if (s1 <= s0) return;
    ctx.lineJoin = 'round';
    ctx.lineWidth = max / STRANDS * 1.45;
    // วาดเป็นช่วงสั้นที่ซ้อนกัน เพื่อไล่เฉดตามการบิด (ช่วงแคบมืดกว่า) โดยไม่มีรอยต่อ
    const CH = 3;
    for (let i = s0; i < s1; i += CH) {
      const end = Math.min(s1, i + CH), dark = 1 - Math.min(.62, Math.pow(1 - w[i] / max, 1.5));
      for (let k = 0; k < STRANDS; k++) {
        const t = k / (STRANDS - 1), c = COLORS[k];
        ctx.beginPath();
        for (let n = Math.max(s0, i - 1); n <= end; n++) ctx.lineTo(a[n][0] + (b[n][0] - a[n][0]) * t, a[n][1] + (b[n][1] - a[n][1]) * t);
        ctx.strokeStyle = `rgb(${c[0] * dark | 0},${c[1] * dark | 0},${c[2] * dark | 0})`;
        ctx.stroke();
      }
    }
  };
})();
