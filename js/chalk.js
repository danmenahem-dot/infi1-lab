/* פתרון חי על לוח גיר: הלוח פותר את התרגיל בכתב יד, בלי טקסט הסבר. רק צפייה, עצירה, מהירות ושוב.
   השורות נגזרות מנתוני הלוח המלמד (אותן שורות שנבדקו ב־verify), והסימונים שלו הופכים לפעולות גיר:
   strike → מחיקה, frame → הקפת התשובה, שאר הסימונים → הדגשה, ובמעבר לגבול איבר שהופך ל־0 מקבל →0. */
import { h } from './ui.js';
import { CHALK_MACROS, chalkRows } from "./chalk-rows.js";

const ARROW = '<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M15 3 C7 9,7 18,13 26 M8 21 L13 26 L18 21"/></svg>';

export function chalkBoard(ex) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const board = h('div', { class: 'chalk-rows' }), done = h('div', { class: 'chalk-done' }, '✓ סיימנו');
  const playB = h('button', { type: 'button', class: 'btn primary', 'aria-label': 'הפעלה או עצירה' });
  const again = h('button', { type: 'button', class: 'btn' }, '↺ שוב מההתחלה');
  const speeds = [['איטי', 0.5], ['רגיל', 1], ['מהיר', 2]].map(([t, r]) => h('button', { type: 'button', class: 'btn small', 'data-r': r, 'aria-pressed': r === 1 ? 'true' : 'false' }, t));
  let rate = 1, anims = [], state = 'idle';
  const lbl = () => { playB.textContent = state === 'play' ? '❚❚ עצור' : state === 'pause' ? '▶ המשך' : state === 'end' ? '↺ שוב' : '▶ הפעל'; };
  const kt = (el, t) => {
    try { window.katex.render('\\displaystyle ' + t, el, { throwOnError: false, trust: true, strict: 'ignore', macros: { ...CHALK_MACROS } }); }
    catch { el.textContent = t; }
  };
  const showAll = () => {
    board.querySelectorAll('.chalk-note').forEach(n => { n.style.opacity = 1; });
    board.querySelectorAll('.chalk-wr').forEach(w => { w.style.clipPath = 'none'; });
    board.querySelectorAll('.tz').forEach(t => { t.style.opacity = 1; });
    board.querySelectorAll('.hl').forEach(x => { x.style.backgroundColor = 'rgba(255,230,128,.28)'; });
    board.querySelectorAll('.strike').forEach(s => { s.style.transform = 'rotate(-24deg) scaleX(1)'; });
    done.style.opacity = 1;
  };
  function load() {
    anims.forEach(a => { try { a.cancel(); } catch { /* כבר בוטל */ } });
    anims = []; board.innerHTML = ''; done.style.opacity = '';
    for (const [note, t] of chalkRows(ex)) {
      const row = h('div', { class: 'chalk-row' });
      if (note) { const n = h('div', { class: 'chalk-note', html: ARROW }); n.append(h('span', {}, note)); row.append(n); }
      const ln = h('div', { class: 'chalk-ln' }), wr = h('span', { class: 'chalk-wr' }), tip = h('span', { class: 'chalk-tip' });
      kt(wr, t);
      wr.querySelectorAll('.xo').forEach(x => x.append(h('span', { class: 'strike' })));
      ln.append(wr, tip); row.append(ln); board.append(row);
    }
    state = 'idle'; lbl();
    if (reduce || !board.animate) { showAll(); state = 'end'; lbl(); return; }
    build();
  }
  function build() {
    const A = (el, k, o) => { const a = el.animate(k, { fill: 'both', ...o }); a.pause(); anims.push(a); return a; };
    let t = 300;
    for (const row of board.children) {
      const n = row.querySelector('.chalk-note');
      if (n) {
        A(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: t });
        A(n.querySelector('path'), [{ strokeDasharray: 60, strokeDashoffset: 60 }, { strokeDasharray: 60, strokeDashoffset: 0 }], { duration: 550, delay: t });
        t += 750;
      }
      const wr = row.querySelector('.chalk-wr'), tip = row.querySelector('.chalk-tip'), x0 = wr.offsetLeft || 0;
      const w = Math.max(wr.scrollWidth, wr.getBoundingClientRect().width) || 200, d = Math.min(2200, Math.max(800, w * 5));
      A(wr, [{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)' }], { duration: d, delay: t, easing: 'linear' });
      A(tip, [{ left: x0 + 'px', opacity: 1 }, { left: (x0 + w) + 'px', opacity: 1 }], { duration: d, delay: t, easing: 'linear', fill: 'none' });
      t += d + 250;
      for (const fx of wr.querySelectorAll('.hl,.xo,.tz,.ans')) {
        if (fx.classList.contains('hl')) { A(fx, [{ backgroundColor: 'rgba(255,230,128,0)' }, { backgroundColor: 'rgba(255,230,128,.28)' }], { duration: 450, delay: t }); t += 380; }
        else if (fx.classList.contains('xo')) { A(fx.querySelector(':scope>.strike'), [{ transform: 'rotate(-24deg) scaleX(0)' }, { transform: 'rotate(-24deg) scaleX(1)' }], { duration: 420, delay: t, easing: 'ease-out' }); t += 420; }
        else if (fx.classList.contains('tz')) { A(fx, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, delay: t }); t += 380; }
        else { A(fx, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 700, delay: t }); t += 600; }
      }
      t += 550;
    }
    const last = A(done, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: t });
    anims.forEach(a => { a.playbackRate = rate; });
    last.finished.then(() => { if (anims.includes(last)) { state = 'end'; lbl(); } }).catch(() => {});
  }
  function play() { if (state === 'end') { load(); if (state === 'end') return; } anims.forEach(a => a.play()); state = 'play'; lbl(); }
  playB.onclick = () => { if (state === 'play') { anims.forEach(a => a.pause()); state = 'pause'; lbl(); } else play(); };
  again.onclick = () => { load(); play(); };
  speeds.forEach(b => { b.onclick = () => {
    rate = +b.dataset.r; speeds.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    anims.forEach(a => (a.updatePlaybackRate ? a.updatePlaybackRate(rate) : (a.playbackRate = rate)));
  }; });
  const wrap = h('div', {},
    h('div', { class: 'chalk', 'aria-live': 'polite' }, board, done, h('div', { class: 'tray' })),
    h('div', { class: 'row chalk-ctl' }, playB, again, h('span', { class: 'row', role: 'group', 'aria-label': 'מהירות' }, speeds)));
  // הציור והמדידה אחרי שהלוח בתוך הדף, כדי שרוחב השורות יימדד נכון; ואז מתחילים לפתור
  requestAnimationFrame(() => { if (!window.katex) { board.textContent = 'הלוח לא נטען בדפדפן הזה.'; return; } load(); if (state === 'idle') play(); });
  return wrap;
}
