/* יחידה 08 · גבולות של פונקציות: סיכום, תיאוריה, לוח חי ומעבדות (רצועות ε–δ, התקרבות חד־צדדית) */
import { h, R, M, ltr, tabsNav } from '../ui.js';
import { card, plot, selector, slider, svg, valueText } from './function-labs.js';
import { boardPage } from './shared.js';
import { FUNCTION_LIMITS } from '../data/function-limit-boards.js';

const r = String.raw;
const BASE = '#/u08';
const TITLE = 'גבולות של פונקציות';
const box = (className, body) => R(body, 'div', { class: className });
const topic = (title, ...body) => h('section', { class: 'card' }, h('h2', {}, title), body);

function theory() {
  return h('div', {},
    topic('מסדרות לפונקציות',
      box('intu', r`בסדרה n קופץ בין טבעיים ורק לכיוון אחד, לאינסוף. בפונקציה x יכול להתקרב לנקודה \(a\) דרך כל הממשיים, משני הצדדים. לכן השאלה היא מה קורה לפלט כשהקלט קרוב ל־ \(a\), ולא מה קורה ב־ \(a\) עצמו.`),
      R(r`למשל \(f(x)=\frac{x^2-9}{x-3}\) אינה מוגדרת ב־3, ובכל זאת \(f(2.99)=5.99\) ו־ \(f(3.01)=6.01\). הפלטים מתקרבים ל־6. הגבול מתעלם מהנקודה עצמה, ולכן משתמשים בסביבה מנוקבת: \(0<|x-a|<\delta\).`, 'p')),
    topic('הגדרת אפסילון־דלתא',
      box('defn', r`\(\lim_{x\to a}f(x)=L\) אם \(f\) מוגדרת בסביבה מנוקבת של \(a\), ו־ \[\forall\varepsilon>0\ \exists\delta>0:\ 0<|x-a|<\delta\ \Longrightarrow\ |f(x)-L|<\varepsilon.\]`),
      R(r`קוראים את זה כמשחק: מישהו בוחר רוחב ε סביב \(L\). אתם עונים ב־δ סביב \(a\), כך שכל קלט בסביבה המנוקבת שולח את הפלט לתוך הרצועה. δ נבחר לפני x, ולכן מותר לו להיות תלוי רק ב־ε. במעבדה שבטאב ״מעבדות״ אפשר לראות את שתי הרצועות.`, 'p'),
      box('trap', r`הערך \(f(a)\) לא משפיע על הגבול. גם כשהוא מוגדר, הוא יכול להיות שונה מהגבול. כשהערך שווה לגבול, זו רציפות, והיא הנושא של היחידה הבאה.`)),
    topic('גבולות חד־צדדיים ובאינסוף',
      R(r`גבול מימין \(\lim_{x\to a^+}\) מסתכל רק על \(a<x<a+\delta\), וגבול משמאל רק על \(a-\delta<x<a\). הגבול בנקודה קיים בדיוק כששניהם קיימים ושווים. גבול באינסוף מחליף את δ ברף: \(\forall\varepsilon>0\ \exists M:\ x>M\Rightarrow|f(x)-L|<\varepsilon\).`, 'p'),
      box('trap', r`במינוס אינסוף x שלילי, ולכן \(\sqrt{x^2}=|x|=-x\). הוצאת x מהשורש בלי ערך מוחלט הופכת את סימן התשובה.`)),
    topic('אריתמטיקה של גבולות וסנדוויץ׳',
      R(r`אם \(f\to L\) ו־ \(g\to K\), אז הסכום שואף ל־ \(L+K\), ההפרש ל־ \(L-K\) והמכפלה ל־ \(LK\). המנה שואפת ל־ \(\frac LK\) כש־ \(K\ne0\). התנאי הוא ששני הגבולות קיימים וסופיים. אם \(g\le f\le h\) ליד \(a\), ו־ \(g,h\to L\), אז גם \(f\to L\).`, 'p'),
      box('trap', r`\(x^2\cos\frac1x\) אינו מכפלה של שני גבולות, כי ל־ \(\cos\frac1x\) אין גבול באפס. משתמשים בסנדוויץ׳: אפס כפול חסום שואף לאפס.`)),
    topic('צורות אי־ודאות ודרכים לפתוח אותן',
      R(r`צורות אי־ודאות הן תיאור של מצב שדורש עוד עבודה, ולא תשובה. הכלים: פירוק וצמצום גורם שמתאפס, כפל בצמוד, הוצאת גורם דומיננטי, מכנה משותף, והגבול היסודי \(\lim_{u\to0}\frac{\sin u}{u}=1\) (ברדיאנים).`, 'p'),
      M(r`\frac00\qquad\frac\infty\infty\qquad\infty-\infty\qquad0\cdot\infty\qquad1^\infty\qquad0^0\qquad\infty^0`),
      M(r`\lim_{x\to3}\frac{x^2-9}{x-3}=\lim_{x\to3}(x+3)=6`),
      box('trap', r`לופיטל עדיין לא זמין כאן. הוא דורש נגזרות ותנאים שנלמדים ביחידה 11.`)));
}

// f, L, a ונקודה שאינה בתחום (לציור עיגול ריק)
const EPS_FUNCS = [
  { name: ltr('3x+1') + ' ליד 2', tex: r`\lim_{x\to2}(3x+1)=7`, f: x => 3*x + 1, a: 2, L: 7, view: [0, 4, 3, 11], best: e => e/3 },
  { name: ltr('x²') + ' ליד 2', tex: r`\lim_{x\to2}x^2=4`, f: x => x*x, a: 2, L: 4, view: [0, 4, 0, 9], best: e => Math.sqrt(4 + e) - 2 },
  { name: ltr('(x²−9)/(x−3)') + ' ליד 3', tex: r`\lim_{x\to3}\frac{x^2-9}{x-3}=6`, f: x => x === 3 ? NaN : (x*x - 9)/(x - 3), a: 3, L: 6, view: [1, 5, 3, 9], best: e => e, hole: true },
];

// בודק בדגימה צפופה אם כל קלט בסביבה המנוקבת שולח את הפלט לרצועה
export function deltaWorks(p, eps, delta) {
  for (let i = 1; i <= 400; i++) {
    const t = delta * i / 401;
    for (const x of [p.a - t, p.a + t]) if (!(Math.abs(p.f(x) - p.L) < eps)) return { ok: false, x };
  }
  return { ok: true };
}

function epsDeltaLab() {
  const pick = selector('בחרו גבול', EPS_FUNCS.map(p => p.name));
  const eps = slider('רוחב ε', 0.1, 2, 1, 0.05), delta = slider('רוחב δ', 0.02, 1.5, 0.6, 0.01);
  const formula = h('div', {}), graph = svg('רצועת אפסילון סביב הגבול ורצועת דלתא סביב הנקודה'), status = h('p', { role: 'status' });
  function draw() {
    const p = EPS_FUNCS[+pick.value], e = +eps.input.value, d = +delta.input.value;
    const [left, right, bottom, top] = p.view;
    formula.replaceChildren(M(p.tex));
    const { layer, line, curve, point } = plot(graph, { left, right, bottom, top });
    const band = { stroke: 'var(--op-bound)', 'stroke-dasharray': '6 4', 'stroke-width': 2 };
    const inside = curve(p.f, p.a - d, p.a + d);
    const strip = { stroke: 'var(--op-cond, var(--dim))', 'stroke-dasharray': '3 4', 'stroke-width': 2 };
    layer.append(line(left, p.L + e, right, p.L + e, band), line(left, p.L - e, right, p.L - e, band),
      line(p.a - d, bottom, p.a - d, top, strip), line(p.a + d, bottom, p.a + d, top, strip),
      curve(p.f), inside, point(p.a, p.L, true));
    const res = deltaWorks(p, e, d);
    inside.setAttribute('stroke-width', 6); inside.setAttribute('stroke', res.ok ? 'var(--op-bound)' : 'var(--acc)');
    if (!res.ok) layer.append(point(res.x, p.f(res.x)));
    status.textContent = res.ok
      ? `δ מתאים: כל קלט בסביבה המנוקבת נותן פלט בתוך הרצועה. ה־δ הגדול ביותר שעדיין עובד כאן הוא בערך ${valueText(p.best(e))}.`
      : `δ גדול מדי: בקלט ${valueText(res.x)} הפלט ${valueText(p.f(res.x))} יוצא מהרצועה. הקטינו את δ.`;
  }
  pick.addEventListener('change', draw);
  for (const s of [eps, delta]) s.input.addEventListener('input', draw);
  draw();
  return card('eps-delta', 'רצועות אפסילון ודלתא',
    R('בחרו ε, ואז חפשו δ שמכניס את כל הגרף שבין הקווים האנכיים לתוך הרצועה האופקית. הנקודה עצמה מסומנת בעיגול ריק, כי היא לא משתתפת.', 'p'),
    h('label', {}, 'גבול ', pick), formula, eps.el, delta.el, graph, status);
}

const SIDES = [
  { name: ltr('|x|/x') + ' ליד 0', tex: r`f(x)=\frac{|x|}{x}`, f: x => Math.abs(x)/x, a: 0, view: [-2, 2, -2, 2] },
  { name: ltr('1/x') + ' ליד 0', tex: r`f(x)=\frac1x`, f: x => 1/x, a: 0, view: [-2, 2, -12, 12] },
  { name: 'פונקציה לפי מקטעים ליד 1', tex: r`f(x)=\begin{cases}x+1&x<1\\3-x&x>1\end{cases}`, f: x => x < 1 ? x + 1 : 3 - x, a: 1, view: [-1, 3, -1, 4] },
];

function oneSidedLab() {
  const pick = selector('בחרו פונקציה', SIDES.map(p => p.name));
  const k = slider('כמה קרוב לנקודה (10 בחזקת מינוס)', 1, 6, 1, 1);
  k.el.querySelector('output').hidden = true;
  const formula = h('div', {}), graph = svg('התקרבות לנקודה משמאל ומימין'), table = h('div', { role: 'status' });
  function draw() {
    const p = SIDES[+pick.value], t = 10 ** -(+k.input.value);
    const [left, right, bottom, top] = p.view;
    formula.replaceChildren(M(p.tex));
    const { layer, curve, point, line } = plot(graph, { left, right, bottom, top });
    const xl = p.a - t, xr = p.a + t, yl = p.f(xl), yr = p.f(xr);
    layer.append(curve(p.f, left, p.a - 1e-9), curve(p.f, p.a + 1e-9, right),
      line(p.a, bottom, p.a, top, { stroke: 'var(--dim)', 'stroke-dasharray': '4 4' }));
    if (Number.isFinite(yl) && yl > bottom && yl < top) layer.append(point(xl, yl));
    if (Number.isFinite(yr) && yr > bottom && yr < top) layer.append(point(xr, yr, true));
    const fmt = v => valueText(Math.round(v * 1e6) / 1e6);
    table.replaceChildren(
      h('p', {}, 'משמאל: ', fmt(xl), ' נותן ', fmt(yl), '. מימין: ', fmt(xr), ' נותן ', fmt(yr), '.'),
      h('p', { class: 'note' }, Math.abs(yl - yr) < 1e-3 ? 'שני הצדדים מתקרבים לאותו מספר.' : 'שני הצדדים לא מתקרבים לאותו מספר, ולכן הגבול בנקודה לא קיים.'));
  }
  pick.addEventListener('change', draw); k.input.addEventListener('input', draw); draw();
  return card('one-sided', 'התקרבות משמאל ומימין', h('label', {}, 'פונקציה ', pick), formula, k.el, graph, table);
}

const tabs = [['summary', 'סיכום'], ['theory', 'תיאוריה'], ['board', 'לוח חי'], ['labs', 'מעבדות']];

export function page(app, tab, arg) {
  const section = tab === 'theory' ? theory() : tab === 'labs' ? h('div', {}, epsDeltaLab(), oneSidedLab()) :
    tab === 'board' ? boardPage(FUNCTION_LIMITS, `${BASE}/board`, arg, 'לפני כל צעד הציבו את הנקודה: אם יוצאת צורת אי־ודאות, בחרו כלי שפותח אותה.') :
    h('div', {},
      topic('איך ניגשים לגבול של פונקציה',
        h('ol', {},
          ...[r`מציבים את הנקודה. מספר מוגדר הוא הגבול כשהביטוי רציף שם. \(\frac00\) או \(\infty-\infty\) מחייבים עוד עבודה.`,
            r`בפולינומים מפרקים ומצמצמים את הגורם שמתאפס. עם שורשים כופלים בצמוד.`,
            r`באינסוף מוציאים גורם דומיננטי. מ־ \(\sqrt{x^2}\) יוצא \(|x|\).`,
            r`כשיש גורם חסום בלי גבול, חוסמים ומפעילים סנדוויץ׳. בטריגונומטריה מתאימים את המכנה לזווית.`,
            r`בהוכחה לפי הגדרה מגיעים מ־ \(|f(x)-L|\) לביטוי ב־ \(|x-a|\), ובוחרים δ שתלוי רק ב־ε.`].map(t => R(t, 'li')))),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `${BASE}/theory` }, 'לתיאוריה'), h('a', { class: 'btn', href: `${BASE}/board/1` }, 'ללוח החי'), h('a', { class: 'btn', href: `${BASE}/labs` }, 'למעבדות')));
  app.append(h('h1', {}, TITLE), tabsNav(BASE, tabs, tab || 'summary'), section);
  return 'יחידה 08 · ' + (tabs.find(([key]) => key === tab)?.[1] || 'סיכום');
}
