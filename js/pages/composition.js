/* יחידה 06 · הרכבת פונקציות: תיאוריה, מעבדת שתי מכונות עם קלט חופשי, וארבעת לוחות ההרכבה */
import { h, R, ltr } from '../ui.js';
import { boardPage } from './shared.js';
import { FN_COMPOSITION } from '../data/composition-boards.js';

const r = String.raw;
const box = (cls, text) => R(text, 'div', { class: cls });
const title = text => h('h2', {}, text);
const num = x => ltr(String(Math.round(x * 1000) / 1000));

// זוגות מתוך ארבעת התרגילים. outer(inner(x)). why: הסבר כשהקלט אסור
export const PAIRS = [
  { name: 'f∘g, תרגיל 1', inner: ['g(x)=2x−3', x => 2*x - 3, () => true, ''], outer: ['f(u)=2u²−3u+5', u => 2*u*u - 3*u + 5, () => true, ''] },
  { name: 'f∘g, תרגיל 2', inner: ['g(x)=x²+1', x => x*x + 1, () => true, ''], outer: ['f(u)=1/(u−2)', u => 1/(u - 2), u => u !== 2, 'f אינה מקבלת 2: המכנה מתאפס.'] },
  { name: 'g∘f, תרגיל 2', inner: ['f(x)=1/(x−2)', x => 1/(x - 2), x => x !== 2, 'f אינה מקבלת 2: המכנה מתאפס.'], outer: ['g(u)=u²+1', u => u*u + 1, () => true, ''] },
  { name: 'f∘g, תרגיל 3', inner: ['g(x)=x²−1', x => x*x - 1, () => true, ''], outer: ['f(u)=√(u−3)', u => Math.sqrt(u - 3), u => u >= 3, 'f דורשת קלט של 3 לפחות: אחרת השורש של מספר שלילי.'] },
  { name: 'g∘f, תרגיל 4', inner: ['f(x)=√(x−1)', x => Math.sqrt(x - 1), x => x >= 1, 'f דורשת x≥1: אחרת השורש של מספר שלילי.'], outer: ['g(u)=1/(u−3)', u => 1/(u - 3), u => u !== 3, 'g אינה מקבלת 3: המכנה מתאפס.'] },
];

// מחזיר את מצב שתי המכונות עבור קלט, לבדיקה וגם לתצוגה
export function runPair(pair, x) {
  const [, fi, okIn, whyIn] = pair.inner, [, fo, okOut, whyOut] = pair.outer;
  if (!okIn(x)) return { stop: 'inner', why: whyIn };
  const u = fi(x);
  if (!okOut(u)) return { stop: 'outer', u, why: whyOut };
  return { u, y: fo(u) };
}

export function compositionLab() {
  const pick = h('select', { class: 'inp', 'aria-label': 'בחרו הרכבה' }, PAIRS.map((p, i) => h('option', { value: i }, p.name)));
  const input = h('input', { class: 'inp', type: 'number', step: 'any', value: '2', 'aria-label': 'קלט x', style: { width: '7em' } });
  const out = h('div', { role: 'status', class: 'machines' });
  const stage = (label, formula, state, text) => h('div', { class: 'feedback ' + state }, h('b', {}, label + ' '), h('bdi', { dir: 'ltr' }, formula), h('p', {}, text));
  const draw = () => {
    const pair = PAIRS[+pick.value], x = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(x)) return out.replaceChildren(h('p', {}, 'הקלידו מספר.'));
    const res = runPair(pair, x), kids = [];
    kids.push(stage('מכונה פנימית', pair.inner[0], res.stop === 'inner' ? 'no' : 'ok',
      res.stop === 'inner' ? `הקלט ${num(x)} נעצר כבר כאן. ${res.why} זו הדרישה x ∈ D של הפנימית.` : `הקלט ${num(x)} חוקי. הפלט הוא ${num(res.u)}, והוא נשלח למכונה החיצונית.`));
    if (res.stop !== 'inner') kids.push(stage('מכונה חיצונית', pair.outer[0], res.stop === 'outer' ? 'no' : 'ok',
      res.stop === 'outer' ? `היא מקבלת את ${num(res.u)}, לא את ${num(x)}. ${res.why} זו הדרישה על הפלט הפנימי.` : `היא מקבלת את ${num(res.u)} ומחזירה ${num(res.y)}.`));
    kids.push(h('p', {}, res.stop ? `${num(x)} אינו בתחום ההרכבה.` : `${num(x)} בתחום ההרכבה, והפלט הסופי הוא ${num(res.y)}.`));
    out.replaceChildren(...kids);
  };
  pick.addEventListener('change', draw); input.addEventListener('input', draw); draw();
  return h('section', { class: 'card', 'data-fn-lab': 'compose' }, h('h2', {}, 'שתי מכונות מחוברות'),
    h('p', { class: 'note' }, 'נסו את 2 ב־f∘g של תרגיל 2, את 1 באותה הרכבה, ואת 3 ו־10 ב־g∘f של תרגיל 4.'),
    h('div', { class: 'row' }, pick, h('label', {}, 'x = ', input)), out);
}

export function compositionTheory() {
  return h('div', {},
    title('הרכבה היא שתי מכונות בשרשרת'),
    box('intu', r`ב־ \((g\circ f)(x)=g\big(f(x)\big)\) הקלט נכנס קודם ל־ \(f\). הפלט של \(f\) הוא הקלט של \(g\). קוראים מימין לשמאל: הפונקציה הקרובה ל־ \(x\) פועלת ראשונה.`),
    box('defn', r`\[D_{g\circ f}=\{x\in D_f:\ f(x)\in D_g\}.\] הדרישה הראשונה באה מהפנימית והיא על הקלט \(x\). הדרישה השנייה באה מהחיצונית והיא על הפלט \(f(x)\), לא על \(x\).`),
    box('trap', r`לא מחשבים אוטומטית \(D_f\cap D_g\). ב־ \(f(x)=\frac1{x-2}\) ועם \(g(x)=x^2+1\): הקלט 2 אסור ב־ \(f\), אבל ב־ \(f\circ g\) הוא קלט של \(g\): \(g(2)=5\) ו־ \(f(5)=\frac13\). דווקא \(x=1\) נפסל, כי \(g(1)=2\).`),
    title('ההרכבה במצב עבודה'),
    R(r`מציבים את <b>כל</b> הפלט של הפנימית, בתוך סוגריים, במקום <b>כל</b> הופעה של המשתנה בחיצונית: \(f(\square)=2\square^2-3\square+5\) ו־ \(\square=2x-3\). רק אחרי ההצבה פותחים סוגריים ומכנסים.`, 'p'),
    title('מלכודות'),
    h('ul', {},
      ...[r`<b>איבוד מגבלה בפישוט.</b> \(\frac{x-1}{x-1}\) מוגדר רק כש־ \(x\ne1\), גם אם אחרי הצמצום נשאר 1. התחום נקבע מהדרישות לפני הפישוט.`,
        r`<b>החלפת הסדר.</b> \(f\circ g\) ו־ \(g\circ f\) הן בדרך כלל פונקציות שונות, עם נוסחה ותחום שונים.`,
        r`<b>הצבה חלקית.</b> מציבים בכל הופעה של המשתנה, כולל במכנה ובתוך שורש.`,
        r`<b>איבוד סוגריים.</b> \((2x-3)^2\ne2x-3^2\), ו־ \(-3(2x-3)\) נפתח עם הסימן לשני האיברים.`,
        r`<b>קלט מול פלט פנימי.</b> הדרישה של החיצונית נבדקת על \(f(x)\), ואז מתורגמת לתנאי על \(x\).`,
        r`<b>שלוש פונקציות.</b> \((h\circ g\circ f)(x)=h\big(g(f(x))\big)\): שלוש דרישות, כל אחת על הפלט של הקודמת.`,
        r`<b>הרכבה ריקה.</b> ב־ \(f(x)=-x^2-1\) ו־ \(g(x)=\sqrt x\), הפלט של \(f\) תמיד שלילי, ולכן \(g\circ f\) אינה מוגדרת באף נקודה.`,
      ].map(t => R(t, 'li'))),
    title('תכונות'),
    R(r`ההרכבה קיבוצית: \(h\circ(g\circ f)=(h\circ g)\circ f\). היא אינה חילופית בדרך כלל. הרכבה של שתי פונקציות חד־חד־ערכיות היא חד־חד־ערכית, והרכבה של שתי פונקציות על (כשהיעד של הפנימית הוא התחום של החיצונית) היא על. בהמשך, כלל השרשרת בנגזרות גוזר הרכבה שכבה אחר שכבה.`, 'p'));
}

export function compositionPage(arg) {
  return h('div', {}, compositionTheory(), compositionLab(),
    title('לוחות הרכבה'),
    boardPage(FN_COMPOSITION, '#/u06/compose', arg, 'תרגיל 4 הוא נקודת ההמשך שלך: נסה את הצעד האחרון לבד לפני שאתה פותח אותו.'));
}
