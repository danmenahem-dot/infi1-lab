/* יחידה 11 · משפטי החשבון הדיפרנציאלי ולופיטל: סיכום, תיאוריה, לוח חי ומעבדות (משיק מקביל למיתר, קצבי גידול) */
import { h, R, M, ltr, tabsNav } from '../ui.js';
import { card, plot, selector, slider, svg } from './function-labs.js';
import { boardPage } from './shared.js';
import { THEOREMS } from '../data/theorem-boards.js';

const r = String.raw;
const BASE = '#/u11';
const TITLE = 'משפטי החשבון הדיפרנציאלי ולופיטל';
const box = (className, body) => R(body, 'div', { class: className });
const topic = (title, ...body) => h('section', { class: 'card' }, h('h2', {}, title), body);
const num = (v, d = 3) => ltr(String(Math.round(v * 10**d) / 10**d).replace('-', '−'));

function theory() {
  return h('div', {},
    topic('פרמה ורול',
      box('defn', r`פרמה: אם \(f\) גזירה בנקודה פנימית \(c\) ויש בה קיצון מקומי, אז \(f'(c)=0\). רול: אם \(f\) רציפה ב־ \([a,b]\), גזירה ב־ \((a,b)\), ו־ \(f(a)=f(b)\), קיים \(c\in(a,b)\) עם \(f'(c)=0\).`),
      box('intu', r`ברול, ויירשטראס נותן מקסימום ומינימום בקטע הסגור. אם שניהם בקצוות, הפונקציה קבועה. אחרת אחד מהם פנימי, ושם פרמה נותן נגזרת אפס.`),
      box('trap', r`כל תנאי נחוץ. בלי גזירות: \(|x|\) ב־ \([-1,1]\) אין נקודה עם נגזרת אפס. בלי רציפות בקצה: \(f(x)=x\) ב־ \([0,1)\) ו־ \(f(1)=0\). בנקודת קצה פרמה לא חל.`)),
    topic('לגרנז׳ וקושי',
      box('defn', r`לגרנז׳: באותם תנאי רציפות וגזירות, קיים \(c\in(a,b)\) עם \[f'(c)=\frac{f(b)-f(a)}{b-a}.\] קושי: אם גם \(g'\ne0\) בקטע הפתוח, קיים \(c\) משותף עם \(\frac{f'(c)}{g'(c)}=\frac{f(b)-f(a)}{g(b)-g(a)}\).`),
      R(r`לגרנז׳ נובע מרול על ההפרש בין f לבין הישר של המיתר: להפרש יש ערך אפס בשני הקצוות. מלגרנז׳ יוצאים הכלים של חקירה: נגזרת חיובית בקטע גוררת עלייה ממש, ונגזרת אפס בקטע גוררת פונקציה קבועה.`, 'p')),
    topic('כלל לופיטל',
      box('defn', r`אם \(\frac fg\) היא צורת \(\frac00\) או \(\frac\infty\infty\) בנקודה, f ו־g גזירות בסביבה מנוקבת, \(g'\ne0\) שם, ו־ \(\lim\frac{f'}{g'}=L\) קיים (סופי או אינסופי), אז גם \(\lim\frac fg=L\).`),
      box('trap', r`גוזרים מונה ומכנה בנפרד, לא בכלל המנה. לופיטל לא אומר ש־ \(\frac fg=\frac{f'}{g'}\) כפונקציות, רק שהגבולות שווים. אם \(\lim\frac{f'}{g'}\) לא קיים, אין מכאן מסקנה על הגבול המקורי.`),
      R(r`\(0\cdot\infty\) הופכים למנה. \(\infty-\infty\) מביאים למכנה משותף. חזקות עם אי־ודאות, כמו \(1^\infty\) או \(0^0\) או \(\infty^0\), כותבים כ־ \(e^{g\ln f}\) ומחשבים את גבול המעריך. לפני לופיטל כדאי לבדוק אם צמוד או פירוק פותרים בשורה אחת.`, 'p')));
}

const MVT = [
  { name: ltr('x²') + ' ב־' + ltr('[1,4]'), tex: r`f(x)=x^2,\quad[1,4]`, f: x => x*x, df: x => 2*x, a: 1, b: 4, view: [0, 5, -1, 17] },
  { name: ltr('√x') + ' ב־' + ltr('[0,4]'), tex: r`f(x)=\sqrt x,\quad[0,4]`, f: Math.sqrt, df: x => 1/(2*Math.sqrt(x)), a: 0, b: 4, view: [-0.5, 5, -0.5, 2.5] },
  { name: ltr('x³−3x') + ' ב־' + ltr('[−2,2]'), tex: r`f(x)=x^3-3x,\quad[-2,2]`, f: x => x**3 - 3*x, df: x => 3*x*x - 3, a: -2, b: 2, view: [-2.5, 2.5, -3, 3] },
];

function mvtLab() {
  const pick = selector('בחרו פונקציה', MVT.map(p => p.name));
  const t = slider('מיקום הנקודה c בקטע', 0.01, 0.99, 0.3, 0.01);
  t.el.querySelector('output').hidden = true;
  const formula = h('div', {}), graph = svg('משיק בנקודה c לעומת המיתר'), status = h('div', { role: 'status' });
  function draw() {
    const p = MVT[+pick.value], c = p.a + (+t.input.value)*(p.b - p.a);
    const [left, right, bottom, top] = p.view, chord = (p.f(p.b) - p.f(p.a))/(p.b - p.a), m = p.df(c);
    formula.replaceChildren(M(p.tex));
    const { layer, curve, line, point } = plot(graph, { left, right, bottom, top });
    layer.append(curve(p.f, Math.max(left, p.a === 0 ? 0 : left), right),
      line(p.a, p.f(p.a), p.b, p.f(p.b), { stroke: 'var(--op-bound)', 'stroke-width': 2.5 }),
      line(left, p.f(c) + m*(left - c), right, p.f(c) + m*(right - c), { stroke: 'var(--dim)', 'stroke-dasharray': '6 5' }),
      point(p.a, p.f(p.a)), point(p.b, p.f(p.b)), point(c, p.f(c), true));
    const close = Math.abs(m - chord) < 0.05*Math.max(1, Math.abs(chord));
    status.replaceChildren(h('p', {}, 'c = ', num(c), '. שיפוע המשיק ', num(m), ', שיפוע המיתר ', num(chord), '.'),
      h('p', { class: 'note' }, close ? 'המשיק כמעט מקביל למיתר: זו נקודת לגרנז׳.' : 'הזיזו את c עד שהמשיק המקווקו יהיה מקביל למיתר.'));
  }
  pick.addEventListener('change', draw); t.input.addEventListener('input', draw); draw();
  return card('mvt', 'משיק מקביל למיתר', h('label', {}, 'פונקציה ', pick), formula, t.el, graph, status);
}

export const GROWTH = [
  { name: 'ln x', f: Math.log }, { name: '√x', f: Math.sqrt }, { name: 'x', f: x => x }, { name: 'x³', f: x => x**3 }, { name: 'eˣ', f: Math.exp },
];

function growthLab() {
  const k = slider('x שווה 10 בחזקת', 0, 2, 1, 0.1);
  k.el.querySelector('output').hidden = true;
  const status = h('div', { role: 'status' });
  function draw() {
    const x = 10 ** (+k.input.value);
    status.replaceChildren(h('p', {}, 'x = ', num(x, 1)),
      h('table', { class: 'tbl' }, h('tbody', {}, GROWTH.map(g => h('tr', {}, h('td', {}, ltr(g.name)), h('td', {}, ltr(g.f(x) > 1e6 ? g.f(x).toExponential(2) : String(Math.round(g.f(x)*100)/100))))))),
      h('p', { class: 'note' }, 'כל שורה גדלה מהר יותר מהשורה שמעליה. לכן היחס בין שורה עליונה לתחתונה שואף לאפס.'));
  }
  k.input.addEventListener('input', draw); draw();
  return card('growth', 'השוואת קצבי גידול', k.el, status);
}

const tabs = [['summary', 'סיכום'], ['theory', 'תיאוריה'], ['board', 'לוח חי'], ['labs', 'מעבדות']];

export function page(app, tab, arg) {
  const section = tab === 'theory' ? theory() : tab === 'labs' ? h('div', {}, mvtLab(), growthLab()) :
    tab === 'board' ? boardPage(THEOREMS, `${BASE}/board`, arg, 'לפני שמפעילים משפט, בדקו את כל התנאים שלו. לפני לופיטל, בדקו את צורת אי־הוודאות.') :
    h('div', {},
      topic('איך בוחרים משפט',
        h('ol', {}, ...[
          'ערכים שווים בקצוות וצריך נגזרת אפס: רול.',
          'קשר בין הפרש ערכים לנגזרת: לגרנז׳. שתי פונקציות יחד: קושי.',
          'קיצון בנקודה פנימית שבה f גזירה: פרמה. בנקודה בלי נגזרת או בקצה פרמה לא חל.',
          'גבול בצורת 0/0 או ∞/∞: אפשר לופיטל, אחרי בדיקת התנאים. צורות אחרות קודם מביאים למנה.'].map(t => h('li', {}, t)))),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `${BASE}/theory` }, 'לתיאוריה'), h('a', { class: 'btn', href: `${BASE}/board/1` }, 'ללוח החי'), h('a', { class: 'btn', href: `${BASE}/labs` }, 'למעבדות')));
  app.append(h('h1', {}, TITLE), tabsNav(BASE, tabs, tab || 'summary'), section);
  return 'יחידה 11 · ' + (tabs.find(([key]) => key === tab)?.[1] || 'סיכום');
}
