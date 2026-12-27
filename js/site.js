(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mod = (n, m) => ((n % m) + m) % m;

  /* ---------- ข้อมูลที่แก้ได้ ---------- */
  // รูปอยู่ในโฟลเดอร์ images: file ใช้คู่ <file>-front.webp กับ <file>-back.webp ส่วน photo ใช้ <photo>.webp
  // work = ภาพงานจริง ใช้คู่ work-<ชื่อ>.webp (ด้านหน้า) กับ work-<ชื่อ>-back.webp (ด้านหลัง) ขนาด 720x900
  // tags ต้องตรงกับชื่อหมวดใน CATS (real = หน้าผลงานจริง, collar = หน้าเสื้อคอปก), tint คือสีไล่ด้านล่างของการ์ด
  const CATS = { '': 'ทั้งหมด', real: 'งานจริง', football: 'ทีมฟุตบอล', school: 'โรงเรียน / กีฬาสี', group: 'เสื้อกลุ่ม / สตาฟฟ์', collar: 'คอปก', round: 'คอกลม / คอวี', collection: 'ลายของร้าน' };
  const SHOW = [
    { file: 'dragons', name: 'Green Dragons', tags: 'football collar', tint: '#1f8a3b' },
    { work: 'leoclub', name: 'LEO Club', tags: 'real group collar' },
    { file: 'astronomy', name: 'Astronomy Club', tags: 'school collar', tint: '#3b2a86' },
    { work: 'swusmile', name: 'SWU Smile', tags: 'real school group collar' },
    { file: 'klankluay', name: 'Klankluay Sanglui', tags: 'group collar', tint: '#5fa8cf' },
    { work: 'chaisiri-navy', name: 'ชัยสิริมงคล สีกรม', tags: 'real group collar' },
    { file: 'kamonwich-navy', name: 'Kamonwich', tags: 'football round', tint: '#26305f' },
    { work: 'butter', name: 'Butter', tags: 'real group round' },
    { file: 'tessaban', name: "Ratchaphruek Games '16", tags: 'school collar', tint: '#7a2582' },
    { work: 'spc-violet', name: 'SPC School สีม่วงน้ำเงิน', tags: 'real school collar' },
    { file: 'family', name: 'Family 26', tags: 'football collar', tint: '#1d4f91' },
    { work: 'rainbow', name: 'เหมืองจี้ใหม่ Football Club', tags: 'real football round' },
    { file: 'ns', name: 'NS Family', tags: 'group collar', tint: '#7d9c2c' },
    { work: 'khonpliw', name: 'ขนปลิว Pet Salon', tags: 'real group round' },
    { file: 'pinkprincess', name: 'Pink Princess', tags: 'group collar', tint: '#d9709b' },
    { work: 'kamonwich', name: 'Kamonwich Staff', tags: 'real school collar' },
    { file: 'banhuabueng', name: 'Ban Hua Bueng School', tags: 'school collar', tint: '#22408a' },
    { work: 'mcb', name: 'MC-B Team', tags: 'real group collar' },
    { work: 'thanakorn', name: 'ธนกรห้องเย็น', tags: 'real group collar' },
    { work: 'engsto', name: 'ENG & STO', tags: 'real group round' },
    { work: 'yuanpo', name: 'Yuanpo', tags: 'real group collar' },
    { work: 'bansuan', name: 'ตัวท็อปบ้านสวน', tags: 'real group collar' },
    { work: 'karunsuksa-black', name: 'การุณศึกษา Family', tags: 'real school football collar' },
    { work: 'banthungthoeng', name: 'Banthungthoeng School', tags: 'real school collar' },
    { work: 'guidance', name: 'SWU Guidance & Counseling', tags: 'real school group collar' },
    { work: 'klankluay', name: 'Klankluay Sanglui', tags: 'real group collar' },
    { work: 'pakamai', name: 'Pakamai School', tags: 'real school collar' },
    { work: 'bbl', name: 'BBL Sponsor', tags: 'real football collar' },
    { work: 'hrxexport', name: 'HR x Export', tags: 'real group round' },
    { work: 'pinkprincess', name: 'Pink Princess', tags: 'real group collar' },
    { work: 'spc-lilac', name: 'SPC School สีม่วงอ่อน', tags: 'real school collar' },
    { work: 'jombueng', name: 'ชาวดินจอมบึง', tags: 'real group collar' },
    { work: 'kobtalingchan', name: 'กบศิษย์วัดตลิ่งชัน', tags: 'real group collar' },
    { work: 'banhuabueng', name: 'Ban Hua Bueng School', tags: 'real school collar' },
    { work: 'chaisiri-white', name: 'ชัยสิริมงคล สีขาว', tags: 'real group collar' },
    { work: 'karunsuksa-blue', name: 'การุณศึกษา Coach', tags: 'real school football collar' },
    { work: 'toshdi', name: 'ท็อชดี้ ข้าวโพดซิ่ง', tags: 'real group round' },
    { work: 'ratchaphruek', name: "Ratchaphruek Games '16", tags: 'real school collar' },
    { work: 'puntip', name: 'Puntip Engineering', tags: 'real group collar' },
    { work: 'thatthong', name: 'มัธยมวัดธาตุทอง', tags: 'real school collar' },
    { work: 'kamonwich-navy', name: 'Kamonwich เด็ก', tags: 'real school round' },
    { work: 'ns', name: 'NS Family', tags: 'real group collar' },
    { work: 'spc-white', name: 'SPC School สีขาว', tags: 'real school collar' },
    { work: 'taikubta', name: 'ใต้กับต๊ะ ร้านผลไม้', tags: 'real group round' },
    { work: 'spc-purple', name: 'SPC School สีม่วง', tags: 'real school collar' },
    { photo: 'col-01l', name: 'ลาย 01-L', tags: 'collection round' },
    { photo: 'col-l01', name: 'ลาย L-01', tags: 'collection collar' },
    { photo: 'col-rc01', name: 'รหัส RC01', tags: 'collection round' },
    { photo: 'col-01', name: 'ลาย 01', tags: 'collection collar' },
    { photo: 'col-k06', name: 'รหัส K06', tags: 'collection collar' },
    { photo: 'col-kk01', name: 'Moto Jersey รหัส KK01', tags: 'collection round' },
    { photo: 'col-km15', name: 'Bangkok รหัส KM15', tags: 'collection collar' },
    { photo: 'col-pl16', name: 'Pastel รหัส PL16', tags: 'collection collar' },
    { photo: 'col-polo01', name: 'Polo 01', tags: 'collection collar' },
    { photo: 'col-v46', name: 'รหัส V46', tags: 'collection collar' },
    { photo: 'col-trapezoid', name: 'คอปกคางหมู', tags: 'collection' },
    { photo: 'col-h16', name: 'รหัส H16', tags: 'collection collar' },
    { photo: 'col-bb01', name: 'เบสบอล รหัส BB01', tags: 'collection' },
    { photo: 'col-02l', name: 'ลาย 02-L', tags: 'collection round' },
    { photo: 'col-l02', name: 'ลาย L-02', tags: 'collection' },
    { photo: 'col-rc-sky', name: 'Rich Craft สีฟ้า', tags: 'collection' },
    { photo: 'col-02', name: 'ลาย 02', tags: 'collection collar' },
    { photo: 'col-k07', name: 'รหัส K07', tags: 'collection collar' },
    { photo: 'col-pl17', name: 'Pastel รหัส PL17', tags: 'collection collar' },
    { photo: 'col-polo02', name: 'Polo 02', tags: 'collection collar' },
    { photo: 'col-v44', name: 'รหัส V44', tags: 'collection collar' },
    { photo: 'col-h17', name: 'รหัส H17', tags: 'collection collar' },
    { photo: 'col-bb02', name: 'เบสบอล รหัส BB02', tags: 'collection' },
    { photo: 'col-03l', name: 'ลาย 03-L', tags: 'collection round' },
    { photo: 'col-l03', name: 'ลาย L-03', tags: 'collection' },
    { photo: 'col-rc-pink', name: 'Rich Craft สีชมพูดำ', tags: 'collection' },
    { photo: 'col-03', name: 'ลาย 03', tags: 'collection collar' },
    { photo: 'col-k08', name: 'รหัส K08', tags: 'collection collar' },
    { photo: 'col-pl18', name: 'Pastel รหัส PL18', tags: 'collection collar' },
    { photo: 'col-polo03', name: 'Polo 03', tags: 'collection collar' },
    { photo: 'col-v47', name: 'รหัส V47', tags: 'collection collar' },
    { photo: 'col-h18', name: 'รหัส H18', tags: 'collection collar' },
    { photo: 'col-bb03', name: 'เบสบอล รหัส BB03', tags: 'collection' },
    { photo: 'col-04l', name: 'ลาย 04-L', tags: 'collection round' },
    { photo: 'col-l04', name: 'ลาย L-04', tags: 'collection' },
    { photo: 'col-rc-white', name: 'RCDESIGN สีขาวดำ', tags: 'collection' },
    { photo: 'col-04', name: 'ลาย 04', tags: 'collection collar' },
    { photo: 'col-k09', name: 'รหัส K09', tags: 'collection collar' },
    { photo: 'col-pl19', name: 'Pastel รหัส PL19', tags: 'collection collar' },
    { photo: 'col-polo04', name: 'Polo 04', tags: 'collection collar' },
    { photo: 'col-h19', name: 'รหัส H19', tags: 'collection collar' },
    { photo: 'col-06l', name: 'ลาย 06-L', tags: 'collection round' },
    { photo: 'col-l05', name: 'ลาย L-05', tags: 'collection' },
    { photo: 'col-05', name: 'ลาย 05', tags: 'collection collar' },
    { photo: 'col-k10', name: 'รหัส K10', tags: 'collection collar' },
    { photo: 'col-pl20', name: 'Pastel รหัส PL20', tags: 'collection collar' },
    { photo: 'col-polo05', name: 'Polo 05', tags: 'collection collar' },
    { photo: 'col-h20', name: 'รหัส H20', tags: 'collection collar' },
    { photo: 'col-07l', name: 'ลาย 07-L', tags: 'collection round' },
    { photo: 'col-06', name: 'ลาย 06', tags: 'collection collar' },
    { photo: 'col-k11', name: 'รหัส K11', tags: 'collection collar' },
    { photo: 'col-polo06', name: 'Polo 06', tags: 'collection collar' },
    { photo: 'col-h21', name: 'รหัส H21', tags: 'collection collar' },
    { photo: 'col-09l', name: 'ลาย 09-L', tags: 'collection round' },
    { photo: 'col-07', name: 'ลาย 07', tags: 'collection collar' },
    { photo: 'col-k12', name: 'รหัส K12', tags: 'collection collar' },
    { photo: 'col-polo07', name: 'Polo 07', tags: 'collection collar' },
    { photo: 'col-h22', name: 'รหัส H22', tags: 'collection collar' },
    { photo: 'col-08', name: 'ลาย 08', tags: 'collection collar' },
    { photo: 'col-k13', name: 'รหัส K13', tags: 'collection collar' },
    { photo: 'col-polo08', name: 'Polo 08', tags: 'collection collar' },
    { photo: 'col-h23', name: 'รหัส H23', tags: 'collection collar' },
    { photo: 'col-09', name: 'ลาย 09', tags: 'collection collar' },
    { photo: 'col-k14', name: 'รหัส K14', tags: 'collection collar' },
    { photo: 'col-polo09', name: 'Polo 09', tags: 'collection collar' },
    { photo: 'col-h24', name: 'รหัส H24', tags: 'collection collar' },
    { photo: 'col-10', name: 'ลาย 10', tags: 'collection collar' },
    { photo: 'col-polo10', name: 'Polo 10', tags: 'collection collar' },
    { photo: 'col-h26', name: 'รหัส H26', tags: 'collection collar' },
    { photo: 'col-11', name: 'ลาย 11', tags: 'collection collar' },
    { photo: 'col-polo11', name: 'Polo 11', tags: 'collection collar' },
    { photo: 'col-h27', name: 'รหัส H27', tags: 'collection collar' },
    { photo: 'col-12', name: 'ลาย 12', tags: 'collection collar' },
    { photo: 'col-polo12', name: 'Polo 12', tags: 'collection collar' },
    { photo: 'col-13', name: 'ลาย 13', tags: 'collection collar' },
    { photo: 'col-polo21', name: 'Polo พาสเทล 21', tags: 'collection collar' },
    { photo: 'col-14', name: 'ลาย 14', tags: 'collection collar' },
    { photo: 'col-polo22', name: 'Polo พาสเทล 22', tags: 'collection collar' },
    { photo: 'col-15', name: 'ลาย 15', tags: 'collection collar' },
    { photo: 'col-polo23', name: 'Polo พาสเทล 23', tags: 'collection collar' },
    { photo: 'col-polo24', name: 'Polo พาสเทล 24', tags: 'collection collar' },
    { photo: 'col-polo25', name: 'Polo พาสเทล 25', tags: 'collection collar' },
  ];
  const FABRICS = [ // [รูปใน images, ชื่อผ้า, คำอธิบาย]
    ['fabric-micro', 'ผ้าไมโครเรียบ', 'ผิวเรียบเนียน ไม่มีลายนูนหรือรูบนผืนผ้า'],
    ['fabric-juti', 'ผ้าจุติไมโคร', 'ผิวเป็นเม็ดทอละเอียด เรียงถี่สม่ำเสมอทั้งผืน'],
    ['fabric-star', 'ผ้าดาวกระจาย', 'มีรูเล็กกระจายทั่วทั้งผืน'],
    ['fabric-honeycomb', 'ผ้ารังผึ้ง', 'ผิวมีลายหกเหลี่ยมคล้ายรังผึ้ง'],
    ['fabric-rice', 'ผ้าเม็ดข้าวสาร', 'ผิวมีลายเม็ดเรียวคล้ายเมล็ดข้าวสาร'],
    ['fabric-corn', 'ผ้าเม็ดข้าวโพด', 'ผิวมีลายเม็ดนูนเรียงเป็นแถวคล้ายเมล็ดข้าวโพด'],
  ];
  const CUSTOMERS = ['GREEN DRAGONS', 'LEO CLUB', 'KAMONWICH', "RATCHAPHRUEK GAMES '16", 'ENG & STO', 'BAN HUA BUENG SCHOOL', 'MC-B TEAM', 'ASTRONOMY CLUB', 'HR x EXPORT', 'YUANPO'];

  /* ---------- แบบเสื้อ ---------- */
  const has = (d, c) => !c || d.tags.split(' ').includes(c);
  const kind = d => has(d, 'collection') ? 'ลายของร้าน ใส่ชื่อและเบอร์ได้' : has(d, 'real') ? 'ภาพงานจริงจากร้าน ด้านหน้าและด้านหลัง' : 'แบบเสื้อ ด้านหน้าและด้านหลัง';
  const shot = (d, back) => `<img class="photo" src="images/work-${d.work}${back ? '-back' : ''}.webp" alt="เสื้อ ${d.name} ${back ? 'ด้านหลัง' : 'ด้านหน้า'}" width="720" height="900" loading="lazy" decoding="async">`;
  const art = d => d.work ? shot(d) : d.photo
    ? `<img class="photo" src="images/${d.photo}.webp" alt="เสื้อ ${d.name}" width="760" height="760" loading="lazy" decoding="async">`
    : `<span class="duo" style="--t:${d.tint}">${['back', 'front'].map(s => `<img class="${s}" src="images/${d.file}-${s}.webp" alt="เสื้อ ${d.name} ${s === 'front' ? 'ด้านหน้า' : 'ด้านหลัง'}" loading="lazy" decoding="async">`).join('')}</span>`;
  const gallery = $('.gallery');
  if (gallery) { // data-base = หมวดที่หน้านี้แสดง, data-chips = ปุ่มกรอง
    const chips = $('.chips'), view = $('#view'), opts = gallery.dataset.chips.split(' ').filter(Boolean);
    const all = SHOW.filter(d => has(d, gallery.dataset.base));
    const STEP = 24; // จำนวนที่แสดงต่อครั้งเมื่อหมวดมีแบบเยอะ
    const more = document.createElement('button'); more.type = 'button'; more.className = 'btn line more'; gallery.after(more);
    let list = all, at = 0;
    const card = (d, i) => `<button class="item" type="button" data-i="${i}">${art(d)}<b>${d.name}</b></button>`;
    const add = () => { // ต่อท้ายการ์ดชุดถัดไป
      const from = gallery.children.length, to = list.length - from <= STEP * 1.5 ? list.length : from + STEP;
      gallery.insertAdjacentHTML('beforeend', list.slice(from, to).map((d, i) => card(d, from + i)).join(''));
      more.hidden = to >= list.length; more.textContent = `ดูเพิ่ม (เหลือ ${list.length - to} แบบ)`;
      return gallery.children[from];
    };
    more.onclick = () => add()?.focus({ preventScroll: true });
    const filter = cat => {
      list = all.filter(d => has(d, cat));
      $$('button', chips).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
      gallery.innerHTML = ''; add();
      $('.count').textContent = `${list.length} แบบ`;
    };
    // เปิดหมวดจากลิงก์ได้ เช่น shirts.html#school
    const fromUrl = () => { const c = location.hash.slice(1); filter(opts.includes(c) ? c : ''); };
    chips.innerHTML = opts.length ? ['', ...opts].map(k => `<button type="button" data-cat="${k}">${CATS[k]}</button>`).join('') : '';
    chips.onclick = e => { const b = e.target.closest('button'); if (!b) return; filter(b.dataset.cat); if (gallery.getBoundingClientRect().top < 120) scrollTo(0, 0); };
    addEventListener('hashchange', fromUrl); fromUrl();

    const look = i => { at = mod(i, list.length); const d = list[at]; const v = $('.v-img', view); v.classList.toggle('pair', !!d.work); v.innerHTML = d.work ? shot(d) + shot(d, true) : art(d); v.scrollLeft = 0; $('h3', view).textContent = d.name; $('p', view).textContent = kind(d); };
    gallery.onclick = e => { const b = e.target.closest('.item'); if (b) { look(+b.dataset.i); view.showModal(); } };
    $('.v-prev').onclick = () => look(at - 1); $('.v-next').onclick = () => look(at + 1);
    $('.x', view).onclick = () => view.close();
    view.onclick = e => { if (e.target === view) view.close(); };
    view.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) look(at + d); };
  }
  $$('.n-designs').forEach(e => e.textContent = SHOW.length);

  /* ---------- สไลด์ ---------- */
  if ($('.slider')) {
    const slider = $('.slider'), track = $('.track'), CAPS = ['RichCraft Sport', 'เสื้อทีมฟุตบอล', 'เสื้อคอปกและเสื้อกลุ่ม'], play = $('.play');
    let cur = 0, auto = !reduced.matches, hold = false;
    $('.dots').innerHTML = CAPS.map((c, i) => `<button type="button" aria-label="สไลด์ ${i + 1} ${c}"></button>`).join('');
    const slide = n => {
      cur = mod(n, CAPS.length); track.style.transform = `translateX(${-cur * 100}%)`; $('.scap').textContent = CAPS[cur];
      $$('.dots button').forEach((b, i) => b.setAttribute('aria-current', i === cur));
      $$('.slide').forEach((s, i) => s.setAttribute('aria-hidden', i !== cur));
    };
    const setAuto = v => { auto = v; play.textContent = v ? 'หยุดสไลด์' : 'เล่นสไลด์'; };
    $$('.dots button').forEach((b, i) => b.onclick = () => { slide(i); setAuto(false); });
    play.onclick = () => setAuto(!auto);
    slider.onmouseenter = () => hold = true; slider.onmouseleave = () => hold = false;
    let x0 = null;
    slider.onpointerdown = e => x0 = e.clientX;
    addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { slide(cur - Math.sign(d)); setAuto(false); } });
    addEventListener('pointercancel', () => x0 = null);
    setInterval(() => { if (auto && !hold && !document.hidden) slide(cur + 1); }, 5000);
    slide(0); setAuto(auto);
  }

  /* ---------- เนื้อผ้า / ลูกค้า ---------- */
  if ($('.fabrics')) $('.fabrics').innerHTML = FABRICS.map(([img, n, d]) => `<article class="card fab rv"><img src="images/${img}.webp" alt="เนื้อ${n}" width="900" height="900" loading="lazy" decoding="async"><h3>${n}</h3><p>${d}</p></article>`).join('');
  const names = CUSTOMERS.map(n => `<span>${n}</span>`).join('');
  if ($('.marquee')) $('.marquee').innerHTML = `<div>${names}</div><div aria-hidden="true">${names}</div>`;

  /* ---------- ลองแบบเสื้อ ---------- */
  if ($('#lab-shirt')) {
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
    };
    Object.entries(OPT).forEach(([k, opts]) => {
      const f = $('#o-' + k);
      f.insertAdjacentHTML('beforeend', opts.map(([v, l]) => `<label><input type="radio" name="${k}" value="${v}" ${v === lab[k] ? 'checked' : ''} ${k === 'color' ? `aria-label="${l}"` : ''}><span${k === 'color' ? ` style="background:linear-gradient(110deg,${COLORS[v][0]} 45%,${COLORS[v][1]} 45% 75%,${COLORS[v][2]} 75%)"` : ''}>${k === 'color' ? '' : l}</span></label>`).join(''));
      f.onchange = e => { lab[k] = k === 'color' ? +e.target.value : e.target.value; drawLab(); };
    });
    $('#lab-back').onclick = e => { lab.back = !lab.back; e.target.setAttribute('aria-pressed', lab.back); e.target.textContent = lab.back ? 'ดูด้านหน้า' : 'ดูด้านหลัง'; drawLab(); };
    drawLab();
  }

  /* ---------- ฟอร์มสั่งทำ ---------- */
  if ($('#quote')) {
    $('#quote').onsubmit = async e => {
      e.preventDefault();
      const f = new FormData(e.target), note = $('.note', e.target), date = f.get('date'), more = f.get('more').trim();
      const msg = `สอบถามสั่งทำ ${f.get('type')}\nคอเสื้อ: ${f.get('collar')}\nเนื้อผ้า: ${f.get('fabric')}\nจำนวน: ${f.get('qty')} ตัว${date ? `\nวันที่ต้องใช้: ${new Date(date + 'T00:00').toLocaleDateString('th-TH', { dateStyle: 'long' })}` : ''}${more ? `\nรายละเอียด: ${more}` : ''}`;
      // เปิดหน้าต่างก่อน await เพื่อไม่ให้เบราว์เซอร์บล็อกป๊อปอัป
      const copy = navigator.clipboard?.writeText(msg);
      window.open('https://lin.ee/XZV63Yb', '_blank', 'noopener');
      try { if (!copy) throw 0; await copy; note.textContent = 'คัดลอกแล้ว วางข้อความในแชท LINE ได้เลย'; }
      catch { note.textContent = 'คัดลอกอัตโนมัติไม่ได้ ส่งข้อความนี้ใน LINE: ' + msg.replace(/\n/g, ', '); }
    };
  }

  /* ---------- เมนู / การเลื่อน ---------- */
  const hero = $('.hero'), top = $('.top'), menu = $('#menu'), burger = $('.burger'), bar = $('.bar'), float = $('.float-line');
  const toggle = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.onclick = () => toggle(!menu.classList.contains('open'));
  menu.onclick = e => { if (e.target.closest('a')) toggle(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });
  const spy = () => {
    const shown = !hero || scrollY > innerHeight * .5; // หน้าย่อยแสดงเมนูตลอด
    top.classList.toggle('show', shown); if (!shown) toggle(false);
    float.classList.toggle('visible', shown);
    bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
  };
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

  // ค่อย ๆ แสดงเมื่อเลื่อนถึง ถ้าปิดการเคลื่อนไหวไว้จะแสดงทันที
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8%' });
    $$('.rv').forEach(el => { el.classList.add('wait'); io.observe(el); });
  }
})();
