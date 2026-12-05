/* הלוח החי: רכיב אחד לכל האתר. כל תרגיל מוזן כנתונים (ראו js/data).
   שורות נכתבות כמו בעט, איבר שעובר בין שורות זז למקומו החדש, סימוני עט (הקפה, מחיקה, חץ),
   הסבר ליד כל שורה, "פרק את האלגברה", מדרג רמזים, מהירות, קריינות ומצב "נסה לבד". */
import { h, s, tex, richTask as rich, plain, feedback, store, logMistake } from './ui.js';
import { getStroke } from '../vendor/perfect-freehand/perfect-freehand.mjs';
import { checkStep } from './checker.js';

import { KINDS } from './kinds.js';
export { KINDS };
const LEVELS = [['exam', 'מצב מבחן'], ['learn', 'מצב למידה'], ['detail', 'אלגברה מפורטת']];


const strokePath = pts => {
  if (pts.length < 2) return '';
  const d = pts.reduce((acc, [x0, y0], i, a) => { const [x1, y1] = a[(i + 1) % a.length]; acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); return acc; }, ['M', ...pts[0], 'Q']);
  return d.join(' ') + ' Z';
};

// רשימת קובצי הקריינות; אם אין קובץ (או שהאתר נפתח מהדיסק) הלוח עובר להקראת הדפדפן
let manifestP = null;
const manifest = () => manifestP || (manifestP = fetch('audio/manifest.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));

export function liveBoard(ex) {
  const steps = ex.steps;
  window.addEventListener('hashchange', () => { playing = null; hush(); }, { once: true });
  const pre = ex.pre || '';
  let shown = 0, playing = null, level = store.get('level', 'learn'), tryMode = false, hintLvl = 0;
  let speed = store.get('speed', 1), voice = store.get('voice', false);
  const board = h('div', { class: 'board', 'aria-live': 'polite' });
  const ink = s('svg', { class: 'ink', 'aria-hidden': 'true' });
  const fb = feedback();
  const hintBox = h('ol', { class: 'hints' });

  // rel: מה מחבר את השורה לקודמת ('=' כברירת מחדל, '' לשורה שהיא טענה בפני עצמה, למשל חסימה)
  const lineTex = i => i === 0 ? pre + ex.start : (steps[i - 1].rel ?? '=') + (steps[i - 1].noPre ? '' : pre) + steps[i - 1].tex;
  // expr: הביטוי שממנו ממשיכה שרשרת השוויון, כשהשורה עצמה היא טענה (למשל "סכום = סכום + איבר אחרון")
  const exprOf = i => i === 0 ? ex.start : steps[i - 1].expr ?? steps[i - 1].tex;

  function explFor(i) {
    if (i === 0) {
      return h('div', { class: 'expl' },
        h('div', { class: 'q' }, h('b', {}, 'זיהוי'), h('div', { html: rich(ex.identify) })),
        h('div', { class: 'q' }, h('b', {}, 'בחירת כלי'), h('div', { html: rich(ex.tool) })),
        ex.domain ? h('div', { class: 'q' }, h('b', {}, 'תנאים'), h('div', { html: rich(ex.domain) })) : null);
    }
    const st = steps[i - 1];
    const kindChip = h('span', { class: `kind op-${st.kind}` }, KINDS[st.kind] || st.kind);
    if (level === 'exam') return h('div', { class: 'expl brief' }, kindChip, h('div', { class: 'q' }, h('b', {}, 'מה עשינו'), h('div', { html: rich(st.what) })));
    const alg = st.expand && st.expand.length ? algebra(i, st) : null;
    return h('div', { class: 'expl' }, kindChip,
      h('div', { class: 'q' }, h('b', {}, 'מה עשינו'), h('div', { html: rich(st.what) })),
      st.why ? h('div', { class: 'q' }, h('b', {}, 'למה'), h('div', { html: rich(st.why) })) : null,
      st.rule ? h('div', { class: 'rule', html: rich('<b>הכלל:</b> ' + st.rule) }) : null,
      st.goal ? h('div', { class: 'q' }, h('b', {}, 'מה הרווחנו'), h('div', { html: rich(st.goal) })) : null,
      alg ? h('div', { class: 'row' }, alg.btn) : null, alg && alg.panel);
  }

  /* לוח ביניים של "פרק את האלגברה": השורה שלפני, כל שורות הביניים כמשוואות אמיתיות (אפשר להתקדם שורה אחת בכל פעם), והשורה שבלוח.
     לכל שורת ביניים אפשר לצרף: what (מה עשינו), why (למה), rule (הכלל), cond (תנאים), gain (מה הרווחנו), warn (אזהרה). */
  function algebra(i, st) {
    const rows = st.expand, open0 = level === 'detail';
    let k = open0 ? rows.length : 1;
    const panel = h('div', { class: 'algebra', hidden: !open0 });
    const list = h('ol', { class: 'sub' }), count = h('span', { class: 'note', role: 'status' });
    const mk = (label, fn) => h('button', { type: 'button', class: 'btn small', onclick: fn }, label);
    const prevB = mk('→ שורה קודמת', () => { k = Math.max(1, k - 1); draw(true); });
    const nextB = mk('שורה הבאה ←', () => { k = Math.min(rows.length, k + 1); draw(true); });
    const allB = mk('הצג את כל השורות', () => { k = rows.length; draw(true); });
    const eqRow = x => h('div', { class: 'eq', html: tex(x, true) });
    const lab = (name, text) => text ? h('div', { class: 'q' }, h('b', {}, name), h('div', { html: rich(text) })) : null;
    function draw(live) {
      list.replaceChildren(
        h('li', { class: 'before' }, h('div', { class: 'tag' }, 'לפני'), eqRow(lineTex(i - 1))),
        ...rows.slice(0, k).map((x, j) => h('li', { class: j === k - 1 && live ? 'new' : '' },
          h('div', { class: 'tag' }, `שורה ${j + 1}`), eqRow(x.tex),
          lab('מה עשינו', x.what), lab('למה', x.why), lab('הכלל', x.rule), lab('תנאים', x.cond), lab('מה הרווחנו', x.gain),
          x.warn ? h('div', { class: 'w', html: rich('⚠ ' + x.warn) }) : null)),
        k === rows.length ? h('li', { class: 'after' }, h('div', { class: 'tag' }, 'אחרי: השורה בלוח'), eqRow(lineTex(i))) : null);
      count.textContent = `שורה ${k} מתוך ${rows.length}`;
      prevB.disabled = k <= 1; nextB.disabled = allB.disabled = k >= rows.length;
      if (live) { fit(panel); redrawInk(); }
    }
    panel.append(h('div', { class: 'row' }, prevB, nextB, allB, count), list);
    draw(false);
    const btn = h('button', {
      type: 'button', class: 'btn small', 'aria-expanded': String(open0),
      onclick() {
        panel.hidden = !panel.hidden;
        btn.setAttribute('aria-expanded', String(!panel.hidden));
        btn.textContent = panel.hidden ? 'פרק את האלגברה' : 'סגור את הפירוק';
        if (!panel.hidden) { fit(panel); }
        redrawInk();
      },
    }, open0 ? 'סגור את הפירוק' : 'פרק את האלגברה');
    return { btn, panel };
  }

  function rowFor(i) {
    return h('div', { class: 'bl', 'data-i': i }, h('div', { class: 'math', html: tex(lineTex(i), true) }), explFor(i));
  }

  /* ---------- סימוני עט ---------- */
  function rel(el) {
    const b = board.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  }
  function markPoints(m, row) {
    const find = k => row && row.querySelector(`[data-k="${k}"]`);
    const a = find(m.k);
    if (!a) return null;
    const r = rel(a);
    const pts = [];
    if (m.t === 'circle') {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + 7, ry = r.h / 2 + 5;
      for (let t = 0; t <= 1.12; t += 0.02) { const a2 = -Math.PI * 0.6 + t * Math.PI * 2; const wob = 1 + 0.04 * Math.sin(t * 9); pts.push([cx + rx * wob * Math.cos(a2), cy + ry * wob * Math.sin(a2), 0.5]); }
    } else if (m.t === 'strike') {
      for (let t = 0; t <= 1; t += 0.05) pts.push([r.x - 3 + t * (r.w + 6), r.y + r.h * 0.78 - t * r.h * 0.56 + Math.sin(t * 7) * 1.2, 0.6]);
    } else if (m.t === 'under') {
      for (let t = 0; t <= 1; t += 0.05) pts.push([r.x + t * r.w, r.y + r.h + 3 + Math.sin(t * 6) * 1.1, 0.5]);
    } else if (m.t === 'arrow') {
      const bEl = m.to && (m.toRow === 'cur' ? board.querySelector(`.bl[data-i="${shown}"] [data-k="${m.to}"]`) : find(m.to));
      if (!bEl) return null;
      const q = rel(bEl);
      const x0 = r.x + r.w / 2, y0 = r.y + r.h + 2, x1 = q.x + q.w / 2, y1 = q.y - 2;
      const cx = (x0 + x1) / 2 + (x1 > x0 ? 30 : -30), cy = (y0 + y1) / 2;
      for (let t = 0; t <= 1; t += 0.04) pts.push([(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1, 0.5]);
      const [ax, ay] = pts[pts.length - 1], [bx, by] = pts[pts.length - 4];
      const ang = Math.atan2(ay - by, ax - bx);
      pts.push([ax - 9 * Math.cos(ang - 0.5), ay - 9 * Math.sin(ang - 0.5), 0.5], [ax, ay, 0.5], [ax - 9 * Math.cos(ang + 0.5), ay - 9 * Math.sin(ang + 0.5), 0.5]);
    }
    return pts;
  }
  const opts = { size: 3.4, thinning: 0.45, smoothing: 0.6, streamline: 0.4, simulatePressure: true };
  function drawMarks(i, animate) {
    const st = steps[i - 1];
    if (!st || !st.marks) return;
    for (const m of st.marks) {
      const row = board.querySelector(`.bl[data-i="${m.on === 'prev' ? i - 1 : i}"]`);
      const pts = markPoints(m, row);
      if (!pts) continue;
      const path = s('path', { fill: `var(--op-${m.c || st.kind})`, opacity: '0.85' });
      ink.append(path);
      if (!animate) { path.setAttribute('d', strokePath(getStroke(pts, opts))); continue; }
      const dur = 650 / speed, t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur), n = Math.max(2, Math.round(k * pts.length));
        path.setAttribute('d', strokePath(getStroke(pts.slice(0, n), Object.assign({}, opts, { last: k === 1 }))));
        if (k < 1 && path.isConnected) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
  function redrawInk() { ink.replaceChildren(); for (let i = 1; i <= shown; i++) drawMarks(i, false); }

  /* ---------- מעבר מונפש בין שורות ---------- */
  function animateRow(row) {
    const math = row.querySelector('.math');
    const prev = board.querySelector(`.bl[data-i="${shown - 1}"] .math`);
    board.style.setProperty('--wdur', `${900 / speed}ms`);
    board.style.setProperty('--mdur', `${750 / speed}ms`);
    const ghosts = [];
    math.querySelectorAll('[data-k]').forEach(el => {
      const src = prev && prev.querySelector(`[data-k="${el.dataset.k}"]`);
      if (!src) { el.classList.add('fresh'); return; }
      const a = rel(src), b = rel(el);
      if (Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1) return;
      const g = src.cloneNode(true);
      g.classList.add('ghost');
      Object.assign(g.style, { left: a.x + 'px', top: a.y + 'px' });
      board.append(g);
      el.classList.add('pending');
      ghosts.push([g, el, b.x - a.x, b.y - a.y]);
    });
    math.classList.add('write');
    requestAnimationFrame(() => requestAnimationFrame(() => ghosts.forEach(([g, , dx, dy]) => { g.style.transform = `translate(${dx}px,${dy}px)`; })));
    setTimeout(() => {
      ghosts.forEach(([g, el]) => { g.remove(); el.classList.remove('pending'); el.classList.add('fresh'); });
      math.classList.remove('write');
      drawMarks(shown, true);
    }, 780 / speed);
  }

  function render(animate) {
    board.querySelectorAll('.bl,.ghost,.try').forEach(e => e.remove());
    ink.replaceChildren();
    for (let i = 0; i <= shown; i++) {
      const row = rowFor(i);
      if (i === shown) row.classList.add('cur');
      board.append(row);
    }
    if (shown === steps.length && ex.takeaway) board.append(h('div', { class: 'try', html: rich('<b>מה לוקחים לתרגילים אחרים?</b> ' + ex.takeaway) }));
    if (shown === steps.length && ex.formal) board.append(h('details', { class: 'try alternative', ontoggle(e) {
      if (e.currentTarget.open) fit(e.currentTarget);
    } }, h('summary', {}, 'ההוכחה בנוסח להגשה'), h('div', { html: rich(ex.formal) })));
    if (shown === steps.length && ex.alternative) board.append(h('details', { class: 'try alternative', ontoggle(e) {
      if (e.currentTarget.open) fit(e.currentTarget);
    } }, h('summary', {}, 'דרך חלופית'), h('div', { html: rich(ex.alternative) })));
    if (tryMode && shown < steps.length) board.append(tryBox());
    fit();
    if (animate && shown > 0) {
      animateRow(board.querySelector(`.bl[data-i="${shown}"]`));
      for (let i = 1; i < shown; i++) drawMarks(i, false);
      speak(shown);
    } else redrawInk();
    sync();
  }

  // מודדים את הרוחב הטבעי של הנוסחה, גם כשהמסגרת שלה מסתירה גלישה.
  function fit(root = board) {
    const formulas = [...root.querySelectorAll('.math > .katex-display, .eq > .katex-display')]
      .filter(formula => formula.parentElement.clientWidth > 0);
    for (const formula of formulas) formula.style.fontSize = '';
    const scales = formulas.map(formula => {
      const frame = formula.parentElement, style = getComputedStyle(frame);
      const available = frame.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return available / formula.getBoundingClientRect().width;
    });
    formulas.forEach((formula, i) => {
      if (scales[i] < 1) formula.style.fontSize = `${(scales[i] * 0.98).toFixed(4)}em`;
    });
  }

  /* ---------- קריינות ---------- */
  // קובץ MP3 מוקלט מראש (audio/manifest.json, נוצר ב־tools/narrate.mjs); בלעדיו הקראת הדפדפן.
  // מחזיר הבטחה שמתקיימת כשהקריינות נגמרת, כדי ש"נגן" יחכה לה.
  let audio = null, spoken = Promise.resolve();
  function hush() { if (audio) { audio.pause(); audio = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function speak(i) {
    hush();
    if (!voice) return (spoken = Promise.resolve());
    const st = steps[i - 1], rate = Math.min(1.6, Math.max(0.7, speed));
    return (spoken = manifest().then(m => new Promise(done => {
      const file = m[ex.id] && m[ex.id][i - 1];
      if (file) {
        const a = audio = new Audio('audio/' + file);
        a.playbackRate = rate; a.onended = a.onerror = done; a.onpause = done;
        a.play().catch(done);
      } else if (window.speechSynthesis) {
        const u = new SpeechSynthesisUtterance(st.say || plain(`${st.what} ${st.why || ''}`));
        u.lang = 'he-IL'; u.rate = rate; u.onend = u.onerror = done;
        const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.startsWith('he'));
        if (v) u.voice = v;
        speechSynthesis.speak(u);
      } else done();
    })));
  }

  /* ---------- נסה לבד ---------- */
  function tryBox() {
    const st = steps[shown];
    const showBtn = h('button', { type: 'button', class: 'btn', onclick() { go(shown + 1); } }, 'הראה את הצעד');
    if (st.choice) {   // שורה שאינה ביטוי (אי־שוויון, קבוצה, טענה): בחירה מנומקת במקום הקלדה
      const out = feedback();
      return h('div', { class: 'try' }, h('div', { html: rich(st.choice.q) }),
        st.choice.opts.map(o => {
          const btn = h('button', {
            type: 'button', class: 'btn choice', html: rich(o.t), onclick() {
              btn.classList.add(o.ok ? 'right' : 'wrong');
              if (o.ok) { out.ok(o.fb || 'נכון.'); setTimeout(() => go(shown + 1), 900); }
              else { out.no(o.fb); logMistake({ topic: ex.title, step: shown + 1, input: plain(o.t), kind: 'choice' }); }
            },
          });
          return btn;
        }), out.el, h('div', { class: 'row' }, showBtn));
    }
    if (st.rel != null && st.rel !== '=' && !st.ask && st.limit == null) {   // אין בדיקה אוטומטית לשורה כזאת
      return h('div', { class: 'try' }, h('div', { html: rich('בשורה הזאת אין בדיקה אוטומטית. כתבו אותה על דף, ואז לחצו "הראה את הצעד" כדי להשוות.') }), h('div', { class: 'row' }, showBtn));
    }
    const mf = document.createElement('math-field');
    mf.setAttribute('dir', 'ltr');
    mf.setAttribute('aria-label', 'השורה הבאה');
    const out = feedback();
    const check = async () => {
      out.info('בודק…');
      const r = await checkStep(mf.value, exprOf(shown), st, ex.v);
      if (r.status === 'exact' || r.status === 'alt') { out.ok(r.msg); setTimeout(() => go(shown + 1), 900); }
      else { out.no(r.msg); if (r.status !== 'empty') logMistake({ topic: ex.title, step: shown + 1, input: mf.value, kind: r.status }); }
    };
    mf.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    return h('div', { class: 'try' },
      h('div', { html: rich(st.ask ? st.ask.q : st.limit != null ? 'מה ערך הגבול? כתבו מספר.' : 'כתבו את השורה הבאה (מה שבא אחרי סימן השוויון):') }),
      h('div', { class: 'row' }, mf, h('button', { type: 'button', class: 'btn primary', onclick: check }, 'בדוק'),
        h('button', { type: 'button', class: 'btn', onclick() { go(shown + 1); } }, 'הראה את הצעד')),
      out.el);
  }

  /* ---------- רמזים: מבנה, כלי, הצעד הבא, פירוק, פתרון מלא ---------- */
  function nextHint() {
    const st = steps[shown];
    const lv = hintLvl + 1;
    let t;
    if (lv === 1) t = '<b>מבנה:</b> ' + ex.identify;
    else if (lv === 2) t = '<b>כלי:</b> ' + ex.tool;
    else if (lv === 3 && st) t = '<b>הצעד הבא:</b> ' + st.what;
    else if (lv === 4 && st) t = '<b>פירוק הצעד:</b> ' + (st.expand ? st.expand.map(x => `\\(${x.tex}\\)`).join(' , ') : st.rule || st.what);
    else { play(true); hintLvl = 5; sync(); return; }
    hintLvl = lv;
    hintBox.append(h('li', { html: rich(t) }));
    sync();
  }

  function go(n) {
    const target = Math.max(0, Math.min(steps.length, n));
    const forward = target === shown + 1;
    shown = target;
    hush();
    if (hintLvl > 2) { hintLvl = 2; hintBox.querySelectorAll('li:nth-child(n+3)').forEach(e => e.remove()); }
    fb.clear();
    render(forward);
  }
  function play(force) {
    if (playing) { stop(); sync(); return; }
    if (shown >= steps.length) go(0);
    const was = tryMode; if (force) tryMode = false;
    const tok = playing = {};
    (async () => {
      while (playing === tok && shown < steps.length) {
        go(shown + 1);
        await Promise.all([new Promise(r => setTimeout(r, 2600 / speed)), spoken]);
      }
      if (playing === tok) { playing = null; tryMode = was; sync(); }
    })();
  }

  const b = {
    start: h('button', { type: 'button', class: 'btn', 'aria-label': 'מההתחלה', onclick() { stop(); go(0); } }, '⏮ מההתחלה'),
    back: h('button', { type: 'button', class: 'btn', 'aria-label': 'צעד אחורה', onclick() { stop(); go(shown - 1); } }, '→ אחורה'),
    next: h('button', { type: 'button', class: 'btn primary', 'aria-label': 'צעד קדימה', onclick() { stop(); if (tryMode) return; go(shown + 1); } }, 'צעד ←'),
    play: h('button', { type: 'button', class: 'btn', onclick() { play(); } }, '▶ נגן'),
    levels: LEVELS.map(([id, label]) => h('button', { type: 'button', class: 'btn', 'data-level': id, 'aria-pressed': String(level === id), onclick() { level = id; store.set('level', id); render(false); } }, label)),
    tryb: h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick() { tryMode = !tryMode; stop(); render(false); } }, 'נסה לבד'),
    voice: h('button', { type: 'button', class: 'btn', 'aria-pressed': String(voice), onclick() { voice = !voice; store.set('voice', voice); if (!voice) hush(); sync(); } }, 'קריינות'),
    hint: h('button', { type: 'button', class: 'btn', onclick: nextHint }, 'רמז'),
  };
  const spd = h('input', { type: 'range', min: '0.5', max: '2', step: '0.25', value: String(speed), 'aria-label': 'מהירות', oninput() { speed = +spd.value; store.set('speed', speed); spdVal.textContent = `×${speed}`; } });
  const spdVal = h('span', {}, `×${speed}`);
  function stop() { playing = null; hush(); }
  function sync() {
    b.back.disabled = shown === 0; b.start.disabled = shown === 0;
    b.next.disabled = shown >= steps.length || tryMode;
    b.play.textContent = playing ? '⏸ עצור' : '▶ נגן';
    b.levels.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.level === level)));
    b.tryb.setAttribute('aria-pressed', String(tryMode));
    b.voice.setAttribute('aria-pressed', String(voice));
    b.hint.disabled = hintLvl >= 5 || shown >= steps.length;
    b.hint.textContent = hintLvl >= 4 ? 'רמז אחרון: פתרון מלא' : `רמז ${hintLvl + 1} מתוך 5`;
  }

  board.append(ink);
  let lastSize = '';
  const refit = () => { fit(); if (!board.querySelector('.ghost')) redrawInk(); };
  const resize = new ResizeObserver(() => {
    const size = board.clientWidth + ':' + getComputedStyle(board).fontSize;
    if (size !== lastSize) { lastSize = size; refit(); }
    else if (!board.querySelector('.ghost')) redrawInk();
  });
  resize.observe(board);
  document.fonts.addEventListener('loadingdone', refit);
  window.addEventListener('hashchange', () => {
    resize.disconnect();
    document.fonts.removeEventListener('loadingdone', refit);
  }, { once: true });
  const kinds = [...new Set(steps.map(x => x.kind))];
  const root = h('div', { class: 'live' },
    h('div', { class: 'ctrl' }, b.start, b.back, b.next, b.play, b.tryb, b.hint, h('span', { class: 'seg', role: 'group', 'aria-label': 'רמת פירוט' }, b.levels), b.voice, h('span', { class: 'speed' }, 'מהירות', spd, spdVal)),
    h('div', { class: 'legend', 'aria-label': 'צבעי הפעולות' }, kinds.map(k => h('span', { class: `op-${k}` }, KINDS[k]))),
    board, hintBox, fb.el);
  render(false);
  return root;
}
