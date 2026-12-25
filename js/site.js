(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mod = (n, m) => ((n % m) + m) % m;

  /* ---------- ข้อมูลที่แก้ได้ ---------- */
  // รูปอยู่ในโฟลเดอร์ images: แบบเสื้อใช้คู่ <file>-front.webp กับ <file>-back.webp
  const SETS = {
    football: [
      { file: 'kamonwich-navy', name: 'Kamonwich' },
      { file: 'dragons', name: 'Green Dragons' },
      { file: 'family', name: 'Family 26' },
    ],
    school: [
      { file: 'astronomy', name: 'Astronomy Club' },
      { file: 'banhuabueng', name: 'Ban Hua Bueng School' },
      { file: 'tessaban', name: "Ratchaphruek Games '16" },
    ],
    collection: [
      { photo: 'col-retro', name: 'Retro Club รหัส K12' },
      { photo: 'col-hoops', name: 'The Hoops รหัส K11' },
      { photo: 'col-moto-v44', name: 'Moto Jersey รหัส V44' },
      { photo: 'col-moto-kk01', name: 'Moto Jersey รหัส KK01' },
    ],
  };
  const COLLAR = [
    { file: 'klankluay', name: 'Klankluay Sanglui' },
    { file: 'ns', name: 'NS Family' },
    { file: 'pinkprincess', name: 'Pink Princess' },
  ];
  const LABEL = { collar: 'คอปก', round: 'คอกลม / คอวี', collection: 'คอลเลกชันร้าน' };
  const SHOW = [
    { cat: 'collar', photo: 'work-leoclub', name: 'LEO Club' },
    { cat: 'round', photo: 'work-engsto', name: 'ENG & STO' },
    { cat: 'collar', photo: 'work-kamonwich', name: 'Kamonwich' },
    { cat: 'round', photo: 'work-rainbow', name: 'เสื้อทีมลายรุ้ง' },
    { cat: 'collar', photo: 'work-yuanpo', name: 'Yuanpo' },
    { cat: 'collar', photo: 'work-mcb', name: 'MC-B Team' },
    { cat: 'round', photo: 'work-hrxexport', name: 'HR x Export' },
    { cat: 'collar', photo: 'work-klankluay', name: 'Klankluay Sanglui' },
    { cat: 'collar', photo: 'work-banhuabueng', name: 'Ban Hua Bueng School' },
    ...SETS.collection.map(d => ({ ...d, cat: 'collection' })),
  ];
  const cut = (d, side) => `<img class="jersey" src="images/${d.file}-${side}.webp" alt="เสื้อ ${d.name} ${side === 'front' ? 'ด้านหน้า' : 'ด้านหลัง'}" decoding="async">`;
  const photo = d => `<img class="photo" src="images/${d.photo}.webp" alt="เสื้อ ${d.name}" width="760" height="760" loading="lazy" decoding="async" draggable="false">`;
  const FABRICS = [ // [รูปใน images, ชื่อผ้า, คำอธิบายหลังการ์ด]
    ['fabric-micro', 'ผ้าไมโครเรียบ', 'ผิวเรียบเนียน ไม่มีลายนูนหรือรูบนผืนผ้า'],
    ['fabric-juti', 'ผ้าจุติไมโคร', 'ผิวเป็นเม็ดทอละเอียด เรียงถี่สม่ำเสมอทั้งผืน'],
    ['fabric-star', 'ผ้าดาวกระจาย', 'มีรูเล็กกระจายทั่วทั้งผืน'],
    ['fabric-honeycomb', 'ผ้ารังผึ้ง', 'ผิวมีลายหกเหลี่ยมคล้ายรังผึ้ง'],
    ['fabric-rice', 'ผ้าเม็ดข้าวสาร', 'ผิวมีลายเม็ดเรียวคล้ายเมล็ดข้าวสาร'],
    ['fabric-corn', 'ผ้าเม็ดข้าวโพด', 'ผิวมีลายเม็ดนูนเรียงเป็นแถวคล้ายเมล็ดข้าวโพด'],
  ];
  const CUSTOMERS = [['GREEN DRAGONS', 't'], ['LEO CLUB', 'u'], ['KAMONWICH', 'k'], ["RATCHAPHRUEK GAMES '16", 't'], ['ENG & STO', 'k'], ['BAN HUA BUENG SCHOOL', 'u'], ['MC-B TEAM', 'k'], ['ASTRONOMY CLUB', 't'], ['HR x EXPORT', 'k'], ['YUANPO', 'u']];
  const HOLIDAY_ENDS = new Date('2027-01-04T00:00:00+07:00');

  /* ---------- เสื้อในแต่ละฉาก ---------- */
  ['dragons', 'astronomy', 'klankluay'].forEach((file, i) => { $('.hs' + (i + 1)).innerHTML = `<img class="jersey" src="images/${file}-front.webp" alt="">`; });
  $$('.sport').forEach(s => {
    $('.pair', s).innerHTML = SETS[s.id].map(d => d.photo ? `<div class="look"><div class="card">${photo(d)}</div></div>` : `<div class="look"><div class="r">${cut(d, 'back')}</div><div class="f">${cut(d, 'front')}</div></div>`).join('');
  });
  $('.three').innerHTML = COLLAR.map(d => `<button class="flip" type="button" aria-pressed="false" aria-label="${d.name} กดเพื่อพลิกดูด้านหลัง"><span>${cut(d, 'front')}${cut(d, 'back')}</span></button>`).join('');
  $$('.flip').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
  $('.a-design').innerHTML = '<img class="jersey" src="images/kamonwich-pink-front.webp" alt="">';

  /* ---------- แอนิเมชันตามการเลื่อน ---------- */
  const scenes = $$('.scene').map(el => ({ el, back: $('[data-layer=back]', el), front: $('[data-layer=front]', el), looks: $$('.look', el), cap: $('.cap', el), flips: $$('.flip', el), cards: $$('.svc article', el), last: -1, idx: -1 }));
  const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  const visible = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  function paintScene(s) {
    if (!visible(s.el)) return;
    const still = reduced.matches, r = s.el.getBoundingClientRect();
    // เริ่มวาดตั้งแต่ฉากโผล่มาครึ่งจอ เพื่อไม่ให้มีจอดำว่าง
    const lead = clamp((innerHeight - r.top) / innerHeight - .35);
    const p = still ? 1 : progress(s.el), key = p + lead;
    if (key === s.last) return;
    s.last = key;
    const draw = still ? 1 : clamp(lead * .55 + p * 1.6), name = s.el.dataset.ribbon, split = { s: .77, loop: 1, rise: .86 }[name];
    drawRibbon(s.back, name, draw, 0, s.front ? split : 1);
    if (s.front) drawRibbon(s.front, name, draw, split, 1);
    if (s.looks.length) {
      const n = s.looks.length, pos = still ? 0 : p * n, idx = Math.min(n - 1, Math.floor(pos));
      s.looks.forEach((l, i) => {
        const inn = i === 0 ? ease(lead / .5) : ease((pos - i + .14) / .28), out = i === n - 1 ? 0 : ease((pos - i - .86) / .28);
        l.style.opacity = still ? +(i === 0) : inn * (1 - out);
        l.style.transform = still ? 'none' : `translateY(${((1 - inn) * 50 - out * 50).toFixed(1)}px) rotateY(${((1 - inn) * -75 + out * 75).toFixed(1)}deg)`;
      });
      if (idx !== s.idx) { s.idx = idx; s.cap.innerHTML = `<b>${idx + 1}/${n}</b>${SETS[s.el.id][idx].name}`; }
    }
    [...s.flips, ...s.cards].forEach((f, i) => {
      const v = still ? 1 : ease((lead + p * 1.6 - .2 - i * .22) / .4);
      f.style.opacity = v;
      f.style.transform = v === 1 ? 'none' : `translateY(${(1 - v) * 70}px) rotateY(${(1 - v) * -50}deg)`;
    });
  }

  const order = $('#how-to-order'), steps = $$('li', order), doors = $$('.door'), show = $('#showroom');
  function paintOrder() {
    if (reduced.matches || !visible(order)) return;
    const c = progress(order) * 1.12 * (steps.length - 1) - .12, narrow = innerWidth <= 760;
    const gap = innerHeight * (narrow ? .235 : .29), bend = narrow ? innerWidth * .1 : innerWidth * .1;
    steps.forEach((li, i) => {
      const d = i - Math.max(0, Math.min(steps.length - 1, c)), a = Math.abs(d);
      li.style.transform = `translate(${(-Math.min(4, d * d) * bend * .55).toFixed(1)}px, calc(-50% + ${(d * gap).toFixed(1)}px)) scale(${(1 - Math.min(.3, a * .13)).toFixed(3)})`;
      li.style.opacity = clamp(1.15 - a * (narrow && d < 0 ? 1.5 : .5));
      li.style.visibility = a > 2.1 ? 'hidden' : 'visible';
    });
  }
  function paintDoors() {
    if (!visible(show)) return;
    const p = ease((progress(show) - .08) / .5) * 101;
    doors[0].style.transform = `translateX(${-p}%)`; doors[1].style.transform = `translateX(${p}%)`;
  }

  /* ---------- hero ---------- */
  const hero = $('.hero'), hsh = $$('.hs'), hb = $('[data-layer=back]', hero), hf = $('[data-layer=front]', hero);
  let t = 0, last = 0, running = true, drawn = -1, mx = 0, my = 0, tx = 0, ty = 0;
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } });
  function paintHero() {
    if (!visible(hero)) return;
    const still = reduced.matches, v = still ? 1 : ease(t / 2.2);
    if (v !== drawn) { drawn = v; drawRibbon(hb, 'hero', v, 0, .74); drawRibbon(hf, 'hero', v, .74, 1); }
    mx += (tx - mx) * .07; my += (ty - my) * .07;
    hsh.forEach((h, i) => {
      const a = still ? 1 : ease((t - .6 - i * .45) / .5), k = [14, 30, 20][i], ph = t * .8 + i * 1.9;
      h.style.opacity = a;
      h.style.transform = still ? 'none' : `translate(${(mx * k + Math.sin(ph) * 5).toFixed(1)}px,${(my * k + Math.cos(ph) * 8 + (1 - a) * 40).toFixed(1)}px) rotate(${[-7, 4, 8][i]}deg)`;
    });
  }
  const pause = $('#pause');
  const setRun = r => { running = r; pause.textContent = r ? 'หยุดการเคลื่อนไหว' : 'เล่นต่อ'; pause.setAttribute('aria-pressed', !r); };
  pause.onclick = () => setRun(!running);
  $('#replay').onclick = () => { t = 0; setRun(true); };

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (running) t += dt;
    paintHero(); scenes.forEach(paintScene); paintOrder(); paintDoors();
    requestAnimationFrame(frame);
  }
  addEventListener('resize', () => { drawn = -1; scenes.forEach(s => s.last = -1); });
  reduced.addEventListener('change', () => { drawn = -1; scenes.forEach(s => s.last = -1); steps.forEach(l => l.removeAttribute('style')); });
  requestAnimationFrame(frame);

  /* ---------- coverflow ---------- */
  function flow(root, { spread, onChange }) {
    let items = [], cur = 0, x0 = null, moved = false;
    const arrows = [['prev', '‹', 'ก่อนหน้า', -1], ['next', '›', 'ถัดไป', 1]].map(([c, g, l, d]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'arrow ' + c; b.textContent = g; b.setAttribute('aria-label', l); b.onclick = () => go(cur + d); return b;
    });
    function go(n) {
      cur = mod(n, items.length);
      items.forEach((el, i) => {
        let d = mod(i - cur, items.length); if (d > items.length / 2) d -= items.length;
        const a = Math.abs(d);
        el.style.transform = `translate(-50%,-50%) translateX(${d * spread}%) translateZ(${-a * 190}px) rotateY(${-d * 14}deg)`;
        el.style.opacity = a > 2 ? 0 : 1; el.style.filter = a ? `brightness(${a > 1 ? .3 : .55})` : 'none';
        el.style.zIndex = 10 - a; el.style.pointerEvents = a > 2 ? 'none' : ''; el.tabIndex = d ? -1 : 0;
        if (d) el.setAttribute('aria-pressed', false);
      });
      onChange?.(cur);
    }
    root.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
    addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { moved = true; go(cur - Math.sign(d)); } });
    addEventListener('pointercancel', () => { x0 = null; });
    root.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) go(cur + d); });
    return { set(els, click) { items = els; root.replaceChildren(...els, ...arrows); els.forEach((el, i) => el.onclick = () => { if (moved) { moved = false; return; } i === cur ? click?.(el) : go(i); }); go(0); } };
  }
  const button = html => { const b = document.createElement('button'); b.type = 'button'; b.className = 'item'; b.innerHTML = html; return b; };

  let list = SHOW;
  const info = $('.show-info');
  const sf = flow($('#show-flow'), { spread: 62, onChange: i => { $('h3', info).textContent = list[i].name; $('p', info).textContent = list[i].cat === 'collection' ? 'ลายของร้าน ใส่ชื่อและเบอร์ได้' : `งานจริงจากร้าน ทรง${LABEL[list[i].cat]}`; } });
  const fill = cat => {
    list = cat ? SHOW.filter(d => d.cat === cat) : SHOW;
    sf.set(list.map(d => { const b = button(photo(d)); b.setAttribute('aria-label', d.name); return b; }));
  };
  const st = $('.show .tabs');
  st.innerHTML = [['', 'ทั้งหมด'], ...Object.entries(LABEL)].map(([k, l]) => `<button type="button" data-cat="${k}" aria-pressed="${!k}">${l}</button>`).join('');
  st.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', st).forEach(x => x.setAttribute('aria-pressed', x === b)); fill(b.dataset.cat); };
  fill('');

  flow($('#fabric-flow'), { spread: 78 }).set(FABRICS.map(([img, n, d]) => {
    const b = button(`<span class="fab"><span><img src="images/${img}.webp" alt="${n}" width="900" height="900" loading="lazy" decoding="async" draggable="false"></span><span class="bk"><b>${n}</b><span>${d}</span></span></span>`);
    b.setAttribute('aria-pressed', false); return b;
  }), el => el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'));

  /* ---------- ลองแบบเสื้อ ---------- */
  const lab = { style: 'round', pattern: 'shards', color: 0, back: false };
  const COLORS = [['#0b0d12', '#1ba4de', '#f8b719'], ['#c81e2b', '#111318', '#ffffff'], ['#0f7a3d', '#e9f5ec', '#f4c430'], ['#10307a', '#38b6ff', '#ffffff'], ['#d94d8c', '#f7b3cf', '#4a2a22'], ['#5b1fa6', '#e2327f', '#ffd23e']];
  const OPT = {
    style: [['round', 'คอกลม'], ['v', 'คอวี'], ['polo', 'คอโปโล'], ['tank', 'แขนกุด'], ['long', 'แขนยาว']],
    pattern: [['shards', 'เหลี่ยม'], ['stripes', 'ทางตรง'], ['waves', 'คลื่น'], ['mountains', 'ภูเขา'], ['chevron', 'บั้ง'], ['camo', 'พราง'], ['halftone', 'ฮาล์ฟโทน'], ['bolt', 'สายฟ้า']],
    color: ['ดำ ฟ้า ทอง', 'แดง ดำ ขาว', 'เขียว ขาว เหลือง', 'น้ำเงิน ฟ้า ขาว', 'ชมพู น้ำตาล', 'ม่วง ชมพู เหลือง'].map((l, i) => [i, l]),
  };
  const box = $('#lab-shirt');
  const drawLab = () => {
    box.innerHTML = jersey({ style: lab.style, pattern: lab.pattern, colors: COLORS[lab.color], back: lab.back, num: '10', label: 'เสื้อตัวอย่างตามที่เลือก' });
    box.classList.remove('swing'); void box.offsetWidth; box.classList.add('swing');
  };
  Object.entries(OPT).forEach(([k, opts]) => {
    const f = $('#o-' + k);
    f.insertAdjacentHTML('beforeend', opts.map(([v, l]) => `<label><input type="radio" name="${k}" value="${v}" ${v === lab[k] ? 'checked' : ''} ${k === 'color' ? `aria-label="${l}"` : ''}><span${k === 'color' ? ` style="background:linear-gradient(110deg,${COLORS[v][0]} 45%,${COLORS[v][1]} 45% 75%,${COLORS[v][2]} 75%)"` : ''}>${k === 'color' ? '' : l}</span></label>`).join(''));
    f.onchange = e => { lab[k] = k === 'color' ? +e.target.value : e.target.value; drawLab(); };
  });
  $('#lab-back').onclick = e => { lab.back = !lab.back; e.target.setAttribute('aria-pressed', lab.back); e.target.textContent = lab.back ? 'ดูด้านหน้า' : 'ดูด้านหลัง'; drawLab(); };
  drawLab();

  /* ---------- ราคา / ไซส์ ---------- */
  const tabs = $$('.price [role=tab]');
  const pick = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => { t.onclick = () => pick(t); t.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { const n = tabs[1 - i]; pick(n); n.focus(); } }; });
  $('#quote').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), note = $('.note', e.target), date = f.get('date');
    const msg = `สอบถามราคา ${f.get('type')}\nคอเสื้อ: ${f.get('collar')}\nจำนวน: ${f.get('qty')} ตัว${date ? `\nวันที่ต้องใช้: ${new Date(date + 'T00:00').toLocaleDateString('th-TH', { dateStyle: 'long' })}` : ''}`;
    // เปิดหน้าต่างก่อน await เพื่อไม่ให้เบราว์เซอร์บล็อกป๊อปอัป
    const copy = navigator.clipboard?.writeText(msg);
    window.open('https://lin.ee/XZV63Yb', '_blank', 'noopener');
    try { if (!copy) throw 0; await copy; note.textContent = 'คัดลอกแล้ว วางข้อความในแชท LINE ได้เลย'; }
    catch { note.textContent = 'คัดลอกอัตโนมัติไม่ได้ ส่งข้อความนี้ใน LINE: ' + msg.replace(/\n/g, ', '); }
  };

  /* ---------- ลูกค้า / ประกาศ / เมนู ---------- */
  $('.space').innerHTML = [0, 1].flatMap(r => CUSTOMERS.map(([n, c], i) => {
    if (r && reduced.matches) return '';
    const k = i + r * CUSTOMERS.length, a = k * 2.4, R = 330 + (k % 3) * 110;
    return `<span class="chip ${c}" style="--x:${Math.round(Math.cos(a) * R * 1.4)}px;--y:${Math.round(Math.sin(a) * R * .8)}px;--d:${(-k * 18 / (CUSTOMERS.length * 2)).toFixed(2)}s">${n}</span>`;
  })).join('');
  $('#holiday').hidden = Date.now() >= HOLIDAY_ENDS;

  const menu = $('#menu'), burger = $('.burger');
  const toggle = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.onclick = () => toggle(!menu.classList.contains('open'));
  menu.onclick = e => { if (e.target.closest('a')) toggle(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });

  const links = $$('a', menu), float = $('.float-line');
  const spy = () => {
    const now = $$('[data-nav]').filter(s => s.getBoundingClientRect().top <= innerHeight * .4).pop()?.dataset.nav || 'top';
    links.forEach(a => { const on = a.hash === '#' + now; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    float.classList.toggle('visible', scrollY > innerHeight * .7 && now !== 'price' && now !== 'contact');
  };
  addEventListener('scroll', spy, { passive: true }); spy();
})();
