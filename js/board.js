/* הלוח החי: רכיב אחד לכל האתר. כל תרגיל מוזן כנתונים (ראו js/data).
   שורות נכתבות כמו בעט, איבר שעובר בין שורות זז למקומו החדש, סימוני עט (הקפה, מחיקה, חץ),
   הסבר ליד כל שורה, "פרק את האלגברה", מדרג רמזים, מהירות, קריינות ומצב "נסה לבד". */
import { h, s, tex, richTask as rich, plain, feedback, store, logMistake } from './ui.js';
import { getStroke } from '../vendor/perfect-freehand/perfect-freehand.mjs';
import { checkStep } from './checker.js';
import { boardFrames, inkPlan, inkRows, nestFrac } from './board-flow.js';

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
  let shown = 0, playing = null, level = store.get('level', 'learn'), tryMode = false, hintLvl = 0;
  const expanded = new Set();
  let frames = boardFrames(ex, level, expanded);
  let animating = false;
  let speed = store.get('speed', 1), voice = store.get('voice', false);
  const board = h('div', { class: 'board', 'aria-live': 'polite', 'data-exercise': ex.id, 'data-pen': ex.pen ? 'manual' : 'none' });
  const ink = s('svg', { class: 'ink', 'aria-hidden': 'true' });
  const fb = feedback();
  const hintBox = h('ol', { class: 'hints' });

  // בדיקת צעד מתייחסת לביטוי המתמטי הראשי הקודם גם אם הלוח כולל שורות עזר או מלכודות.
  const exprOf = i => i === 0 ? ex.start : steps[i - 1].expr ?? steps[i - 1].tex;
  const complete = () => shown === frames.length - 1;
  const nextStep = () => frames[shown + 1]?.step;
  const awaitingAnswer = () => tryMode && !playing?.force && !complete() && nextStep() !== frames[shown].step;

  function reframe() {
    const current = frames[shown];
    frames = boardFrames(ex, level, expanded);
    const same = frames.findIndex(frame => frame.id === current.id);
    shown = same >= 0 ? same : frames.findIndex(frame => frame.step === current.step - 1 && (frame.type === 'main' || frame.type === 'start'));
    render(false);
  }

  function explFor(frame) {
    if (frame.type === 'start') {
      return h('div', { class: 'expl' },
        h('div', { class: 'q' }, h('b', {}, 'זיהוי'), h('div', { html: rich(ex.identify) })),
        !tryMode ? h('div', { class: 'q' }, h('b', {}, 'בחירת כלי'), h('div', { html: rich(ex.tool) })) : null,
        ex.domain ? h('div', { class: 'q' }, h('b', {}, 'תנאים'), h('div', { html: rich(ex.domain) })) : null);
    }
    const { data, kind, step, type } = frame;
    const caption = (name, content) => content ? h('div', { class: 'q' }, h('b', {}, name), h('div', { html: rich(content) })) : null;
    if (type === 'trap') return h('div', { class: 'expl' },
      h('b', { class: 'warning-title' }, 'שורה שגויה — למה אסור'), h('div', { html: rich(data.why) }));
    const kindChip = h('span', { class: `kind op-${kind}` }, type === 'detail' ? 'שורת ביניים' : KINDS[kind]);
    if (level === 'exam') return h('div', { class: 'expl brief' }, kindChip, caption('מה עשינו', data.what));
    const hasDetails = type === 'main' && level === 'learn' && data.expand?.some(row => !row.onBoard);
    const open = expanded.has(step);
    const action = data.what || (type === 'detail' ? (data.rule?.length >= 12 ? data.rule : steps[step - 1].what || data.rule) : '');
    const labels = inkPlan(frame).filter(mark => mark.label || mark.labelTex).map(mark =>
      mark.labelTex ? h('span', { html: tex(mark.labelTex, false) }) : h('span', {}, mark.label));
    return h('div', { class: 'expl' }, kindChip,
      caption('מה עשינו', action),
      caption('למה', data.why),
      data.rule && data.rule !== action ? h('div', { class: 'rule', html: rich('<b>הכלל:</b> ' + data.rule) }) : null,
      caption('תנאים', data.cond), caption('מה הרווחנו', data.gain),
      data.warn ? h('div', { class: 'warning-title', html: rich(data.warn) }) : null,
      labels.length ? h('span', { class: 'sr-only' }, labels) : null,
      ex.inkStandard && inkPlan(frame).length ? h('button', { type: 'button', class: 'btn small', onclick() {
        focusedInk = frames.indexOf(frame);
        redrawInk();
      } }, 'הדגש שוב') : null,
      hasDetails ? h('button', { type: 'button', class: 'btn small', 'aria-pressed': String(open), onclick() {
        stop();
        if (open) expanded.delete(step); else expanded.add(step);
        reframe();
      } }, open ? 'סגור את הפירוק' : 'פרק את האלגברה') : null);
  }

  function rowFor(i) {
    const frame = frames[i];
    const wide = frame.data?.wide || /\\begin\{aligned\}/.test(frame.tex);
    const targetedTrap = frame.type === 'trap' && inkPlan(frame).length;
    return h('div', { class: `bl frame-${frame.type}${wide ? ' math-wide' : ''}${targetedTrap ? ' targeted-trap' : ''}`, 'data-i': i, 'data-step': frame.step },
      frame.type === 'trap' ? h('strong', { class: 'trap-heading' }, 'דוגמה שגויה') : null,
      h('div', { class: frame.type === 'detail' ? 'math eq' : 'math', html: tex(nestFrac(frame.tex), true) }), explFor(frame));
  }

  /* ---------- סימוני עט ---------- */
  function rel(el) {
    const b = board.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  }
  const visual = row => row?.querySelector('.math .katex-html') || row?.querySelector('.math');
  const marked = (row, key) => [...(visual(row)?.querySelectorAll('[data-k]') || [])].find(node => node.dataset.k === key);
  const rowAt = i => board.querySelector(`.bl[data-i="${i}"]`);
  const target = (i, where, key) => inkRows(frames, i, where).map(index => marked(rowAt(index), key)).find(Boolean);
  let focusedInk = null;

  function markPoints(m, a, bEl) {
    // מעטפת KaTeX היא בגובה שורת טקסט. טבלת השבר כוללת גם את המונה והמכנה.
    const fraction = a.querySelector(':scope > .mord > .mfrac > .vlist-t');
    const r = rel(fraction || a);
    if (fraction && a.children.length > 1) {
      const whole = rel(a), right = Math.max(r.x + r.w, whole.x + whole.w);
      r.x = Math.min(r.x, whole.x);
      r.w = right - r.x;
    }
    const pts = [];
    if (m.t === 'circle') {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      const rx = r.w / 2 + (m.pad ?? (fraction ? 3 : 7)), ry = r.h / 2 + (fraction ? 4 : 5);
      for (let t = 0; t <= 1.12; t += 0.02) { const a2 = -Math.PI * 0.6 + t * Math.PI * 2; const wob = 1 + 0.04 * Math.sin(t * 9); pts.push([cx + rx * wob * Math.cos(a2), cy + ry * wob * Math.sin(a2), 0.5]); }
    } else if (m.t === 'frame') {
      const x0 = r.x - 4, x1 = r.x + r.w + 4, y0 = r.y - 4, y1 = r.y + r.h + 3;
      [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]].forEach(([x, y], i, corners) => {
        if (!i) return;
        const [bx, by] = corners[i - 1];
        for (let t = 0; t <= 1; t += 0.1) pts.push([bx + t * (x - bx), by + t * (y - by), 0.5]);
      });
    } else if (m.t === 'brace' || m.t === 'label') {
      const y = r.y + r.h + 2;
      [[0, 0], [.08, 4], [.38, 4], [.5, 8], [.62, 4], [.92, 4], [1, 0]]
        .forEach(([x, offset]) => pts.push([r.x + x * r.w, y + offset, 0.5]));
    } else if (m.t === 'strike') {
      // מפינה לפינה בתוך האיבר בלבד: שני איברים צמודים (9 ו־−9) מקבלים שני קווים נפרדים ולא קו אחד רציף
      for (let t = 0; t <= 1; t += 0.05) pts.push([r.x + 1 + t * (r.w - 2), r.y + r.h * 0.95 - t * r.h * 0.9, 0.7]);
    } else if (m.t === 'under' || m.t === 'color') {
      for (let t = 0; t <= 1; t += 0.05) pts.push([r.x + t * r.w, r.y + r.h + 3 + Math.sin(t * 6) * 1.1, 0.5]);
    } else if (m.t === 'arrow') {
      if (!bEl) return null;
      const q = rel(bEl);
      const sameLine = a.closest('.bl') === bEl.closest('.bl') && Math.abs(r.y - q.y) < 20;
      const x0 = r.x + r.w / 2, y0 = sameLine ? r.y - 4 : r.y + r.h + 3, x1 = q.x + q.w / 2, y1 = q.y - 4;
      const cx = (x0 + x1) / 2 + (sameLine ? 0 : x1 > x0 ? 23 : -23);
      const cy = sameLine ? Math.min(y0, y1) - (m.bend ?? 26) : (y0 + y1) / 2;
      for (let t = 0; t <= 1; t += 0.04) pts.push([(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1, 0.5]);
      const [ax, ay] = pts[pts.length - 1], [bx, by] = pts[pts.length - 4];
      const ang = Math.atan2(ay - by, ax - bx);
      pts.push([ax - 9 * Math.cos(ang - 0.5), ay - 9 * Math.sin(ang - 0.5), 0.5], [ax, ay, 0.5], [ax - 9 * Math.cos(ang + 0.5), ay - 9 * Math.sin(ang + 0.5), 0.5]);
    }
    return pts;
  }
  const opts = { size: 3.4, thinning: 0.45, smoothing: 0.6, streamline: 0.4, simulatePressure: true };
  function drawMarks(i, animate) {
    const frame = frames[i], cur = rowAt(i);
    if (!frame || !cur) return;
    const marks = inkPlan(frame);
    if (!marks.length) return;
    for (const m of marks) {
      const a = target(i, m.on, m.k);
      if (!a) continue;
      const destination = m.to && target(i, m.toRow ?? m.on, m.to);
      const color = m.tone ? `var(--pen-${m.tone})` : `var(--op-${m.c || frame.kind}, var(--acc))`;
      const active = focusedInk ?? shown;
      // תקן הלוח: הסימון הפעיל מלא, וסימונים של שורות קודמות נשארים קריאים (לפחות 0.65)
      const opacity = ex.inkStandard ? (i === active ? '1' : '.7') : '.85';
      const pts = markPoints(m, a, destination);
      if (!pts?.length) continue;
      // מעקב וצביעה: הטקסט המתמטי עצמו נצבע. גם זוג מצטמצם נצבע, כדי שהמחיקה תהיה ברורה
      if (m.t === 'color' || m.t === 'strike' || m.track) {
        a.style.setProperty('--mark', color);
        a.classList.add('colored-term');
      }
      const path = s('path', { fill: color, opacity, 'data-ink-row': i, 'data-ink-type': m.t, 'data-ink-anchor': m.k,
        'data-ink-track': m.track ?? '', 'data-ink-to': m.to ?? '' });
      ink.append(path);
      if (m.labelTex) {
        const rect = rel(a);
        const label = h('span', { class: 'ink-math-label', 'aria-hidden': 'true', html: tex(m.labelTex, false) });
        Object.assign(label.style, { color, opacity, left: `${rect.x + rect.w / 2}px`, top: `${rect.y + rect.h + 11}px` });
        board.append(label);
      } else if (m.label) {
        const rect = rel(a);
        const label = s('text', { x: rect.x + rect.w / 2, y: rect.y + rect.h + 20, fill: color, opacity,
          'text-anchor': 'middle', class: 'ink-label' });
        label.textContent = m.label;
        ink.append(label);
      }
      // קו מחיקה בולט, ועוביו יחסי לגובה האיבר כדי שהספרה שמתחתיו תישאר קריאה
      const pen = m.t === 'strike' ? { ...opts, size: Math.max(2.8, Math.min(3.9, Math.abs(pts[0][1] - pts.at(-1)[1]) * 0.15)), thinning: 0.15 } : opts;
      if (!animate) { path.setAttribute('d', strokePath(getStroke(pts, pen))); continue; }
      const dur = (m.t === 'strike' ? 260 : 450) / speed, t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur), n = Math.max(2, Math.round(k * pts.length));
        path.setAttribute('d', strokePath(getStroke(pts.slice(0, n), { ...pen, last: k === 1 })));
        if (k < 1 && path.isConnected) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
  function redrawInk() {
    ink.replaceChildren();
    board.querySelectorAll('.ink-math-label').forEach(el => el.remove());
    board.querySelectorAll('.colored-term').forEach(el => el.classList.remove('colored-term'));
    for (let i = 0; i <= shown; i++) drawMarks(i, false);
  }

  /* ---------- מעבר מונפש בין שורות ---------- */
  function animateRow(row) {
    const math = row.querySelector('.math');
    const i = shown;
    const previous = [...board.querySelectorAll('.bl')].slice(0, i).findLast(el => !el.classList.contains('frame-trap'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = inkPlan(frames[i]).some(m => m.t === 'strike' && m.on === 'prev') ? 280 / speed : 0;
    row.style.setProperty('--wdur', `${650 / speed}ms`);
    row.style.setProperty('--wdelay', `${delay}ms`);
    const ghosts = [];
    const pairs = [...(ex.pen ? visual(row)?.querySelectorAll('[data-k]') || [] : [])]
      .map(el => [marked(previous, el.dataset.k), el]).filter(([src]) => src);
    if (reduced) { redrawInk(); return; }
    animating = true;
    pairs.forEach(([src, el]) => {
      const a = rel(src), b = rel(el);
      const g = src.cloneNode(true);
      g.classList.add('ghost');
      g.setAttribute('aria-hidden', 'true');
      Object.assign(g.style, { left: a.x + 'px', top: a.y + 'px', fontSize: getComputedStyle(src).fontSize,
        transitionDuration: `${550 / speed}ms`, transitionDelay: `${delay}ms` });
      board.append(g);
      el.classList.add('pending');
      ghosts.push([g, el, b.x - a.x, b.y - a.y]);
    });
    math.classList.add('write');
    drawMarks(i, true);
    requestAnimationFrame(() => requestAnimationFrame(() => ghosts.forEach(([g, , dx, dy]) => { g.style.transform = `translate(${dx}px,${dy}px)`; })));
    setTimeout(() => {
      if (!row.isConnected) return;
      ghosts.forEach(([g, el]) => { g.remove(); el.classList.remove('pending'); el.classList.add('fresh'); });
      math.classList.remove('write');
      animating = false;
      redrawInk();
    }, 700 / speed + delay);
  }

  function render(animate) {
    animating = false;
    focusedInk = null;
    board.querySelectorAll('.bl,.ghost,.try,.ink-math-label').forEach(e => e.remove());
    ink.replaceChildren();
    for (let i = 0; i <= shown; i++) {
      const row = rowFor(i);
      if (i === shown) row.classList.add('cur');
      board.append(row);
    }
    if (complete() && ex.takeaway) board.append(h('div', { class: 'try', html: rich('<b>מה לוקחים לתרגילים אחרים?</b> ' + ex.takeaway) }));
    if (complete() && ex.formal) board.append(h('details', { class: 'try alternative', 'data-solution': 'formal', ...(level === 'exam' ? { open: '' } : {}), ontoggle(e) {
      if (e.currentTarget.open) fit(e.currentTarget);
    } }, h('summary', {}, 'ההוכחה בנוסח להגשה'), h('div', { html: rich(ex.formal) })));
    if (complete() && ex.alternative) board.append(h('details', { class: 'try alternative', 'data-solution': 'alternative', ontoggle(e) {
      if (e.currentTarget.open) fit(e.currentTarget);
    } }, h('summary', {}, 'דרך חלופית'), h('div', { html: rich(ex.alternative) })));
    if (awaitingAnswer()) board.append(tryBox(nextStep()));
    for (let i = 0; i <= shown; i++) for (const mark of inkPlan(frames[i])) {
      if (mark.t === 'arrow' && (mark.toRow ?? mark.on) !== 'prev' && mark.on !== 'prev')
        rowAt(i)?.querySelector('.math').classList.add('room-above');
      if (mark.label || mark.labelTex)
        target(i, mark.on, mark.k)?.closest('.math')?.classList.add('room-below');
    }
    fit();
    if (animate && shown > 0) {
      for (let i = 0; i < shown; i++) drawMarks(i, false);
      const row = board.querySelector(`.bl[data-i="${shown}"]`);
      animateRow(row);
      if (frames[shown].type === 'main') speak(frames[shown].step);
      if (ex.followWriting) row.scrollIntoView({ block: 'nearest', behavior: 'instant' });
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
      if (scales[i] < 1) {
        const floor = formula.closest('.math-wide') ? 0.85 : 0;
        formula.style.fontSize = `${Math.max(floor, scales[i] * 0.98).toFixed(4)}em`;
      }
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
  function tryBox(step) {
    const st = steps[step - 1], at = shown;
    const question = h('b', { class: 'note' }, 'מה הצעד הבא?');
    const advance = () => { if (shown === at && question.isConnected) go(at + 1); };
    const showBtn = h('button', { type: 'button', class: 'btn', onclick: advance }, 'הראה את הצעד');
    if (st.choice) {   // שורה שאינה ביטוי (אי־שוויון, קבוצה, טענה): בחירה מנומקת במקום הקלדה
      const out = feedback();
      return h('div', { class: 'try' }, question, h('div', { html: rich(st.choice.q) }),
        st.choice.opts.map(o => {
          const btn = h('button', {
            type: 'button', class: 'btn choice', html: rich(o.t), onclick() {
              btn.classList.add(o.ok ? 'right' : 'wrong');
              if (o.ok) { out.ok(o.fb || 'נכון.'); setTimeout(advance, 900); }
              else { out.no(o.fb); logMistake({ topic: ex.title, step, input: plain(o.t), kind: 'choice' }); }
            },
          });
          return btn;
        }), out.el, h('div', { class: 'row' }, showBtn));
    }
    if (st.rel != null && st.rel !== '=' && !st.ask && st.limit == null) {   // אין בדיקה אוטומטית לשורה כזאת
      return h('div', { class: 'try' }, question, h('div', { html: rich('כתבו מה תעשו בשורה הבאה, ואז לחצו ״הראה את הצעד״ כדי להשוות.') }), h('div', { class: 'row' }, showBtn));
    }
    const mf = document.createElement('math-field');
    mf.setAttribute('dir', 'ltr');
    mf.setAttribute('aria-label', 'השורה הבאה');
    const out = feedback();
    const check = async () => {
      out.info('בודק…');
      const r = await checkStep(mf.value, exprOf(step - 1), st, ex.v);
      if (r.status === 'exact' || r.status === 'alt') { out.ok(r.msg); setTimeout(advance, 900); }
      else { out.no(r.msg); if (r.status !== 'empty') logMistake({ topic: ex.title, step, input: mf.value, kind: r.status }); }
    };
    mf.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    return h('div', { class: 'try' }, question,
      h('div', { html: rich(st.ask ? st.ask.q : st.limit != null ? 'מה ערך הגבול? כתבו מספר.' : 'כתבו את השורה הבאה (מה שבא אחרי סימן השוויון):') }),
      h('div', { class: 'row' }, mf, h('button', { type: 'button', class: 'btn primary', onclick: check }, 'בדוק'),
        showBtn),
      out.el);
  }

  /* ---------- רמזים: מבנה, כלי, הצעד הבא, פירוק, פתרון מלא ---------- */
  function nextHint() {
    const st = steps[nextStep() - 1];
    const lv = hintLvl + 1;
    let t;
    if (lv === 1) t = '<b>מבנה:</b> ' + ex.identify;
    else if (lv === 2) t = '<b>כלי:</b> ' + ex.tool;
    else if (lv === 3 && st) t = '<b>הצעד הבא:</b> ' + st.what;
    else if (lv === 4 && st) t = '<b>פירוק הצעד:</b> ' + (st.expand?.length ? st.expand.map(x => `\\[${x.tex}\\]`).join('') : st.rule || st.what);
    else { play(true); hintLvl = 5; sync(); return; }
    hintLvl = lv;
    hintBox.append(h('li', { html: rich(t) }));
    sync();
  }

  function go(n) {
    const target = Math.max(0, Math.min(frames.length - 1, n));
    const forward = target === shown + 1;
    shown = target;
    hush();
    spoken = Promise.resolve();
    if (hintLvl > 2) { hintLvl = 2; hintBox.querySelectorAll('li:nth-child(n+3)').forEach(e => e.remove()); }
    fb.clear();
    render(forward);
  }
  function play(force) {
    if (playing) { stop(); sync(); return; }
    if (complete()) go(0);
    const tok = playing = { force };
    (async () => {
      while (playing === tok && !complete() && !awaitingAnswer()) {
        go(shown + 1);
        await Promise.all([new Promise(r => setTimeout(r, 2600 / speed)), spoken]);
      }
      if (playing === tok) { playing = null; sync(); }
    })();
  }

  const b = {
    start: h('button', { type: 'button', class: 'btn', 'aria-label': 'מההתחלה', onclick() { stop(); go(0); } }, '⏮ מההתחלה'),
    back: h('button', { type: 'button', class: 'btn', 'aria-label': 'צעד אחורה', onclick() { stop(); go(shown - 1); } }, '→ אחורה'),
    next: h('button', { type: 'button', class: 'btn primary', 'aria-label': 'צעד קדימה', onclick() { stop(); if (!awaitingAnswer()) go(shown + 1); } }, 'צעד ←'),
    play: h('button', { type: 'button', class: 'btn', onclick() { play(); } }, '▶ נגן'),
    levels: LEVELS.map(([id, label]) => h('button', { type: 'button', class: 'btn', 'data-level': id, 'aria-pressed': String(level === id), onclick() { stop(); level = id; store.set('level', id); reframe(); } }, label)),
    tryb: h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick() { tryMode = !tryMode; stop(); render(false); } }, 'נסה לבד'),
    voice: h('button', { type: 'button', class: 'btn', 'aria-pressed': String(voice), onclick() { voice = !voice; store.set('voice', voice); if (!voice) hush(); sync(); } }, 'קריינות'),
    hint: h('button', { type: 'button', class: 'btn', onclick: nextHint }, 'רמז'),
  };
  const spd = h('input', { type: 'range', min: '0.5', max: '2', step: '0.25', value: String(speed), 'aria-label': 'מהירות', oninput() { speed = +spd.value; store.set('speed', speed); spdVal.textContent = `×${speed}`; } });
  const spdVal = h('span', {}, `×${speed}`);
  function stop() { playing = null; hush(); }
  function sync() {
    b.back.disabled = shown === 0; b.start.disabled = shown === 0;
    b.next.disabled = complete() || awaitingAnswer();
    b.play.textContent = playing ? '⏸ עצור' : '▶ נגן';
    b.levels.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.level === level)));
    b.tryb.setAttribute('aria-pressed', String(tryMode));
    b.voice.setAttribute('aria-pressed', String(voice));
    b.hint.disabled = hintLvl >= 5 || complete();
    b.hint.textContent = hintLvl >= 4 ? 'רמז אחרון: פתרון מלא' : `רמז ${hintLvl + 1} מתוך 5`;
  }

  board.append(ink);
  let lastSize = '', prevSize = '';
  const refit = () => { fit(); if (!animating) redrawInk(); };
  const resize = new ResizeObserver(() => {
    const size = board.clientWidth + ':' + getComputedStyle(board).fontSize;
    if (size === lastSize) { if (!animating) redrawInk(); return; }
    // התאמת הגודל משנה את גובה הדף, פס הגלילה מופיע ונעלם, והרוחב קופץ בין שני ערכים.
    // בקפיצה חוזרת מתאימים רק לרוחב הצר, שמתאים גם לרחב, וכך הלולאה נעצרת
    const pingPong = size === prevSize, narrower = parseFloat(size) < parseFloat(lastSize);
    prevSize = lastSize; lastSize = size;
    // ההתאמה נדחית לפריים הבא: שינוי גודל בתוך ההתראה עצמה יוצר את שגיאת ResizeObserver loop
    if (!pingPong || narrower) requestAnimationFrame(refit);
    else if (!animating) redrawInk();
  });
  resize.observe(board);
  // טעינת גופני KaTeX משנה את מידות הנוסחאות. מציירים מחדש גם באמצע אנימציה, אחרת הסימונים נשארים במקום הישן עד סופה
  const refont = () => { fit(); redrawInk(); };
  document.fonts.addEventListener('loadingdone', refont);
  window.addEventListener('hashchange', () => {
    resize.disconnect();
    document.fonts.removeEventListener('loadingdone', refont);
  }, { once: true });
  const kinds = [...new Set(steps.map(x => x.kind))];
  const root = h('div', { class: 'live' },
    h('div', { class: 'ctrl' }, b.start, b.back, b.next, b.play, b.tryb, b.hint, h('span', { class: 'seg', role: 'group', 'aria-label': 'רמת פירוט' }, b.levels), b.voice, h('span', { class: 'speed' }, 'מהירות', spd, spdVal)),
    h('div', { class: 'legend', 'aria-label': 'צבעי הפעולות' }, kinds.map(k => h('span', { class: `op-${k}` }, KINDS[k]))),
    board, hintBox, fb.el);
  render(false);
  return root;
}
