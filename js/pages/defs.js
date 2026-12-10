/* יחידה 04 · הוכחות גבול לפי הגדרה וסדרות רקורסיביות: תיאוריה, ארגז כלים, לוח חי, מאמן ומעבדות. */
import { h, s, R, M, rich, tabsNav, ltr } from '../ui.js';
import { boardPage, whichPage } from './shared.js';
import { DEF_BOARDS } from '../data/def-boards.js';
import { DEF_ITEMS } from '../data/def-trainer.js';
import { STRIP_SEQS, stripState, stripPoints, COBWEB_SEQS, orbit, fixedPoints } from '../data/def-lab.js';

const r = String.raw;
export const TABS = [['summary', 'תיאוריה'], ['tools', 'ארגז כלים'], ['board', 'לוח חי'], ['which', 'איזה כלי?'], ['lab', 'מעבדות']];
const box = (className, content) => R(content, 'div', { class: className });
const title = t => h('h2', {}, t);
const table = (head, rows) => h('div', { class: 'tb-wrap' }, h('table', { class: 'tb' },
  h('thead', {}, h('tr', {}, head.map(t => h('th', { scope: 'col' }, t)))),
  h('tbody', {}, rows.map(row => h('tr', {}, row.map(c => h('td', { html: rich(c) })))))));
const rubric = items => h('ol', {}, items.map(t => R(t, 'li')));

function theory() {
  return h('div', {},
    title('מה ההגדרה אומרת בפועל?'),
    box('intu', 'דמיינו שמישהו דורש: ״הסדרה צריכה להתקרב ל־2 עד כדי מאית״. זו דרישת דיוק. אתם עונים: ״מאינדקס מסוים והלאה, כל האיברים עומדים בדרישה״. אז הוא מחמיר: ״עד כדי עשר־אלפית״. אם אפשר לעמוד בכל דרישה, גם בחמורה מאוד, הגבול הוא 2.'),
    box('defn', r`\(\lim a_n=L\) פירושו שלכל דרישת דיוק \(\varepsilon>0\) יש מספר טבעי \(N\), כך שכל האיברים אחרי האיבר ה־ \(N\) קרובים ל־ \(L\) יותר מ־ \(\varepsilon\). \[\forall\varepsilon>0\ \ \exists N\in\mathbb N\ \ \forall n>N:\quad |a_n-L|<\varepsilon\]`),
    table(['מה כתוב', 'מה זה אומר', 'מי נותן ומי בוחר'], [
      [r`\(\varepsilon\)`, 'רמת הדיוק הנדרשת. מספר חיובי, קטן ככל שרוצים.', r`ניתן. אין לבחור אותו: ההוכחה צריכה לעבוד לכל \(\varepsilon\).`],
      [r`\(N\)`, 'האינדקס שמאחריו כל האיברים כבר בפנים.', r`אנחנו בוחרים, אחרי שראינו את \(\varepsilon\). לכן \(N\) תלוי ב־ \(\varepsilon\).`],
      [r`\(|a_n-L|<\varepsilon\)`, r`\(a_n\) נמצא ברצועה \((L-\varepsilon,\,L+\varepsilon)\).`, 'מה שצריך להוכיח, לכל n שאחרי N.'],
    ]),
    box('trap', r`\(N\) נבחר <b>אחרי</b> \(\varepsilon\), ולכן הוא פונקציה שלו, למשל \(N>\frac1\varepsilon\). לבחור \(N\) מראש, בלי לדעת את \(\varepsilon\), זו טעות. ואם \(N\) טוב, גם כל מספר גדול ממנו טוב: אם מהאינדקס \(N\) הכול בפנים, אז גם מהאינדקס \(N+5\). לכן אפשר לעגל כלפי מעלה בלי חשש, ו־ \(N\) חייב להיות טבעי כי הוא אינדקס.`),
    title('איך מגלים את N: עובדים אחורה וכותבים קדימה'),
    R(r`ההוכחה נכתבת מ־ \(N\) אל \(|a_n-L|<\varepsilon\), אבל מגלים אותה בכיוון ההפוך. נקח את \(a_n=\frac{4n+1}{2n+3}\) ואת \(L=2\).`, 'p'),
    table(['טיוטה: מחפשים (אחורה)', 'הוכחה: כותבים (קדימה)'], [
      [r`רוצים \(\left|\frac{4n+1}{2n+3}-2\right|<\varepsilon\). מפשטים: \(\left|\frac{-5}{2n+3}\right|=\frac5{2n+3}\).`, r`יהי \(\varepsilon>0\). נבחר \(N\) טבעי שגדול מ־ \(\frac5{2\varepsilon}\).`],
      [r`הביטוי מסובך, ולכן מגדילים אותו לביטוי פשוט: \(\frac5{2n+3}<\frac5{2n}\).`, r`לכל \(n>N\) מתקיים \(\left|a_n-2\right|=\frac5{2n+3}<\frac5{2n}\).`],
      [r`פותרים את הפשוט: \(\frac5{2n}<\varepsilon\iff n>\frac5{2\varepsilon}\).`, r`ומאחר ש־ \(n>N>\frac5{2\varepsilon}\), מתקבל \(\frac5{2n}<\varepsilon\). לכן \(|a_n-2|<\varepsilon\).`],
    ]),
    box('intu', r`בטיוטה אפשר להיות חופשיים: מותר לנחש, למחוק ולנסות. בהוכחה כל שורה צריכה לנבוע מקודמתה. הרעיון הוא שהטיוטה מגלה את <b>הנוסחה ל־ \(N\)</b>, וההוכחה מראה שהיא באמת עובדת.`),
    title('הערכה מלמעלה: לא פותרים בדיוק, מגדילים לביטוי פשוט'),
    R(r`לרוב אי אפשר לפתור \(|a_n-L|<\varepsilon\) ישירות. מספיק למצוא ביטוי פשוט \(b_n\) שגדול מ־ \(|a_n-L|\), ולהראות ש־ \(b_n<\varepsilon\). אז \(|a_n-L|<b_n<\varepsilon\).`, 'p'),
    rubric([
      r`<b>מורידים חיובי מהמכנה.</b> \(\frac5{2n+3}<\frac5{2n}\), כי מכנה קטן יותר נותן שבר גדול יותר.`,
      r`<b>מגדילים את המונה.</b> \(\frac{2n+1}{n^2+n}<\frac{2n+2}{n(n+1)}=\frac2n\).`,
      r`<b>משתמשים בכך ש־ \(n\) גדול.</b> אם \(n\ge3\) אז \(n-2\ge1\), ולכן \(n(n-2)\ge n\).`,
    ]),
    box('trap', r`הכיוון קובע. אם מקטינים את הביטוי במקום להגדיל, ההוכחה לא נסגרת: \(|a_n-L|>b_n\) ו־ \(b_n<\varepsilon\) לא אומרים כלום על \(|a_n-L|\).`),
    title('עקביות: n גדול מ־N, ו־N טבעי'),
    R(r`בוחרים ניסוח אחד ונשארים בו. כאן כותבים \(n>N\). כשמקבלים תנאי כמו \(n>\frac5{2\varepsilon}\), בוחרים \(N\) טבעי שגדול ממנו, למשל \(N=\left\lfloor\frac5{2\varepsilon}\right\rfloor+1\). אז \(n>N>\frac5{2\varepsilon}\), ובדיוק זה צריך. אם כותבים \(n\ge N\), גם התנאי שבוחרים עבור \(N\) צריך להתאים לכך.`, 'p'),
    title('גבול אינסופי'),
    box('defn', r`\(a_n\to+\infty\) אם לכל רף \(M>0\) יש \(N\) כך שאחריו כל האיברים מעל הרף. \[\forall M>0\ \ \exists N\ \ \forall n>N:\quad a_n>M\] וכמו כן \(a_n\to-\infty\) אם לכל \(M>0\) יש \(N\) כך ש־ \(a_n<-M\) לכל \(n>N\).`),
    R(r`כאן אין \(L\) ואין \(\varepsilon\). הרף \(M\) גדול ככל שרוצים. מספיק להתמודד עם רפים גדולים, כי רף קטן יותר קל יותר. הרעיון הרגיל: להראות שהסדרה גדולה מביטוי פשוט \(b_n\), ואז לבחור \(N\) כך ש־ \(b_n>M\).`, 'p'),
    title('שלילת ההגדרה ותתי־סדרות'),
    box('defn', r`השלילה של ״\(a_n\to L\)״ היא: קיימת דרישת דיוק \(\varepsilon_0\) שאפשר להפר אינסוף פעמים, כלומר \[\exists\varepsilon_0>0\ \ \forall N\ \ \exists n>N:\quad |a_n-L|\ge\varepsilon_0\] ולכן אין שום \(N\) שעובד. כדי שאין גבול בכלל, זה צריך להתקיים לכל \(L\).`),
    box('thm', r`אם \(a_n\to L\), כל תת־סדרה שלה שואפת גם היא ל־ \(L\). לכן אם יש שתי תתי־סדרות עם גבולות שונים, אין לסדרה גבול. למשל \(a_n=(-1)^n\): האיברים באינדקס זוגי שווים 1, ובאי־זוגי שווים \(-1\).`),
    box('trap', r`העובדה ש־ \(a_n\ne L\) לא מפריכה גבול: \(\frac1n\) לעולם לא שווה לאפס, ובכל זאת הגבול הוא אפס. כדי להפריך צריך \(\varepsilon_0\) קבוע ואינסוף איברים במרחק של לפחות \(\varepsilon_0\) מ־ \(L\). ותת־סדרה אחת שמתקרבת ל־ \(L\) לא מוכיחה שהסדרה כולה מתקרבת אליו.`),
    title('סדרות רקורסיביות: מועמד לגבול, ואחר כך הוכחה שהוא קיים'),
    box('trap', r`משוואת הגבול \(L=f(L)\) מניחה שהגבול קיים. היא נותנת מועמדים, לא הוכחה. הסדרה \(a_1=0,\ a_{n+1}=2-a_n\) מקיימת את המשוואה ב־ \(L=1\), ובכל זאת היא קופצת בין 0 ל־2 ואין לה גבול.`),
    rubric([
      '<b>מחשבים כמה איברים.</b> כדי לנחש לאן הסדרה הולכת ואם היא עולה, יורדת או מתנדנדת.',
      r`<b>מוצאים מועמד.</b> פותרים \(L=f(L)\) ומקבלים כמה פתרונות אפשריים.`,
      r`<b>מנחשים חסם מתוך המועמדים.</b> אם הסדרה מתחילה מתחת למועמד אחד, זה בדרך כלל חסם עליון. מוכיחים באינדוקציה: \(a_n<B\Rightarrow a_{n+1}<B\).`,
      r`<b>מוכיחים מונוטוניות.</b> בודקים סימן של \(a_{n+1}-a_n=f(a_n)-a_n\) כשהחסם כבר ידוע. הביטוי \(f(x)-x\) מתאפס בדיוק בנקודות השבת, ולכן מפרקים אותו לגורמים. כש־ \(f(x)-x\) ריבועי עם שורשים \(L_1,L_2\), הוא שווה \(c\,(x-L_1)(x-L_2)\), והסימן נקבע לפי סימן \(c\) ומיקום \(a_n\) ביחס לשורשים, למשל \(\frac{a_n^2-5a_n+6}5=\frac{(a_n-2)(a_n-3)}5\). במקרה אחר מביאים למכנה משותף ומפרקים, למשל \(4-\frac3{a_n}-a_n=\frac{(3-a_n)(a_n-1)}{a_n}\), ובודקים גם את סימן המכנה.`,
      '<b>מפעילים את משפט ההתכנסות המונוטונית.</b> עולה וחסומה מלמעלה, או יורדת וחסומה מלמטה, מתכנסת.',
      r`<b>עוברים לגבול בכלל הנסיגה.</b> \(L=f(L)\) מותר רק עכשיו, כי כבר הוכחנו שהגבול קיים. אם \(a_n\to L\) אז גם \(a_{n+1}\to L\), כי זו אותה סדרה מוזזת באינדקס אחד. את הגבול של \(f(a_n)\) מחשבים באריתמטיקה של גבולות מיחידה 03, כי \(f\) בנויה מפעולות חשבון. בשבר מוודאים שגבול המכנה שונה מאפס, למשל מתוך החסם \(a_n\ge2\). הכלל הכללי \(f(a_n)\to f(L)\) לפונקציה רציפה יילמד ביחידה 09.`,
      r`<b>פוסלים פתרונות.</b> הגבול חייב להיות עקבי עם החסם ועם ההתחלה: הוא לא יכול להיות מתחת לאיבר הראשון של סדרה עולה, או מעל חסם עליון.`,
    ]),
    box('thm', r`אם \(f\) עולה בתחום שבו נעה הסדרה, ו־ \(a_2\ge a_1\), אז הסדרה עולה. באינדוקציה: אם \(a_{n+1}\ge a_n\), אז \(a_{n+2}=f(a_{n+1})\ge f(a_n)=a_{n+1}\). אם \(a_2\le a_1\) היא יורדת. כאשר \(f\) יורדת, האיברים מתחלפים ויש לבדוק את תתי־הסדרות הזוגית והאי־זוגית.`),
    title('טעויות נפוצות'),
    h('ul', {}, [
      r`לבחור \(N\) לפני שמקבלים את \(\varepsilon\).`,
      r`להוכיח את הטענה לאיבר בודד ולא לכל \(n>N\).`,
      'לכתוב שוויון במקום אי־שוויון בהערכה.',
      r`לבחור \(N\) שאינו טבעי, למשל \(N=\frac1\varepsilon\).`,
      'להוכיח מונוטוניות מתוך חסם שאינו מתאים להתחלה.',
      'להעלות בריבוע בלי לוודא שסימני האגפים חיוביים.',
      'להסיק התכנסות מחסימות בלבד.',
      r`לפתור \(L=f(L)\) לפני שהוכחנו שהגבול קיים.`,
      'לא לפסול פתרונות בלתי אפשריים של משוואת הגבול.',
    ].map(t => R(t, 'li'))),
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/u04/board/1' }, 'לתרגילים בלוח החי'), h('a', { class: 'btn', href: '#/u04/lab' }, 'למעבדות')));
}

function tools() {
  return h('div', {},
    title('איך מזהים מה לעשות?'),
    table(['מה רואים בשאלה', 'צעד ראשון', 'מה בודקים'], [
      [r`״הוכיחו לפי ההגדרה ש־ \(a_n\to L\)״`, r`כותבים \(|a_n-L|\) ומפשטים לשבר אחד.`, 'הערך המוחלט יורד רק כשסימן הביטוי ידוע.'],
      ['שבר רציונלי', 'מחסרים את הגבול, מאחדים מכנה, ומשווים מונה למכנה.', 'הערכה בכיוון הנכון: מגדילים את השבר.'],
      ['הפרש עם שורשים', 'כופלים בצמוד כדי לקבל שבר.', 'המכנה חיובי, ולכן אפשר להעריך אותו.'],
      ['הגבול הוא אינסוף', r`מחפשים ביטוי פשוט שקטן מהסדרה, ומשווים אותו לרף \(M\).`, r`הרף \(M\) יכול להיות כל מספר, ולכן \(N\) תלוי בו.`],
      ['צריך להוכיח שאין גבול', 'מחפשים שתי תתי־סדרות עם גבולות שונים.', 'כל אחת מהן באמת תת־סדרה, ושני הגבולות שונים.'],
      ['סדרה רקורסיבית', 'מחשבים איברים, ואז פותרים את משוואת נקודת השבת.', 'אל תניחו שהגבול קיים. קודם חסם ומונוטוניות.'],
    ]),
    title('תרגול לפי רמה'),
    h('div', { class: 'row' }, [1, 2, 3, 4, 5].map(level => h('a', { class: 'btn', href: '#/u04/board/' + (DEF_BOARDS.findIndex(b => b.level === level) + 1) }, 'רמה ' + level))));
}

const fmt = v => ltr(+v.toPrecision(4));
function slider(label, min, max, step, initial, update) {
  const value = h('output', { class: 'val' }, fmt(initial));
  const input = h('input', { type: 'range', min, max, step, value: initial, 'aria-label': label,
    oninput: () => { value.textContent = fmt(+input.value); update(+input.value); } });
  return { input, value, el: h('label', { class: 'slider' }, h('span', {}, label), input, value) };
}

/* רצועת ε ובחירת N: מזיזים את הדיוק ואת N ורואים אם כל הזנב בפנים. */
function stripLab() {
  let seq = STRIP_SEQS[1], eps = 0.5, N = 3;
  const W = 80, svg = s('svg', { class: 'viz', viewBox: '0 0 560 280', role: 'img', 'aria-label': 'איברי הסדרה ורצועת ε סביב הגבול' });
  const formula = h('div'), report = h('p', { role: 'status' }), hint = h('p', { class: 'note', role: 'status' });
  const epsControl = slider('דרישת דיוק ε', 0.05, 1, 0.05, eps, v => { eps = v; draw(); });
  const nControl = slider('בחירת N', 0, W, 1, N, v => { N = v; draw(); });
  const select = h('select', { class: 'inp', 'aria-label': 'סדרה', onchange: () => { seq = STRIP_SEQS[+select.value]; draw(); } },
    STRIP_SEQS.map((x, i) => h('option', { value: i, selected: i === 1 }, x.label)));
  function draw() {
    const pts = stripPoints(seq, eps, N, W);
    const vals = pts.map(p => p.value).concat(seq.L - eps, seq.L + eps);
    const lo = Math.min(...vals), hi = Math.max(...vals), pad = Math.max((hi - lo) * 0.1, 0.05);
    const X = n => 40 + (n - 1) / (W - 1) * 480, Y = v => 250 - (v - lo + pad) / (hi - lo + 2 * pad) * 225;
    const color = p => !p.after ? 'var(--dim)' : p.inside ? 'var(--ok)' : 'var(--bad)';
    svg.replaceChildren(
      s('rect', { x: 40, width: 480, y: Y(seq.L + eps), height: Math.max(1, Y(seq.L - eps) - Y(seq.L + eps)), fill: 'var(--acc)', opacity: 0.18 }),
      s('line', { x1: 40, x2: 520, y1: Y(seq.L), y2: Y(seq.L), stroke: 'var(--acc)', 'stroke-dasharray': '5 4' }),
      ...(N >= 1 ? [s('line', { x1: X(N + 0.5), x2: X(N + 0.5), y1: 12, y2: 255, stroke: 'var(--op-induct, var(--acc))', 'stroke-dasharray': '3 4' })] : []),
      ...pts.map(p => s('circle', { cx: X(p.n), cy: Y(p.value), r: 3.4, fill: color(p) })),
      ...[1, W].map(n => s('text', { x: X(n), y: 272, 'text-anchor': 'middle', fill: 'var(--dim)' }, ltr(n))));
    formula.replaceChildren(M(seq.tex));
    const st = stripState(seq, eps, N);
    report.replaceChildren(st.ok
      ? h('span', {}, 'כל האיברים אחרי האינדקס ', fmt(N), ' (עד ', ltr(600), ') בתוך הרצועה. ה־N הזה עובד לדיוק שבחרתם.')
      : h('span', {}, 'האיבר באינדקס ', ltr(st.bad), ' יוצא מהרצועה, ולכן ה־N הזה לא עובד. הגדילו את N או הקטינו את הדרישה.'));
    hint.replaceChildren(seq.converges
      ? h('span', {}, 'לפי הנוסחה מההוכחה, מספיק N גדול מ־ ', fmt(seq.formulaN(eps)), '. ', 'אפשר לבחור גם N קטן יותר, אבל לא תמיד.')
      : 'כאן ה־ L שנבחר אינו גבול: לכל N יש איברים מחוץ לרצועה, כשהדיוק קטן מספיק. נסו ε קטן מחצי.');
  }
  draw();
  return h('section', { 'data-u04-lab': 'strip' }, title('רצועת ε ובחירת N'),
    R(r`בחרו סדרה ודיוק. הזיזו את \(N\) עד שכל האיברים שמימין לקו המקווקו בפנים, וקבעו מי הקטן ביותר שעובד. אחר כך הקטינו את \(\varepsilon\) ובדקו איך \(N\) הנדרש גדל.`, 'p'),
    h('div', { class: 'row' }, select), formula, epsControl.el, nControl.el, svg, report, hint,
    h('p', { class: 'note' }, 'אפור: איברים עד N. ירוק: אחרי N ובתוך הרצועה. אדום: אחרי N ומחוץ לרצועה.'));
}

/* קורי עכביש: הסדרה נראית כמסלול בין העקומה y=f(x) לבין הישר y=x. */
function cobwebLab() {
  let seq = COBWEB_SEQS[0], a1 = seq.start, steps = 8;
  const svg = s('svg', { class: 'viz', viewBox: '0 0 560 320', role: 'img', 'aria-label': 'דיאגרמת קורי עכביש' });
  const formula = h('div'), terms = h('div', { role: 'status' }), fixedBox = h('p', { role: 'status' });
  const startControl = slider('איבר ראשון', seq.lo, seq.hi, 0.25, a1, v => { a1 = v; draw(); });
  const stepControl = slider('מספר צעדים', 1, 25, 1, steps, v => { steps = v; draw(); });
  const select = h('select', { class: 'inp', 'aria-label': 'כלל הנסיגה', onchange: () => {
    seq = COBWEB_SEQS[+select.value]; startControl.input.min = seq.lo; startControl.input.max = seq.hi;
    a1 = seq.start; startControl.input.value = a1; startControl.value.textContent = fmt(a1); draw();
  } }, COBWEB_SEQS.map((x, i) => h('option', { value: i }, x.label)));
  function draw() {
    const { lo, hi, f } = seq, span = hi - lo;
    const X = x => 40 + (x - lo) / span * 480, Y = y => 295 - (Math.max(lo - span * 0.1, Math.min(hi + span * 0.1, y)) - lo) / span * 270;
    const curve = Array.from({ length: 121 }, (_, i) => lo + span * i / 120).filter(x => Number.isFinite(f(x)))
      .map(x => X(x) + ',' + Y(f(x))).join(' ');
    const a = orbit(f, a1, steps), path = [[a[0], 0]];
    for (let i = 0; i < a.length - 1; i++) path.push([a[i], a[i + 1]], [a[i + 1], a[i + 1]]);
    svg.replaceChildren(
      s('line', { x1: 40, y1: Y(lo), x2: 520, y2: Y(hi), stroke: 'var(--dim)', 'stroke-dasharray': '5 4' }),
      s('polyline', { points: curve, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 2 }),
      s('polyline', { points: path.filter(p => Number.isFinite(p[1])).map(([x, y]) => X(Math.max(lo - span * 0.1, Math.min(hi + span * 0.1, x))) + ',' + (y === 0 ? Y(lo) : Y(y))).join(' '), fill: 'none', stroke: 'var(--bad)', 'stroke-width': 1.6 }),
      ...fixedPoints(f, lo, hi).map(x => s('circle', { cx: X(x), cy: Y(x), r: 5, fill: 'var(--ok)' })),
      s('text', { x: 40, y: 312, fill: 'var(--dim)' }, ltr(lo)), s('text', { x: 520, y: 312, 'text-anchor': 'end', fill: 'var(--dim)' }, ltr(hi)));
    formula.replaceChildren(M(seq.tex));
    terms.replaceChildren(h('p', {}, 'האיברים הראשונים: ', a.slice(0, 8).map((v, i) => [i ? ' ; ' : '', fmt(v)]).flat()));
    const fp = fixedPoints(f, lo, hi);
    fixedBox.replaceChildren(fp.length ? h('span', {}, 'נקודות שבת בתחום (הנקודות הירוקות, שבהן העקומה חותכת את הישר): ', fp.map((v, i) => [i ? ' ; ' : '', fmt(v)]).flat(), '. הן מועמדים בלבד, ולא הוכחה שהסדרה מגיעה אליהן.')
      : 'אין נקודת שבת בתחום, ולכן אין מועמד סופי לגבול.');
  }
  draw();
  return h('section', { 'data-u04-lab': 'cobweb' }, title('קורי עכביש ונקודות שבת'),
    R('כל צעד עולה אנכית אל העקומה ואז עובר אופקית אל הישר. התחילו מאיברים שונים, ובדקו מתי המסלול מתקרב לנקודה, מתי הוא מתנדנד ומתי הוא בורח. שימו לב שנקודת שבת אינה מבטיחה גבול.', 'p'),
    h('div', { class: 'row' }, select), formula, startControl.el, stepControl.el, svg, terms, fixedBox);
}

export function page(app, tab, arg) {
  const cur = TABS.some(([id]) => id === tab) ? tab : 'summary';
  app.append(h('div', { class: 'note' }, 'יחידה 04'), h('h1', {}, 'הוכחות גבול וסדרות רקורסיביות'), tabsNav('#/u04', TABS, cur));
  const pages = {
    summary: theory, tools,
    board: () => !DEF_BOARDS.length ? h('p', { class: 'note' }, 'תרגילי הלוח החי ייבנו בהמשך היחידה.') : boardPage(DEF_BOARDS, '#/u04/board', arg, 'פתרו צעד אחד בכל פעם. בסיום כל הוכחה יש גם נוסח להגשה. ״פרק את האלגברה״ מציג את שורות הביניים. ״נסה לבד״ שואל שאלה ממוקדת בכל צעד.'),
    which: () => DEF_ITEMS.length ? whichPage(DEF_ITEMS, '#/u04/which', arg) : h('p', { class: 'note' }, 'מאמן ״איזה כלי?״ ייבנה בהמשך היחידה.'),
    lab: () => h('div', {}, stripLab(), cobwebLab()),
  };
  app.append(pages[cur]());
  return 'יחידה 04 · ' + TABS.find(([id]) => id === cur)[1];
}
