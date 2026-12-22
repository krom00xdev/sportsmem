(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const W = 1080, BAR = 250, INK = '#14231B';
  const native = window.Android || null; // provided by the Android app

  const STR = {
    title: ['Make a sports meme', 'Φτιάξε αθλητικό meme'], photo: ['Use your own photo', 'Βάλε δική σου φωτό'], resume: ['Continue last meme', 'Συνέχισε το τελευταίο'],
    back: ['Back to templates', 'Πίσω στα πρότυπα'], undo: ['Undo', 'Αναίρεση'], save: ['Save', 'Αποθήκευση'], share: ['Share', 'Κοινοποίηση'], canvas: ['Meme preview', 'Προεπισκόπηση meme'],
    txt: ['Text', 'Κείμενο'], size: ['Size', 'Μέγεθος'], done: ['Done', 'ΟΚ'], copy: ['Copy', 'Αντίγραφο'], del: ['Delete', 'Διαγραφή'],
    addText: ['Add text', 'Κείμενο'], addSticker: ['Sticker', 'Αυτοκόλλητο'], whiteBar: ['White bar', 'Λευκή μπάρα'], sign: ['Signature', 'Υπογραφή'],
    hint: ['Tap the text on the picture to change it', 'Πάτα το κείμενο στην εικόνα για να το αλλάξεις'],
    outline: ['Outline', 'Περίγραμμα'], plain: ['Plain', 'Απλό'], box: ['Box', 'Πλαίσιο'], jersey: ['Bold', 'Έντονο'], comic: ['Comic', 'Κόμικ'], caps: ['AA', 'ΑΑ'],
    newText: ['Your text', 'Το κείμενό σου'], barText: ['When your team is winning 2-0 at half time', 'Όταν κερδίζεις 2-0 στο ημίχρονο'],
    saved: ['Saved to your gallery', 'Αποθηκεύτηκε στη συλλογή'], downloaded: ['Meme downloaded', 'Το meme κατέβηκε'], fail: ['Couldn’t save the meme. Check free space and try again.', 'Δεν αποθηκεύτηκε. Έλεγξε τον χώρο και ξαναδοκίμασε.'],
    badPhoto: ['Can’t open that file. Pick a JPG or PNG photo.', 'Το αρχείο δεν ανοίγει. Διάλεξε φωτό JPG ή PNG.'], other: ['Ελληνικά', 'English']
  };
  const COLORS = ['#FFFFFF', '#14231B', '#FFD21F', '#E3261F', '#5BEB7B', '#2E6BE0', '#F08A2C'];
  const STICKERS = ['⚽', '🏀', '🏆', '🥇', '🟥', '🟨', '🧤', '🐐', '🤡', '😂', '😭', '💀', '🔥', '👀', '🙏', '🧊'];
  const FONTS = { jersey: ['900', 'Jersey', .92], comic: ['700', 'Comic', 1.15] };

  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
  let lang = store.get('lang') === null ? (/^el/.test(navigator.language) ? 1 : 0) : +store.get('lang');
  const t = k => STR[k][lang];

  const cv = $('cv'), g = cv.getContext('2d');
  let S = null;          // {bg:'tpl:id'|'photo', bar, sign, items:[]}
  let img = null, photo = null, sel = -1, undo = [], kbTimer;

  // ---------- drawing ----------
  const barH = () => S.bar ? BAR : 0;
  const imgH = () => Math.round(W * img.height / img.width);
  const upper = s => s.toLocaleUpperCase(/[\u0370-\u03ff]/.test(s) ? 'el' : undefined);

  function layout(it) {
    if (it.kind === 'emoji') { return { lines: [it.text], size: it.size, lh: it.size * 1.1, w: it.size * 1.25, h: it.size * 1.2 }; }
    const f = FONTS[it.font], text = it.caps ? upper(it.text) : it.text;
    for (let size = it.size; ; size *= .94) {
      g.font = `${f[0]} ${size}px ${f[1]}, "Noto Color Emoji", sans-serif`;
      const lines = []; let widest = 0;
      for (const para of text.split('\n')) {
        let cur = '';
        for (const word of para.split(' ')) {
          const next = cur ? cur + ' ' + word : word;
          if (cur && g.measureText(next).width > it.w) { lines.push(cur); cur = word; } else cur = next;
        }
        lines.push(cur);
      }
      for (const l of lines) widest = Math.max(widest, g.measureText(l).width);
      const lh = size * f[2], h = lines.length * lh;
      if ((widest <= it.w && (!it.h || h <= it.h)) || size < 22) return { lines, size, lh, w: Math.max(widest, 40), h };
    }
  }

  function drawItem(it) {
    const L = layout(it);
    g.save(); g.translate(it.x, it.y); g.rotate(it.rot * Math.PI / 180);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    if (it.kind === 'emoji') { g.font = `${L.size}px "Noto Color Emoji", sans-serif`; g.fillStyle = INK; }
    else if (it.style === 'box' && it.text.trim()) {
      const px = L.size * .28, py = L.size * .16;
      g.fillStyle = it.color; g.beginPath(); g.roundRect(-L.w / 2 - px, -L.h / 2 - py, L.w + px * 2, L.h + py * 2, L.size * .14); g.fill();
    }
    L.lines.forEach((line, i) => {
      const m = L.size * (it.font === 'comic' ? .33 : .32);
      const y = -L.h / 2 + L.lh * (i + .5) + m;
      if (it.kind !== 'emoji') {
        const dark = ['#14231B', '#E3261F', '#2E6BE0'].includes(it.color);
        if (it.style === 'outline') { g.strokeStyle = dark ? '#fff' : INK; g.lineWidth = L.size * .17; g.strokeText(line, 0, y); }
        g.fillStyle = it.style === 'box' ? (dark ? '#fff' : INK) : it.color;
      }
      g.fillText(line, 0, y);
    });
    g.restore();
    return L;
  }

  function draw(withSelection) {
    const H = imgH() + barH();
    if (cv.height !== H) { cv.height = H; fit(); }
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.drawImage(img, 0, barH(), W, imgH());
    S.items.forEach(drawItem);
    if (S.sign) {
      g.save(); g.font = '800 34px Kit, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      g.strokeStyle = INK; g.lineWidth = 7; g.strokeText('sportsmem', W - 22, H - 20); g.fillStyle = '#fff'; g.fillText('sportsmem', W - 22, H - 20); g.restore();
    }
    if (withSelection && S.items[sel]) {
      const it = S.items[sel], b = box(it), u = unit();
      g.save(); g.translate(it.x, it.y); g.rotate(it.rot * Math.PI / 180);
      g.lineWidth = 3 * u; g.strokeStyle = INK; g.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      g.setLineDash([8 * u, 8 * u]); g.strokeStyle = '#FFD21F'; g.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      g.setLineDash([]); g.beginPath(); g.arc(b.w / 2, b.h / 2, 12 * u, 0, 7); g.fillStyle = '#FFD21F'; g.fill(); g.lineWidth = 3 * u; g.strokeStyle = INK; g.stroke();
      g.restore();
    }
  }
  const unit = () => W / (cv.clientWidth || W); // canvas pixels per screen pixel
  const box = it => { const L = layout(it), p = 10 * unit(); return { w: L.w + p * 2 + (it.style === 'box' ? L.size * .4 : 0), h: L.h + p * 2 }; };

  function fit() {
    const st = $('stage'), w = st.clientWidth - 28, h = st.clientHeight - 24; if (w <= 0 || h <= 0) return;
    const k = Math.min(w / W, h / cv.height); cv.style.width = W * k + 'px'; cv.style.height = cv.height * k + 'px';
  }
  new ResizeObserver(() => { if (S && img) { fit(); draw(true); } }).observe($('stage'));

  // ---------- state ----------
  const snap = () => JSON.stringify(S);
  function commit(before) { if (before === snap()) return; undo.push(before); if (undo.length > 60) undo.shift(); $('undo').disabled = false; persist(); }
  function change(fn) { const b = snap(); fn(); commit(b); refresh(); }
  function persist() { store.set('draft', snap()); }

  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const text = o => Object.assign({ kind: 'text', x: W / 2, y: 200, w: 900, h: 0, size: 120, rot: 0, color: '#FFFFFF', style: 'outline', font: 'jersey', caps: false }, o);

  async function openTemplate(tp) {
    img = await loadImg(tp.src);
    S = { bg: 'tpl:' + tp.id, bar: false, sign: true, items: tp.slots.map(s => { const o = Object.assign({}, s, { text: s.t[lang], sample: true }); delete o.t; return text(o); }) };
    start();
  }
  async function openPhoto(file) {
    let url;
    try {
      url = URL.createObjectURL(file); const i = await loadImg(url);
      let sw = i.width, sh = i.height, sx = 0, sy = 0;
      if (sh / sw > 1.78) { const n = sw * 1.78; sy = (sh - n) / 2; sh = n; } else if (sw / sh > 2) { const n = sh * 2; sx = (sw - n) / 2; sw = n; }
      const c = document.createElement('canvas'); c.width = W; c.height = Math.round(W * sh / sw);
      c.getContext('2d').drawImage(i, sx, sy, sw, sh, 0, 0, c.width, c.height);
      photo = c.toDataURL('image/jpeg', .88);
    } catch (e) { toast(t('badPhoto')); return; } finally { if (url) URL.revokeObjectURL(url); }
    img = await loadImg(photo); store.set('photo', photo);
    S = { bg: 'photo', bar: false, sign: true, items: [text({ y: 130, h: 220, w: 1000, text: t('newText'), sample: true })] };
    start();
  }
  async function resume() {
    try {
      const d = JSON.parse(store.get('draft'));
      if (d.bg === 'photo') { photo = store.get('photo'); img = await loadImg(photo); } else img = await loadImg(TEMPLATES.find(x => 'tpl:' + x.id === d.bg).src);
      S = d; start();
    } catch (e) { $('resume').hidden = true; }
  }
  function start() {
    undo = []; $('undo').disabled = true; sel = -1; persist();
    $('home').hidden = true; $('editor').hidden = false; $('stickers').hidden = true;
    window.scrollTo(0, 0); fit(); refresh();
  }
  function goHome() { S = null; $('toast').classList.remove('on'); sel = -1; document.body.classList.remove('kb'); $('txt').blur(); $('editor').hidden = true; $('home').hidden = false; $('resume').hidden = !store.get('draft'); }

  // Called by the Android back button. Returns true when the page handled it.
  window.appBack = () => { if (!S) return false; if (sel >= 0) { select(-1); return true; } goHome(); return true; };

  // ---------- panel ----------
  function refresh() {
    const it = S.items[sel], isText = it && it.kind === 'text';
    $('editText').hidden = !isText; $('editItem').hidden = !it; if (it) $('stickers').hidden = true;
    $('addSticker').setAttribute('aria-expanded', !$('stickers').hidden);
    $('whiteBar').setAttribute('aria-pressed', S.bar); $('sign').setAttribute('aria-pressed', S.sign);
    $('hint').hidden = !!it || !$('stickers').hidden || !S.items.some(i => i.kind === 'text');
    if (it) $('size').value = it.size / (it.kind === 'emoji' ? 200 : 120);
    if (isText) {
      if ($('txt').value !== it.text) $('txt').value = it.text;
      for (const b of $('styles').children) { const [k, v] = b.dataset.v.split(':'); b.setAttribute('aria-pressed', k === 'caps' ? !!it.caps : it[k] === v); }
      for (const b of $('colors').children) b.setAttribute('aria-pressed', b.dataset.v === it.color);
    }
    draw(true);
  }
  function select(i) { if (i !== sel) $('txt').blur(); sel = i; refresh(); }

  function scaleItem(it, o, f) {
    const min = it.kind === 'emoji' ? 50 : 30, max = it.kind === 'emoji' ? 600 : 360;
    f = Math.min(max / o.size, Math.max(min / o.size, f));
    it.size = o.size * f; if (it.kind === 'text') { it.w = Math.min(1040, Math.max(160, o.w * f)); it.h = o.h ? o.h * f : 0; }
  }

  function buildUI() {
    document.documentElement.lang = lang ? 'el' : 'en';
    document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
    document.querySelectorAll('[data-l]').forEach(e => e.setAttribute('aria-label', t(e.dataset.l)));
    $('lang').textContent = t('other');
    $('grid').replaceChildren(...TEMPLATES.map(tp => { const b = document.createElement('button'), i = new Image(); i.src = tp.src; i.alt = ''; b.append(i, tp.name[lang]); b.onclick = () => openTemplate(tp); return b; }));
    $('styles').replaceChildren(...['style:outline', 'style:plain', 'style:box', 'font:jersey', 'font:comic', 'caps:1'].map(v => {
      const b = document.createElement('button'), [k, val] = v.split(':'); b.dataset.v = v; b.textContent = t(k === 'caps' ? 'caps' : val);
      if (k === 'font') { b.style.fontFamily = FONTS[val][1]; b.style.fontWeight = FONTS[val][0]; }
      b.onclick = () => change(() => { const it = S.items[sel]; if (k === 'caps') it.caps = !it.caps; else it[k] = val; }); return b;
    }));
    $('colors').replaceChildren(...COLORS.map(c => { const b = document.createElement('button'); b.dataset.v = c; b.style.backgroundColor = c; b.setAttribute('aria-label', c); b.onclick = () => change(() => S.items[sel].color = c); return b; }));
    $('stickers').replaceChildren(...STICKERS.map(e => { const b = document.createElement('button'); b.textContent = e; b.onclick = () => { change(() => { S.items.push({ kind: 'emoji', text: e, x: W / 2, y: cv.height / 2, size: 200, rot: 0 }); sel = S.items.length - 1; }); }; return b; }));
    $('resume').hidden = !store.get('draft');
  }

  $('lang').onclick = () => { lang = 1 - lang; store.set('lang', lang); buildUI(); };
  $('pick').onclick = () => $('file').click();
  $('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) openPhoto(f); };
  $('resume').onclick = resume;
  $('back').onclick = goHome;
  $('undo').onclick = () => { if (!undo.length) return; S = JSON.parse(undo.pop()); $('undo').disabled = !undo.length; sel = -1; persist(); refresh(); };
  $('addText').onclick = () => { change(() => { S.items.push(text({ text: t('newText'), sample: true, y: cv.height / 2 })); sel = S.items.length - 1; }); $('txt').focus(); };
  $('addSticker').onclick = () => { const open = $('stickers').hidden; sel = -1; refresh(); $('stickers').hidden = !open; $('hint').hidden = open; $('addSticker').setAttribute('aria-expanded', open); };
  $('whiteBar').onclick = () => change(() => {
    S.bar = !S.bar; sel = -1;
    if (S.bar) { S.items.forEach(i => i.y += BAR); S.items.push(text({ y: BAR / 2, w: 1010, h: 215, size: 110, color: INK, style: 'plain', text: t('barText'), sample: true, inBar: true })); sel = S.items.length - 1; }
    else { S.items = S.items.filter(i => !(i.inBar && i.y < BAR)); S.items.forEach(i => i.y = Math.max(60, i.y - BAR)); }
  });
  $('sign').onclick = () => change(() => S.sign = !S.sign);
  $('copy').onclick = () => change(() => { const c = JSON.parse(JSON.stringify(S.items[sel])); c.x = Math.min(W - 60, c.x + 50); c.y = Math.min(cv.height - 40, c.y + 60); delete c.inBar; S.items.push(c); sel = S.items.length - 1; });
  const del = () => change(() => { S.items.splice(sel, 1); sel = -1; });
  $('del').onclick = del;

  let typing = null;
  $('txt').onfocus = () => { typing = snap(); document.body.classList.add('kb'); if (S.items[sel] && S.items[sel].sample) $('txt').select(); clearTimeout(kbTimer); };
  $('txt').oninput = () => { const it = S.items[sel]; if (!it) return; it.text = $('txt').value; delete it.sample; draw(true); persist(); };
  $('txt').onblur = () => { kbTimer = setTimeout(() => { if (!pts.size) document.body.classList.remove('kb'); }, 60); if (S && typing) commit(typing); typing = null; };
  $('done').onclick = () => { $('txt').blur(); select(-1); };
  let sizing = null;
  $('size').oninput = () => { const it = S.items[sel]; if (!sizing) sizing = { b: snap(), o: Object.assign({}, it) }; scaleItem(it, sizing.o, $('size').value * (it.kind === 'emoji' ? 200 : 120) / sizing.o.size); draw(true); };
  $('size').onchange = () => { if (sizing) commit(sizing.b); sizing = null; };

  // ---------- touch: drag, corner handle, two-finger pinch and rotate ----------
  const pts = new Map(); let ges = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
  const local = (it, p) => { const a = -it.rot * Math.PI / 180, dx = p.x - it.x, dy = p.y - it.y; return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) }; };
  const hit = p => { for (let i = S.items.length - 1; i >= 0; i--) { const b = box(S.items[i]), l = local(S.items[i], p); if (Math.abs(l.x) <= b.w / 2 && Math.abs(l.y) <= Math.max(b.h / 2, 24 * unit())) return i; } return -1; };
  const polar = (a, b) => ({ d: Math.hypot(b.x - a.x, b.y - a.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI });
  const snapRot = r => { r = ((r + 180) % 360 + 360) % 360 - 180; return Math.abs(r) < 4 ? 0 : r; };

  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); const p = pos(e); pts.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    if (pts.size === 2 && S.items[sel]) { const [a, b] = [...pts.values()]; ges = { mode: 'pinch', b: ges ? ges.b : snap(), o: Object.assign({}, S.items[sel]), p0: polar(a, b), m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, moved: true }; return; }
    if (pts.size > 1) return;
    const cur = S.items[sel];
    if (cur) { const b = box(cur), l = local(cur, p); if (Math.hypot(l.x - b.w / 2, l.y - b.h / 2) < 26 * unit()) { ges = { mode: 'handle', b: snap(), o: Object.assign({}, cur), p0: polar(cur, p), moved: true }; return; } }
    const i = hit(p), was = i >= 0 && i === sel;
    // Leave the panel alone until the finger lifts: resizing the picture mid-drag would make the text jump.
    if (i !== sel) { $('txt').blur(); sel = i; draw(true); }
    ges = i < 0 ? { mode: 'none', b: snap() } : { mode: 'drag', b: snap(), o: Object.assign({}, S.items[i]), start: p, was, moved: false };
  });
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; const p = pos(e); pts.set(e.pointerId, p); const it = S && S.items[sel]; if (!ges || !it) return;
    const H = cv.height, clamp = (v, m) => Math.max(0, Math.min(m, v));
    if (ges.mode === 'drag') {
      const dx = p.x - ges.start.x, dy = p.y - ges.start.y; if (!ges.moved && Math.hypot(dx, dy) < 6 * unit()) return; ges.moved = true;
      it.x = clamp(ges.o.x + dx, W); it.y = clamp(ges.o.y + dy, H); if (Math.abs(it.x - W / 2) < 6 * unit()) it.x = W / 2;
    } else if (ges.mode === 'handle') { const q = polar(it, p); scaleItem(it, ges.o, q.d / ges.p0.d); it.rot = snapRot(ges.o.rot + q.a - ges.p0.a); }
    else if (pts.size >= 2) { const [a, b] = [...pts.values()], q = polar(a, b); scaleItem(it, ges.o, q.d / ges.p0.d); it.rot = snapRot(ges.o.rot + q.a - ges.p0.a); it.x = clamp(ges.o.x + (a.x + b.x) / 2 - ges.m.x, W); it.y = clamp(ges.o.y + (a.y + b.y) / 2 - ges.m.y, H); }
    draw(true);
  });
  const up = e => {
    if (!pts.delete(e.pointerId) || !ges || !S) return;
    if (pts.size) { if (ges.mode === 'pinch') ges.mode = 'done'; return; }
    const q = ges; ges = null; commit(q.b); if (document.activeElement !== $('txt')) document.body.classList.remove('kb'); refresh();
    if (e.type === 'pointerup' && q.mode === 'drag' && !q.moved && q.was && S.items[sel].kind === 'text') $('txt').focus(); // second tap edits the words
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', e => {
    if (e.key === 'Enter') { select((sel + 1) % (S.items.length || 1)); return; }
    const it = S.items[sel]; if (!it) return; const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (d) { e.preventDefault(); change(() => { it.x += d[0]; it.y += d[1]; }); } else if (e.key === 'Delete' || e.key === 'Backspace') del(); else if (e.key === 'Escape') select(-1);
  });

  // ---------- output ----------
  let toastTimer; function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2600); }
  function jpeg() { $('txt').blur(); draw(false); const d = cv.toDataURL('image/jpeg', .93); draw(true); return d; }
  const fileName = () => 'sportsmem-' + Date.now() + '.jpg';
  const toFile = d => { const s = atob(d.split(',')[1]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new File([u], fileName(), { type: 'image/jpeg' }); };
  function download(d) { const a = document.createElement('a'), u = URL.createObjectURL(toFile(d)); a.href = u; a.download = fileName(); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); toast(t('downloaded')); }
  $('save').onclick = () => { const d = jpeg(); if (native) toast(native.save(d.split(',')[1], fileName()) ? t('saved') : t('fail')); else download(d); };
  $('share').onclick = async () => {
    const d = jpeg();
    if (native) { if (!native.share(d.split(',')[1])) toast(t('fail')); return; }
    const f = toFile(d);
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') download(d); } } else download(d);
  };

  buildUI();
  Promise.all(['900 40px Jersey', '700 40px Comic', '800 40px Kit'].flatMap(f => [document.fonts.load(f, 'Aa'), document.fonts.load(f, 'Ωω')])).then(() => { if (S) draw(true); });
})();
