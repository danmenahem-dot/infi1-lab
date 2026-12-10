/* רכיבי עמוד משותפים לכל היחידות: דף תרגילים עם לוח חי, ומאמן "איזה כלי?". */
import { h, R, M, rich, richTask, feedback } from '../ui.js';
import { liveBoard } from '../board.js';
import { chalkBoard } from '../chalk.js';
import { CHALK_EXTRA } from '../data/chalk-extra.js';

const clampIdx = (arg, n) => Math.max(0, Math.min(n - 1, (parseInt(arg, 10) || 1) - 1));

// שני מצבים לאותו סט: הלוח המלמד (#/…/board/5) ופתרון חי על לוח גיר (#/…/board/c5), בלי הסבר.
export function boardPage(bank, base, arg, intro) {
  const chalk = /^c/.test(arg || '');
  const list = chalk ? [...bank, ...(CHALK_EXTRA[base] || [])] : bank;
  const i = clampIdx(chalk ? arg.slice(1) : arg, list.length), ex = list[i], pre = chalk ? 'c' : '';
  // סט התרגילים מוצג לפי רמות קושי עולות; מספר התרגיל והקישור נשארים לפי סדר הבנק
  const order = list.map((_, k) => k).sort((a, b) => (list[a].level ?? 0) - (list[b].level ?? 0) || a - b);
  const levels = [...new Set(order.map(k => list[k].level))];
  const next = order[order.indexOf(i) + 1];
  const btn = k => h('a', { class: 'btn small', href: `${base}/${pre}${k + 1}`, 'aria-current': k === i ? 'page' : null, style: k === i ? { borderColor: 'var(--acc)' } : null, title: list[k].title }, String(k + 1));
  const mode = (on, href, label) => h('a', { class: on ? 'btn small primary' : 'btn small', href, 'aria-current': on ? 'page' : null }, label);
  return h('div', {},
    h('div', { class: 'row', role: 'group', 'aria-label': 'מצב' },
      mode(!chalk, `${base}/${i < bank.length ? i + 1 : 1}`, 'לוח מלמד'), mode(chalk, `${base}/c${i + 1}`, 'פתרון חי')),
    h('div', { class: 'levels' }, levels.map(lv => h('div', { class: 'row' },
      h('span', { class: 'note' }, lv == null ? 'תרגילים' : `רמה ${lv}:`), order.filter(k => list[k].level === lv).map(btn)))),
    h('div', { class: 'sheet' },
      h('div', { class: 'note' }, `${ex.title} · רמה ${ex.level} מתוך 5`),
      h('span', { class: 'qnum' }, `תרגיל ${i + 1}.`), h('span', { class: 'task', html: richTask(ex.task) })),
    chalk ? null : R(intro, 'p', { class: 'note' }),
    chalk ? chalkBoard(ex) : liveBoard(ex),
    h('div', { class: 'row' }, next != null ? h('a', { class: 'btn primary', href: `${base}/${pre}${next + 1}` }, 'לתרגיל הבא') : null));
}

export function whichPage(items, base, arg) {
  const i = clampIdx(arg, items.length), it = items[i];
  const out = h('div', {}), done = new Set();
  const explain = h('div', { class: 'feedback info', hidden: true, html: rich(it.explain) });
  it.qs.forEach((q, qi) => {
    const fb = feedback();
    out.append(h('h3', {}, `${qi + 1}. ${q.q}`), q.opts.map(o => {
      const btn = h('button', {
        type: 'button', class: 'btn choice', html: rich(o.t), onclick() {
          btn.classList.add(o.ok ? 'right' : 'wrong');
          if (o.ok) { fb.ok(o.fb || 'נכון.'); done.add(qi); if (done.size === it.qs.length) explain.hidden = false; } else fb.no(o.fb);
        },
      });
      return btn;
    }), fb.el);
  });
  return h('div', {},
    R('כאן לא פותרים עד הסוף. בוחרים את צורת הבעיה, את הכלי ואת הצעד הראשון, ומקבלים הסבר לכל בחירה. כשיש כמה דרכים תקינות, כולן מתקבלות.', 'p', { class: 'note' }),
    h('div', { class: 'row' }, items.map((x, k) => h('a', { class: 'btn small', href: `${base}/${k + 1}`, 'aria-current': k === i ? 'page' : null, style: k === i ? { borderColor: 'var(--acc)' } : null }, String(k + 1)))),
    h('div', { class: 'sheet' }, h('span', { class: 'qnum' }, `תרגיל ${i + 1}.`), R(it.lead || 'זהו את הכלי לחישוב', 'span', { class: 'task' }), M(it.tex)),
    out, explain,
    h('div', { class: 'row' }, i < items.length - 1 ? h('a', { class: 'btn primary', href: `${base}/${i + 2}` }, 'לתרגיל הבא') : null));
}
