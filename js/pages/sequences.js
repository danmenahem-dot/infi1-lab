/* יחידה 02 · תיאוריה, ארגז כלים, לוח חי ומעבדות. */
import { h, s, R, M, rich, tabsNav, ltr } from '../ui.js';
import { boardPage } from './shared.js';
import { SEQUENCE_BOARDS } from '../data/sequence-boards.js';
import { SEQUENCE_MODELS, sequenceWindow, geometricWindow } from '../data/sequence-model.js';

const r = String.raw;
const TABS = [['summary', 'תיאוריה'], ['tools', 'ארגז כלים'], ['board', 'לוח חי'], ['lab', 'מעבדות']];
const box = (className, content) => R(content, 'div', { class: className });
const title = t => h('h2', {}, t);
const table = (head, rows) => h('div', { class: 'tb-wrap' }, h('table', { class: 'tb' },
  h('thead', {}, h('tr', {}, head.map(t => h('th', { scope: 'col' }, t)))),
  h('tbody', {}, rows.map(row => h('tr', {}, row.map(c => h('td', { html: rich(c) })))))));
const rubric = items => h('ol', {}, items.map(t => R(t, 'li')));

function theory() {
  return h('div', {},
    title('מה האינדקס בוחר?'),
    box('intu', 'בחרו אינדקס, למשל שלוש. הנוסחה היא הוראת החישוב, והערך שקיבלתם הוא האיבר. אותו ערך יכול לחזור בכמה אינדקסים.'),
    box('defn', r`סדרה ממשית היא פונקציה מהמספרים הטבעיים לממשיים. האינדקס \(n\) הוא הקלט; ערך האיבר \(a_n\) הוא הפלט. האיבר הכללי קובע את הפלט לכל קלט. כאן מתחילים באחת, אלא אם נכתב אחרת. \[a:\mathbb N\to\mathbb R,\qquad n\mapsto a_n\]`),
    R(r`למשל, עבור \(a_n=2n+1\), הערך באינדקס שלוש הוא שבע. בגרף לוקחים את הנקודה \((3,7)\). מאחר שהאינדקס טבעי, משאירים נקודות נפרדות.`, 'p'),
    title('סדרה חשבונית וסדרה הנדסית'),
    table(['סדרה', 'מעבר בין שכנים', 'איבר כללי', 'סכום האיברים'], [
      ['חשבונית', r`מוסיפים הפרש קבוע \(d\).`, r`\(a_n=a_1+(n-1)d\)`, r`\(S_n=\frac{n(a_1+a_n)}2\)`],
      ['הנדסית', r`כופלים במנה קבועה \(q\). מחשבים מנה בין שכנים כאשר האיבר הנוכחי שונה מאפס.`, r`\(a_n=a_1q^{n-1}\)`, r`\(S_n=a_1\frac{1-q^n}{1-q}\) כאשר \(q\ne1\). כאשר \(q=1\), הסכום הוא \(na_1\).`],
    ]),
    box('intu', 'בחשבונית מחברים את הסכום לעצמו בסדר הפוך. כל זוג שווה לסכום הקצוות ומחלקים בשתיים כי ספרנו פעמיים. בהנדסית כופלים את הסכום במנה ומחסרים. הכפל מזיז את החזקות ונשארים שני הקצוות.'),
    box('defn', r`כשמחברים אינדקסים רצופים, מספר המחוברים הוא האחרון פחות הראשון ועוד אחת. למשל, מאפס עד שלוש יש ארבעה מחוברים. \[\#\{r,r+1,\ldots,n\}=n-r+1\]`),
    R(r`בסכום \(\sum_{k=0}^{n}2\cdot3^k\) האות \(k\) עוברת על המחוברים והאות \(n\) קובעת איפה עוצרים. נסו לשנות גם את נקודת ההתחלה במעבדת הסכומים.`, 'p'),
    title('כלל נסיגה'),
    box('defn', r`כלל נסיגה נותן ערך התחלתי והוראה לחשב את האיברים הבאים מתוך איברים שכבר ידועים. \[a_1=2,\qquad a_{n+1}=a_n+3\] כך מקבלים שתיים, חמש, שמונה וכן הלאה. כדי לבדוק שאיבר כללי תואם לכלל נסיגה, בודקים את ההתחלה ואת המעבר, בדרך כלל באינדוקציה.`),
    title('חסמים, מינימום ומקסימום'),
    box('defn', r`המספר \(M\) חסם עליון אם \(a_n\le M\) לכל אינדקס. המספר \(m\) חסם תחתון אם \(m\le a_n\) לכל אינדקס. סדרה חסומה אם יש לה חסמים משני הצדדים. \[m\le a_n\le M\]`),
    box('trap', r`חסם הוא מספר קבוע. האי־שוויון \(n\le n+1\) נכון לכל אינדקס, אבל \(n+1\) משתנה. חסם עליון צריך להיות אותו מספר בכל האינדקסים.`),
    R(r`מקסימום הוא חסם עליון שגם מתקבל כאיבר בסדרה. מינימום הוא חסם תחתון שגם מתקבל. בסדרה \(a_n=\frac n{n+2}\) האיבר הראשון הוא שליש, והסדרה עולה. לכן שליש הוא מינימום. האחת חוסמת מלמעלה וכל האיברים קטנים ממנה.`, 'p'),
    title('סופרימום ואינפימום'),
    box('defn', r`הסופרימום \(\sup\) הוא החסם העליון הקטן ביותר. האינפימום \(\inf\) הוא החסם התחתון הגדול ביותר. קצה שמתקבל בפועל הוא גם מקסימום או מינימום, בהתאמה.`),
    R(r`איך יודעים שאחת היא הסופרימום של \(a_n=\frac n{n+2}\)? המרחק ממנה הוא \(\frac2{n+2}\). לכל מספר קטן מאחת אפשר לבחור אינדקס \(n\) שבו המרחק הזה קטן מההפרש בינו לבין אחת. כך ערך הסדרה עובר את המספר שבחרנו.`, 'p'),
    title('מונוטוניות'),
    table(['תיאור', 'הבדיקה בין שכנים'], [
      ['עולה', r`\(a_{n+1}\ge a_n\)`], ['עולה ממש', r`\(a_{n+1}>a_n\)`],
      ['יורדת', r`\(a_{n+1}\le a_n\)`], ['יורדת ממש', r`\(a_{n+1}<a_n\)`],
    ]),
    R(r`אם ההשוואה נכונה רק מאינדקס מסוים, אומרים שהסדרה מונוטונית החל ממנו. למשל \(a_n=n^2-4n\) יורדת במעבר הראשון, ועולה בכל המעברים החל מהאינדקס השני.`, 'p'),
    rubric([
      r`<b>הפרש.</b> חשבו \(a_{n+1}-a_n\). סימן חיובי אומר שהבא גדול יותר. מחליפים את האינדקס בכל המקומות בנוסחה.`,
      r`<b>מנה.</b> כששני האיברים חיוביים, משווים את \(\frac{a_{n+1}}{a_n}\) לאחת. מנה גדולה מאחת מעידה על עלייה במעבר.`,
      r`<b>השוואה ישירה.</b> בסדרה \(1-\frac1{n+1}\) השבר החיובי שמחסירים קטן בכל מעבר, ולכן ערך הסדרה גדל.`,
      r`<b>אינדוקציה.</b> ברקורסיה שבה הפונקציה עולה, בדקו את המעבר הראשון והוכיחו שהסדר נשמר במעבר הבא. למשל \(a_{n+1}=(a_n+4)/2\) עם \(a_1=0\) מתחילה בעלייה לשתיים. אם \(a_{n+1}>a_n\), הוספת ארבע וחלוקה בשתיים שומרות על הסדר במעבר הבא.`,
    ]),
    title('מה מבטיח התכנסות?'),
    box('trap', r`הסדרה \((-1)^n\) חסומה בין מינוס אחת לאחת, אך ממשיכה לקפוץ בין שניהם. זו דוגמה לכך שחסימות לבדה אינה מבטיחה התכנסות.`),
    box('thm', r`סדרה עולה וחסומה מלמעלה מתכנסת לסופרימום שלה. הסופרימום \(S\) הוא החסם העליון הקטן ביותר, ולכן \(S-\varepsilon\) אינו חסם עליון. קיים איבר מעליו, ומאותו רגע כל האיברים מעליו בזכות העלייה. \[S-\varepsilon<a_N\le a_n\le S\qquad(n\ge N)\] בסדרה יורדת וחסומה מלמטה אותו רעיון עובד עם האינפימום.`),
    title('תזכורת למבחן'),
    rubric(['פרשו אינדקס וערך, וספרו גם את המחובר הראשון בסכום.', 'הוכיחו שחסם קבוע עובד לכל אינדקס מתאים.', 'השוו שכנים והצדיקו את הסימן.', 'בדקו אם הקצה המדויק מתקבל בפועל.']),
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/u02/board/1' }, 'לתרגילים בלוח החי'), h('a', { class: 'btn', href: '#/u02/lab' }, 'למעבדות')));
}

function tools() {
  return h('div', {},
    title('איך מזהים מה לעשות?'),
    table(['מה רואים בשאלה', 'צעד ראשון', 'מה בודקים'], [
      ['מבקשים איברים ראשונים', 'מציבים אינדקס אחד בכל פעם בכל הנוסחה.', 'איפה הסדרה מתחילה?'],
      ['פער או כפל קבוע', 'בודקים שני מעברים ואז כותבים אינדקס כללי.', 'כמה מעברים היו עד האיבר האחרון?'],
      ['הביטוי הוא שבר', 'כותבים כמונה כפול ההופכי של המכנה.', 'כיוון ההופכיים וסימני הגורמים.'],
      ['מבקשים מונוטוניות', 'בודקים הפרש, מנה חיובית או השוואה ישירה.', 'האם הכיוון משתנה אחרי אינדקס מסוים?'],
      ['נתון כלל נסיגה', 'בודקים התחלה ומעבר באינדוקציה.', 'איזה תחום או איזה כיוון נשמרים?'],
      ['מבקשים קצה מדויק', 'מוצאים חסם ובודקים אם הוא מתקבל או אם אפשר להתקרב אליו.', 'מקסימום ומינימום מתקבלים בפועל.'],
    ]),
    title('תרגול לפי רמה'),
    h('div', { class: 'row' }, [1, 2, 3, 4, 5].map(level => h('a', { class: 'btn', href: '#/u02/board/' + (SEQUENCE_BOARDS.findIndex(b => b.level === level) + 1) }, 'רמה ' + level))));
}

const fmt = v => ltr(+v.toFixed(3));
function slider(label, min, max, step, initial, update) {
  const value = h('output', { class: 'val' }, fmt(initial));
  const input = h('input', { type: 'range', min, max, step, value: initial, 'aria-label': label,
    oninput: () => { value.textContent = fmt(+input.value); update(+input.value); } });
  return { input, el: h('label', { class: 'slider' }, h('span', {}, label), input, value) };
}

function boundLab() {
  let model = SEQUENCE_MODELS[0], end = 12, n = 3, lower = -1, upper = 1;
  const graph = s('svg', { class: 'viz', viewBox: '0 0 560 265', role: 'img', 'aria-label': 'נקודות הסדרה ושני קווי החסם' });
  const formula = h('div'), result = h('div', { role: 'status' }), pair = h('div', { role: 'status' }), info = h('p', { class: 'note' });
  const endControl = slider('מספר איברים', 4, 24, 1, end, v => {
    end = v;
    pairControl.input.max = v - 1;
    if (n >= end) { pairControl.input.value = end - 1; pairControl.input.dispatchEvent(new Event('input')); } else draw();
  });
  const pairControl = slider('אינדקס להשוואת שכנים', 1, end - 1, 1, n, v => { n = v; draw(); });
  const lowControl = slider('חסם תחתון לבדיקה', -5, 1, 0.25, lower, v => { lower = v; draw(); });
  const highControl = slider('חסם עליון לבדיקה', -1, 12, 0.25, upper, v => { upper = v; draw(); });
  const select = h('select', { class: 'inp', 'aria-label': 'סדרה', onchange: () => { model = SEQUENCE_MODELS[+select.value]; draw(); } },
    SEQUENCE_MODELS.map((x, i) => h('option', { value: i }, x.label)));
  function draw() {
    const points = sequenceWindow(model, end, lower, upper);
    const displayed = [...points.map(p => p.value), lower, upper];
    const lo = Math.min(...displayed), hi = Math.max(...displayed), pad = Math.max((hi - lo) * 0.12, 0.1);
    const X = i => 45 + (i - 1) / (end - 1) * 475;
    const Y = v => 227 - (v - lo + pad) / (hi - lo + 2 * pad) * 202;
    const line = (v, color) => s('line', { x1: 37, x2: 525, y1: Y(v), y2: Y(v), stroke: color, 'stroke-dasharray': '6 4' });
    graph.replaceChildren(
      s('line', { x1: 37, y1: 233, x2: 525, y2: 233, stroke: 'var(--dim)' }),
      line(lower, 'var(--acc)'), line(upper, 'var(--bad)'),
      ...points.map(p => s('circle', { cx: X(p.n), cy: Y(p.value), r: p.n === n || p.n === n + 1 ? 6 : 3.5,
        fill: p.inside ? 'var(--ok)' : 'var(--bad)' })),
      ...[1, end].map(i => s('text', { x: X(i), y: 254, 'text-anchor': 'middle', fill: 'var(--dim)' }, ltr(i))));
    const bad = points.find(p => !p.inside);
    formula.replaceChildren(M(model.formula));
    result.replaceChildren(lower > upper ? 'החסם התחתון שנבחר גדול מהעליון.' :
      bad ? h('span', {}, 'נמצאה נקודה מחוץ לטווח, באינדקס ', ltr(bad.n), '.') : 'כל הנקודות המוצגות בתוך הטווח. חסם לכל הסדרה דורש הצדקה לכל אינדקס.');
    const current = model.at(n), next = model.at(n + 1), diff = next - current;
    const sign = diff > 0 ? '>' : diff < 0 ? '<' : '=';
    pair.replaceChildren(h('p', {}, 'השכנים המסומנים. אם הבא גדול מהנוכחי, יש עלייה במעבר הזה.'),
      M(r`a_{${n + 1}}${sign}a_{${n}},\qquad a_{${n + 1}}-a_{${n}}${Number.isInteger(diff) ? '=' : '\\approx'}${+diff.toPrecision(4)}`));
    info.textContent = model.note;
  }
  draw();
  return h('section', { 'data-u02-lab': 'bounds' }, title('גרף סדרה, חסמים ושכנים'),
    R('נסו להזיז את שני קווי החסם ולסמן שני איברים שכנים. מצאו באיזה מעבר הסדרה שיורדת ואז עולה מחליפה כיוון.', 'p'),
    h('div', { class: 'row' }, select), formula, endControl.el, lowControl.el, highControl.el, graph, result, info, pairControl.el, pair);
}

function countLab() {
  let start = 0, end = 3;
  const output = h('div', { role: 'status' });
  const first = slider('מעריך ראשון', 0, 8, 1, start, v => {
    start = v; last.input.min = v;
    if (end < v) { last.input.value = v; last.input.dispatchEvent(new Event('input')); } else draw();
  });
  const last = slider('מעריך אחרון', start, 10, 1, end, v => { end = v; draw(); });
  function draw() {
    const { terms, count, sum } = geometricWindow(start, end);
    output.replaceChildren(M(r`${end}-${start}+1=${count},\qquad S=${sum}`),
      h('ul', { class: 'row' }, terms.map(({ k, value }) => h('li', { class: 'card' }, R(r`\(2\cdot3^{${k}}=${value}\)`)))));
  }
  draw();
  return h('section', { 'data-u02-lab': 'count' }, title('סופרים מחוברים בסכום הנדסי'),
    R('שמרו על אותו מעריך אחרון. נסו להתחיל באפס, ואז באחת. לכל מחובר יש כרטיס משלו.', 'p'),
    first.el, last.el, output);
}

export function page(app, tab, arg) {
  const cur = TABS.some(([id]) => id === tab) ? tab : 'summary';
  app.append(h('h1', {}, 'סדרות, חסימות ומונוטוניות'), tabsNav('#/u02', TABS, cur));
  const pages = { summary: theory, tools, board: () => boardPage(SEQUENCE_BOARDS, '#/u02/board', arg,
    'פתרו צעד אחד בכל פעם. ״פרק את האלגברה״ מציג את שורות הביניים. ״נסה לבד״ מציג שאלה ורמזים.'), lab: () => h('div', {}, boundLab(), countLab()) };
  app.append(pages[cur]());
  return 'יחידה 02 · ' + TABS.find(([id]) => id === cur)[1];
}
