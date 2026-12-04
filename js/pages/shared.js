/* רכיבי עמוד משותפים לכל היחידות: דף תרגילים עם לוח חי, ומאמן "איזה כלי?". */
import { h, R, M, rich, richTask, feedback } from '../ui.js';
import { liveBoard } from '../board.js';

const clampIdx = (arg, n) => Math.max(0, Math.min(n - 1, (parseInt(arg, 10) || 1) - 1));

export function boardPage(list, base, arg, intro) {
  const i = clampIdx(arg, list.length), ex = list[i];
  return h('div', {},
    h('div', { class: 'row' }, list.map((x, k) => h('a', { class: 'btn small', href: `${base}/${k + 1}`, style: k === i ? { borderColor: 'var(--acc)' } : null, title: x.title }, `${k + 1} · רמה ${x.level}`))),
    h('div', { class: 'sheet' },
      h('div', { class: 'note' }, `${ex.title} · רמה ${ex.level} מתוך 5`),
      h('span', { class: 'qnum' }, `תרגיל ${i + 1}.`), h('span', { class: 'task', html: richTask(ex.task) })),
    R(intro, 'p', { class: 'note' }),
    liveBoard(ex),
    h('div', { class: 'row' }, i < list.length - 1 ? h('a', { class: 'btn primary', href: `${base}/${i + 2}` }, 'לתרגיל הבא') : null));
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
