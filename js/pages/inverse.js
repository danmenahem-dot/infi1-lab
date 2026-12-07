/* יחידה 06 · פונקציה הפוכה: תיאוריה, מעבדת שיקוף עם מעקב אחרי נקודה, ולוחות (חדשים וקיימים) */
import { h, R, M, ltr } from '../ui.js';
import { boardPage } from './shared.js';
import { plot, svg, slider, selector, card, valueText } from './function-labs.js';
import { FN_INVERSE } from '../data/inverse-boards.js';
import { FN_EXTENSIONS } from '../data/fn-mappings-boards.js';

const r = String.raw;
const box = (cls, text) => R(text, 'div', { class: cls });
const title = text => h('h2', {}, text);

// f על התחום [a,b] (קצוות סופיים לציור), וההופכית שלה על התמונה
export const INVERSE_PAIRS = [
  { name: ltr('2x+1') + ' על כל הישר', tex: r`f(x)=2x+1,\quad f^{-1}(y)=\frac{y-1}2`, f: x => 2*x + 1, inv: y => (y - 1)/2, a: -2, b: 2.5, view: [-4, 6] },
  { name: ltr('x²') + ' על ' + ltr('[0,∞)'), tex: r`f(x)=x^2\ (x\ge0),\quad f^{-1}(y)=\sqrt y`, f: x => x*x, inv: Math.sqrt, a: 0, b: 2.4, view: [-1, 6] },
  { name: ltr('(x+1)²') + ' על ' + ltr('(−∞,−1]'), tex: r`f(x)=(x+1)^2\ (x\le-1),\quad f^{-1}(y)=-1-\sqrt y`, f: x => (x + 1)**2, inv: y => -1 - Math.sqrt(y), a: -3.4, b: -1, view: [-4, 6] },
  { name: ltr('√(x−2)+1') + ' על ' + ltr('[2,∞)'), tex: r`f(x)=\sqrt{x-2}+1,\quad f^{-1}(y)=(y-1)^2+2`, f: x => Math.sqrt(x - 2) + 1, inv: y => (y - 1)**2 + 2, a: 2, b: 6, view: [-1, 7] },
];

export function inverseTrackLab() {
  const pick = selector('בחרו פונקציה', INVERSE_PAIRS.map(p => p.name));
  const t = slider('מיקום על התחום', 0, 1, 0.6, 0.01);
  const formula = h('div', {}), graph = svg('פונקציה, הופכית ושיקוף ביחס ל־y=x'), trace = h('div', { role: 'status' });
  t.el.querySelector('output').hidden = true;
  const draw = () => {
    const p = INVERSE_PAIRS[+pick.value], x = p.a + (+t.input.value) * (p.b - p.a), y = p.f(x);
    const [lo, hi] = p.view;
    formula.replaceChildren(M(p.tex));
    const { layer, line, curve, point } = plot(graph, { left: lo, right: hi, bottom: lo, top: hi });
    const ya = p.f(p.a), yb = p.f(p.b);
    layer.append(line(lo, lo, hi, hi, { stroke: 'var(--dim)', 'stroke-dasharray': '6 5' }),
      curve(p.f, p.a, p.b),
      Object.assign(curve(p.inv, Math.min(ya, yb), Math.max(ya, yb)), { style: 'stroke: var(--op-bound)' }),
      line(x, y, y, x, { stroke: 'var(--acc)', 'stroke-dasharray': '3 4' }),
      point(x, y), point(y, x, true));
    trace.replaceChildren(
      h('p', {}, 'על f: הקלט ', valueText(x), ' נותן ', valueText(y), '. הנקודה ', ltr(`(${fmt(x)}, ${fmt(y)})`), '.'),
      h('p', {}, 'על ההופכית: הקלט ', valueText(y), ' מחזיר ', valueText(p.inv(y)), '. הנקודה ', ltr(`(${fmt(y)}, ${fmt(x)})`), ', כלומר הקואורדינטות התחלפו.'),
      h('p', { class: 'note' }, 'כחול: f. ורוד: ההופכית. הקו המקווקו בין שתי הנקודות ניצב לאלכסון y=x, והאלכסון חוצה אותו באמצע: זה השיקוף.'));
  };
  pick.addEventListener('change', draw); t.input.addEventListener('input', draw); draw();
  return card('inverse-track', 'מעקב אחרי נקודה ואחרי השתקפותה', pick, formula, t.el, graph, trace);
}
const fmt = x => String(Math.round(x * 100) / 100).replace('-', '−');

export function inverseTheory() {
  return h('div', {},
    title('ההופכית מחזירה מהפלט את הקלט'),
    box('intu', r`אם \(f(x)=2x+1\) ו־ \(f(1)=3\), ההופכית עונה על השאלה ההפוכה: איזה קלט נתן 3? \(f^{-1}(3)=1\). כל פעולה של \(f\) מבוטלת, בסדר הפוך: קודם מחסירים 1, אחר כך מחלקים ב־2.`),
    box('defn', r`לפונקציה \(f:X\to Y\) קיימת הופכית \(f^{-1}:Y\to X\) בדיוק כאשר \(f\) חד־חד־ערכית ועל. \[f^{-1}(y)=x\iff f(x)=y.\] על מבטיחה שלכל \(y\) יש מקור, וחד־חד־ערכיות מבטיחה שהוא יחיד.`),
    title('תחום ותמונה מתחלפים'),
    R(r`\(D_{f^{-1}}=\operatorname{Im}f\) ו־ \(\operatorname{Im}f^{-1}=D_f\). לכן אחרי מציאת הנוסחה עדיין צריך לקבוע את התחום שלה: הנוסחה של ההופכית לפעמים מוגדרת על יותר מספרים מהתמונה, אבל שם היא אינה מחזירה קלט.`, 'p'),
    title('ההרכבה עם ההופכית היא הזהות'),
    R(r`פונקציית הזהות \(\mathrm{id}_A(t)=t\) מחזירה כל קלט כמו שהוא. \[f^{-1}\circ f=\mathrm{id}_X,\qquad f\circ f^{-1}=\mathrm{id}_Y.\] כך גם מאמתים: אם \(g\circ f=\mathrm{id}_X\) וגם \(f\circ g=\mathrm{id}_Y\), אז \(g=f^{-1}\). צריך את שתי ההרכבות.`, 'p'),
    box('trap', r`\(f^{-1}\ne\frac1f\). עבור \(f(x)=2x+1\): \(f^{-1}(3)=1\) אבל \(\frac1{f(3)}=\frac17\). המעריך \(-1\) כאן הוא שם, לא חזקה.`),
    title('השתקפות ביחס ל־ y=x'),
    R(r`הנקודה \((a,b)\) על הגרף של \(f\) פירושה \(f(a)=b\), כלומר \(f^{-1}(b)=a\), ולכן \((b,a)\) על הגרף של ההופכית. החלפת הקואורדינטות היא שיקוף ביחס לאלכסון.`, 'p'),
    title('מציאת ההופכית בבידוד'),
    h('ol', {}, ...[r`בודקים חד־חד־ערכיות ועל, או מגבילים תחום כדי שיתקיימו.`, r`מוצאים את התמונה, היא תחום ההופכית.`,
      r`כותבים \(y=f(x)\) ומבודדים את \(x\). בכל הוצאת שורש בודקים איזה ענף נשאר לפי התחום המקורי.`, r`מאמתים בהרכבה ומציינים את התחום.`].map(t => R(t, 'li'))),
    box('trap', r`הגבלת תחום: \(x^2\) על כל הישר אינה הפיכה, כי \(f(2)=f(-2)\). על \([0,\infty)\) ההופכית היא \(\sqrt y\), ועל \((-\infty,0]\) היא \(-\sqrt y\). אותה נוסחה, תחום אחר, הופכית אחרת.`));
}

const pick = ids => ids.map(id => FN_EXTENSIONS.find(b => b.id === id)).filter(Boolean);
export const INVERSE_LIST = [FN_INVERSE[0], ...pick(['u06-ext-2']), FN_INVERSE[1], ...pick(['u06-ext-3', 'u06-ext-7']), FN_INVERSE[2], ...pick(['u06-ext-8']), FN_INVERSE[3], ...pick(['u06-ext-9'])];

export function inversePage(arg) {
  return h('div', {}, inverseTheory(), inverseTrackLab(), title('לוחות הופכית'),
    boardPage(INVERSE_LIST, '#/u06/inverse', arg, 'בכל לוח: קודם התמונה, אחר כך בידוד, ובסוף התחום של ההופכית ואימות.'));
}
