/* יחידה 10 · הנגזרת וכללי הגזירה: סיכום, תיאוריה, לוח חי ומעבדות (ממיתר למשיק, שרשרת של קצבים) */
import { h, R, M, ltr, tabsNav } from '../ui.js';
import { card, plot, selector, slider, svg } from './function-labs.js';
import { boardPage } from './shared.js';
import { DERIVATIVES } from '../data/derivative-boards.js';

const r = String.raw;
const BASE = '#/u10';
const TITLE = 'הנגזרת וכללי הגזירה';
const box = (className, body) => R(body, 'div', { class: className });
const topic = (title, ...body) => h('section', { class: 'card' }, h('h2', {}, title), body);
const num = (v, d = 4) => ltr(String(Math.round(v * 10**d) / 10**d).replace('-', '−'));

function theory() {
  return h('div', {},
    topic('מקצב שינוי ממוצע לרגעי',
      box('intu', r`בין \(x=3\) ל־ \(x=3+h\) הפונקציה \(x^2\) עולה ב־ \(6h+h^2\). הקצב הממוצע, כלומר שיפוע המיתר, הוא \(6+h\). כש־h מתכווץ, המיתר מסתובב סביב הנקודה ומתקרב למשיק, והשיפוע מתקרב ל־6.`),
      box('defn', r`\[f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}\] אם הגבול קיים וסופי, f גזירה ב־ \(a\). נגזרת מימין ומשמאל הן הגבולות החד־צדדיים של אותה מנה.`),
      box('trap', r`גזירות גוררת רציפות, כי \(f(a+h)-f(a)=\frac{f(a+h)-f(a)}{h}\cdot h\to f'(a)\cdot0=0\). ההפך לא נכון: \(|x|\) רציפה באפס ואינה גזירה שם.`)),
    topic('כללי גזירה ומאיפה הם באים',
      R(r`כל הכללים נובעים מההגדרה. בכלל המכפלה מוסיפים ומחסירים \(f(a+h)g(a)\) במונה, ואז כל חלק הופך לנגזרת של גורם אחד כשהשני קבוע.`, 'p'),
      M(r`(uv)'=u'v+uv',\qquad\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}\quad(v\ne0)`),
      box('trap', r`הנגזרת של מכפלה אינה מכפלת הנגזרות, והנגזרת של מנה אינה מנת הנגזרות. בכלל המנה הסדר במונה קובע את הסימן.`)),
    topic('כלל השרשרת: קצבים שמוכפלים',
      box('intu', r`אם \(u=3x\) ו־ \(y=\sin u\), אז שינוי קטן ב־x משנה את u פי 3, ושינוי ב־u משנה את y פי \(\cos u\). ביחד y משתנה פי \(3\cos u\). זו הרכבה של שתי מכונות.`),
      h('p', {}, 'ב', h('a', { href: '#/u06/compose' }, 'מעבדת ההרכבה של יחידה 06'), ' עקבנו אחרי הערכים שעוברים בין המכונות. כאן עוקבים אחרי קצבי השינוי שלהם.'),
      M(r`(f\circ g)'(x)=f'\big(g(x)\big)\cdot g'(x)`),
      box('trap', r`הנגזרת של השכבה החיצונית מחושבת בערך של השכבה הפנימית, ואחר כך מכפילים בנגזרת הפנימית. שכחת הגורם הפנימי היא הטעות הנפוצה ביותר.`)),
    topic('הופכית, סתומה ולוגריתמית',
      R(r`אם f גזירה והפיכה ו־ \(f'(x_0)\ne0\), אז \((f^{-1})'(y_0)=\frac1{f'(x_0)}\) עבור \(y_0=f(x_0)\). בגזירה סתומה גוזרים את שני אגפי המשוואה, ו־y נגזר בכלל השרשרת. בגזירה לוגריתמית לוקחים ln לפני הגזירה, כדי להפוך חזקה עם משתנה במעריך לכפל.`, 'p')),
    topic('משיק, נורמל וקירוב',
      M(r`y=f(a)+f'(a)(x-a),\qquad f(a+\Delta x)\approx f(a)+f'(a)\,\Delta x`),
      R(r`הנורמל ניצב למשיק, ולכן שיפועו \(-\frac1{f'(a)}\) כש־ \(f'(a)\ne0\). הדיפרנציאל \(dy=f'(a)\,dx\) הוא השינוי לאורך המשיק, לא השינוי האמיתי \(\Delta y\).`, 'p')));
}

const SECANT = [
  { name: ltr('x²') + ' ב־3', f: x => x*x, df: x => 2*x, a: 3, view: [0, 5, -2, 22] },
  { name: ltr('√x') + ' ב־4', f: Math.sqrt, df: x => 1/(2*Math.sqrt(x)), a: 4, view: [0, 8, 0, 3.5] },
  { name: ltr('sin x') + ' ב־0', f: Math.sin, df: Math.cos, a: 0, view: [-2, 3, -1.5, 1.5] },
];

function secantLab() {
  const pick = selector('בחרו פונקציה', SECANT.map(p => p.name));
  const hs = slider('h', -1.5, 1.5, 1, 0.01);
  const graph = svg('מיתר שמתקרב למשיק'), status = h('div', { role: 'status' });
  function draw() {
    const p = SECANT[+pick.value], h0 = +hs.input.value || 1e-6, a = p.a;
    const [left, right, bottom, top] = p.view;
    const slope = (p.f(a + h0) - p.f(a))/h0, m = p.df(a);
    const { layer, curve, line, point } = plot(graph, { left, right, bottom, top });
    layer.append(curve(p.f, Math.max(left, p.f === Math.sqrt ? 0 : left), right),
      line(left, p.f(a) + m*(left - a), right, p.f(a) + m*(right - a), { stroke: 'var(--dim)', 'stroke-dasharray': '6 5' }),
      line(left, p.f(a) + slope*(left - a), right, p.f(a) + slope*(right - a), { stroke: 'var(--op-bound)', 'stroke-width': 2.5 }),
      point(a, p.f(a)), point(a + h0, p.f(a + h0), true));
    status.replaceChildren(h('p', {}, 'שיפוע המיתר: ', num(slope), '. שיפוע המשיק: ', num(m), '. ההפרש: ', num(slope - m), '.'),
      h('p', { class: 'note' }, 'הזיזו את h לאפס משני הצדדים. המיתר (רציף) מסתובב אל המשיק (מקווקו).'));
  }
  pick.addEventListener('change', draw); hs.input.addEventListener('input', draw); draw();
  return card('secant', 'ממיתר למשיק', h('label', {}, 'פונקציה ', pick), hs.el, graph, status);
}

// שרשרת: x → u=3x → y=sin u. שינוי קטן dx עובר דרך שתי מכונות
export function chainRates(x, dx) {
  const u = 3*x, du = 3*(x + dx) - u, y = Math.sin(u), dy = Math.sin(3*(x + dx)) - y;
  return { u, du, y, dy, predicted: Math.cos(u)*3*dx };
}

function chainLab() {
  const xs = slider('x', -1, 1, 0.3, 0.05), dxs = slider('שינוי קטן dx', 0.001, 0.2, 0.05, 0.001);
  const status = h('div', { role: 'status' });
  function draw() {
    const x = +xs.input.value, dx = +dxs.input.value, c = chainRates(x, dx);
    status.replaceChildren(
      M(r`x\ \xrightarrow{\ \times3\ }\ u=3x\ \xrightarrow{\ \sin\ }\ y=\sin u`),
      h('p', {}, 'הקלט זז ב־', num(dx), '. u זז ב־', num(c.du), ', כלומר פי 3.'),
      h('p', {}, 'y זז בפועל ב־', num(c.dy), '. כלל השרשרת חוזה ', num(c.predicted), ' (פי ', num(Math.cos(c.u)), ' כפול 3).'),
      h('p', { class: 'note' }, 'ככל ש־dx קטן יותר, החיזוי מתקרב לשינוי האמיתי.'));
  }
  for (const s of [xs, dxs]) s.input.addEventListener('input', draw);
  draw();
  return card('chain-rates', 'כלל השרשרת: קצבים שמוכפלים', xs.el, dxs.el, status);
}

const tabs = [['summary', 'סיכום'], ['theory', 'תיאוריה'], ['board', 'לוח חי'], ['labs', 'מעבדות']];

export function page(app, tab, arg) {
  const section = tab === 'theory' ? theory() : tab === 'labs' ? h('div', {}, secantLab(), chainLab()) :
    tab === 'board' ? boardPage(DERIVATIVES, `${BASE}/board`, arg, 'לפני כל גזירה זהו את המבנה: סכום, מכפלה, מנה או הרכבה. המבנה בוחר את הכלל.') :
    h('div', {},
      topic('איך ניגשים לגזירה',
        h('ol', {}, ...[
          'בנקודה חשודה (פינה, חיבור ענפים) גוזרים לפי ההגדרה, ומשווים נגזרת מימין ומשמאל.',
          'בביטוי מזהים את הפעולה האחרונה שמבוצעת: היא קובעת את הכלל הראשון.',
          'בהרכבה גוזרים מבחוץ פנימה, וכל שכבה נגזרת בערך של מה שמתחתיה.',
          'כשהמשתנה במעריך, לוקחים ln. כשיש משוואה בלי y מפורש, גוזרים את שני האגפים.'].map(t => h('li', {}, t)))),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `${BASE}/theory` }, 'לתיאוריה'), h('a', { class: 'btn', href: `${BASE}/board/1` }, 'ללוח החי'), h('a', { class: 'btn', href: `${BASE}/labs` }, 'למעבדות')));
  app.append(h('h1', {}, TITLE), tabsNav(BASE, tabs, tab || 'summary'), section);
  return 'יחידה 10 · ' + (tabs.find(([key]) => key === tab)?.[1] || 'סיכום');
}
