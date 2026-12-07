/* יחידה 09 · רציפות ואי־רציפות: סיכום, תיאוריה, לוח חי ומעבדות (תיקון בפרמטר, חצייה) */
import { h, R, M, ltr, tabsNav } from '../ui.js';
import { card, plot, slider, svg, valueText, button } from './function-labs.js';
import { boardPage } from './shared.js';
import { CONTINUITY } from '../data/continuity-boards.js';

const r = String.raw;
const BASE = '#/u09';
const TITLE = 'רציפות ואי־רציפות';
const box = (className, body) => R(body, 'div', { class: className });
const topic = (title, ...body) => h('section', { class: 'card' }, h('h2', {}, title), body);

function theory() {
  return h('div', {},
    topic('שלושה תנאים בנקודה',
      box('defn', r`\(f\) רציפה בנקודה פנימית \(a\) אם \[\lim_{x\to a}f(x)=f(a).\] השוויון מכיל שלוש דרישות: \(f(a)\) מוגדר, הגבול קיים (וסופי), והם שווים. בקצה של תחום, כמו 0 עבור \(\sqrt x\), דורשים רק את הגבול החד־צדדי שבתוך התחום.`),
      box('intu', r`הגבול מתעלם מהנקודה, והרציפות מחברת אותו בחזרה אליה. ל־ \(\frac{x^2-4}{x-2}\) יש גבול 4 ב־2, ובכל זאת היא לא רציפה שם, כי אין לה ערך ב־2.`)),
    topic('סוגי אי־רציפות',
      h('ul', {}, ...[
        r`סליקה: הגבול קיים וסופי, אבל הערך חסר או שונה ממנו. שינוי ערך אחד מתקן.`,
        r`קפיצה: שני הגבולות החד־צדדיים קיימים וסופיים, ושונים זה מזה. שום ערך לא מתקן.`,
        r`מסוג שני: לפחות גבול חד־צדדי אחד אינסופי או לא קיים, למשל \(\frac1{(x-1)^2}\) ב־1, או תנודות של \(\sin\frac1x\) באפס.`].map(t => R(t, 'li'))),
      box('trap', r`״שני הגבולות שווים לאינסוף״ אינו סליק: אינסוף אינו ערך שאפשר לתת לפונקציה.`)),
    topic('פעולות שומרות רציפות',
      R(r`סכום, הפרש ומכפלה של רציפות רציפים. מנה רציפה איפה שהמכנה אינו אפס. הרכבה של רציפות רציפה: אם \(g\) רציפה ב־ \(a\) ו־ \(f\) רציפה ב־ \(g(a)\), אז \(f\circ g\) רציפה ב־ \(a\). לכן פולינומים, פונקציות רציונליות, שורשים, מעריכיות, לוגריתמים וטריגונומטריות רציפות בכל תחום ההגדרה שלהן.`, 'p')),
    topic('משפטי הקטע הסגור',
      box('defn', r`בולצאנו: אם \(f\) רציפה ב־ \([a,b]\) ו־ \(f(a)f(b)<0\), קיים \(c\in(a,b)\) עם \(f(c)=0\). ערך הביניים: \(f\) מקבלת כל ערך שבין \(f(a)\) ל־ \(f(b)\). ויירשטראס: רציפה בקטע סגור וחסום מקבלת מקסימום ומינימום.`),
      box('trap', r`בולצאנו נותן קיום, לא יחידות ולא מיקום מדויק. ויירשטראס דורש קטע סגור וחסום: \(f(x)=x\) ב־ \((0,1)\) רציפה, ואין לה מקסימום ולא מינימום.`),
      R(r`חצייה הופכת את בולצאנו לשיטה למציאת שורש בקירוב: בכל צעד בודקים את האמצע, ושומרים את החצי שבו הסימן מתחלף. אחרי n צעדים אורך הקטע הוא \(\frac{b-a}{2^n}\).`, 'p')));
}

function parameterLab() {
  const a = slider('הפרמטר a', -2, 6, 1, 0.25);
  const graph = svg('ענף שמאלי עם פרמטר וענף ימני קבוע'), status = h('p', { role: 'status' });
  function draw() {
    const k = +a.input.value, left = x => k*x + 1, right = x => x*x + 3;
    const { layer, curve, point } = plot(graph, { left: -1, right: 3, bottom: -2, top: 10 });
    layer.append(curve(left, -1, 1), curve(right, 1, 3), point(1, left(1), true), point(1, right(1)));
    const gap = right(1) - left(1);
    status.textContent = Math.abs(gap) < 1e-9 ? 'הענפים נפגשים: הגבול משמאל שווה לערך, והפונקציה רציפה ב־1.'
      : `הגבול משמאל ${valueText(left(1))} והערך ${valueText(right(1))}. הפער ${valueText(gap)}, זו קפיצה.`;
  }
  a.input.addEventListener('input', draw); draw();
  return card('parameter-fix', 'פרמטר שמחבר שני ענפים',
    M(r`f(x)=\begin{cases}ax+1&x<1\\x^2+3&x\ge1\end{cases}`), a.el, graph, status);
}

export function bisect(f, lo, hi, n) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    const m = (lo + hi)/2, fm = f(m);
    rows.push({ lo, hi, m, fm });
    if (fm === 0) return rows;
    f(lo)*fm < 0 ? hi = m : lo = m;
  }
  rows.push({ lo, hi, m: (lo + hi)/2, fm: f((lo + hi)/2) });
  return rows;
}

function bisectionLab() {
  const f = x => x**3 + x - 1;
  let n = 0;
  const graph = svg('חצייה של הקטע למציאת שורש'), status = h('div', { role: 'status' });
  function draw() {
    const rows = bisect(f, 0, 1, n), cur = rows.at(-1);
    const { layer, curve, line, point } = plot(graph, { left: -0.1, right: 1.1, bottom: -1.2, top: 1.2 });
    layer.append(curve(f), line(cur.lo, -1.2, cur.lo, 1.2, { stroke: 'var(--op-bound)', 'stroke-dasharray': '5 4' }),
      line(cur.hi, -1.2, cur.hi, 1.2, { stroke: 'var(--op-bound)', 'stroke-dasharray': '5 4' }), point(cur.m, f(cur.m)));
    const fmt = v => ltr(String(Math.round(v*1e4)/1e4).replace('-', '−'));
    status.replaceChildren(h('p', {}, `צעד ${n}: הקטע מ־`, fmt(cur.lo), ' עד ', fmt(cur.hi), '. האמצע ', fmt(cur.m), ', והערך בו ', fmt(cur.fm), '.'),
      h('p', { class: 'note' }, `אורך הקטע ${fmt(cur.hi - cur.lo)}. השורש תמיד נשאר בתוכו, כי בקצוות הסימנים מנוגדים.`));
  }
  draw();
  return card('bisection', 'חצייה: מבולצאנו לקירוב', M(r`f(x)=x^3+x-1,\qquad[0,1]`),
    h('div', { class: 'row' }, button('צעד חצייה', () => { n = Math.min(n + 1, 20); draw(); }), button('מההתחלה', () => { n = 0; draw(); })), graph, status);
}

const tabs = [['summary', 'סיכום'], ['theory', 'תיאוריה'], ['board', 'לוח חי'], ['labs', 'מעבדות']];

export function page(app, tab, arg) {
  const section = tab === 'theory' ? theory() : tab === 'labs' ? h('div', {}, parameterLab(), bisectionLab()) :
    tab === 'board' ? boardPage(CONTINUITY, `${BASE}/board`, arg, 'בכל נקודה חשודה: ערך, גבול משמאל, גבול מימין. אחר כך משווים.') :
    h('div', {},
      topic('איך בודקים רציפות',
        h('ol', {}, ...[
          'מאתרים נקודות חשודות: אפס של מכנה, נקודת חיבור של ענפים, קצה תחום.',
          'בכל נקודה כזו מחשבים את הערך ואת שני הגבולות החד־צדדיים.',
          'שלושה מספרים שווים: רציפה. גבול סופי ששונה מהערך או ערך חסר: סליקה. גבולות סופיים ושונים: קפיצה. אחרת: מסוג שני.',
          'בקטע סגור: בולצאנו לקיום שורש, ויירשטראס לקיום קיצון. ליחידות ולמיקום צריך כלי נוסף.'].map(t => h('li', {}, t)))),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `${BASE}/theory` }, 'לתיאוריה'), h('a', { class: 'btn', href: `${BASE}/board/1` }, 'ללוח החי'), h('a', { class: 'btn', href: `${BASE}/labs` }, 'למעבדות')));
  app.append(h('h1', {}, TITLE), tabsNav(BASE, tabs, tab || 'summary'), section);
  return 'יחידה 09 · ' + (tabs.find(([key]) => key === tab)?.[1] || 'סיכום');
}
