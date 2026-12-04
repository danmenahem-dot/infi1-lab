/* אזור "אלגברה שאינפי מניח שאתה יודע" — שברים: הסבר לכל מיומנות ו־10 תרגילים בלוח החי. */
import { h, R, rich, richTask, tabsNav } from '../ui.js';
import { liveBoard } from '../board.js';
import { FRACTIONS } from '../data/fractions.js';

const r = String.raw;
export const TABS = [['learn', 'הסבר'], ['board', 'לוח חי: 10 תרגילים']];

// לכל מיומנות: דוגמה מספרית, למה הכלל נכון, הכללה, דוגמה מאינפי, טעויות, תרגול
const SKILLS = [
  {
    name: 'צמצום שברים',
    num: r`\(\frac{12}{18}=\frac{2\cdot6}{3\cdot6}=\frac23\). בדיקה: \(\frac{12}{18}\) וגם \(\frac23\) הם אותו מספר, \(0.666\dots\)`,
    why: r`\(\frac{2\cdot6}{3\cdot6}=\frac23\cdot\frac66=\frac23\cdot1\). צמצום הוא מחיקה של כפל ב־1. לכן מותר למחוק רק דבר שמוכפל בכל המונה ובכל המכנה, ורק אם הוא שונה מ־0.`,
    gen: r`\(\frac{a\cdot c}{b\cdot c}=\frac ab\) כאשר \(b\neq0,\ c\neq0\).`,
    infi: r`\(\lim_{x\to3}\frac{x^2-9}{x-3}\): לא מוחקים \(x\) ו־3. מפרקים \(x^2-9=(x-3)(x+3)\), ורק אז מצמצמים את הגורם \(x-3\), שהוא שונה מ־0 כי \(x\neq3\) בגבול.`,
    traps: [r`\(\frac{a+b}{b}\neq a\). הציבו \(a=1,b=2\): \(\frac32\neq1\).`, r`\(\frac{x^2+4}{x^2}\neq4\): \(x^2\) הוא מחובר במונה, לא גורם.`, 'אחרי צמצום שומרים את התנאים של הביטוי המקורי.'],
    ex: [0, 1, 2],
  },
  {
    name: 'חיבור וחיסור במכנה משותף',
    num: r`\(\frac14+\frac14=\frac24\): רבע ועוד רבע הם שני רבעים. המכנה אומר "מה גודל החלק", ולכן הוא לא מתחבר.`,
    why: r`כדי לחבר צריך חלקים באותו גודל. הרחבה \(\frac ab=\frac{ac}{bc}\) לא משנה את הערך (כפל בגורם \(\frac cc=1\)), ומאפשרת להביא את שני השברים לאותו גודל חלק.`,
    gen: r`\(\frac ab+\frac cd=\frac{ad+cb}{bd}\) כאשר \(b,d\neq0\). עם המכנה המשותף הקטן החישוב קצר יותר.`,
    infi: r`בבדיקת מונוטוניות: \(a_{n+1}-a_n=\frac1{n+1}-\frac1n=\frac{n-(n+1)}{n(n+1)}=\frac{-1}{n(n+1)}<0\), ולכן \(\frac1n\) יורדת.`,
    traps: [r`\(\frac12+\frac13\neq\frac25\): חיברתם גם מכנים.`, r`\(\frac{9}{4}+\frac94=\frac{18}{4}=\frac92\), ולא \(\frac{18}{8}\).`, 'בחיסור, המונה השני בסוגריים: \\(\\frac{a}{c}-\\frac{b+1}{c}=\\frac{a-b-1}{c}\\).'],
    ex: [3, 4, 5, 6],
  },
  {
    name: 'חילוק שבר בשבר',
    num: r`\(\frac34\div\frac25\): כמה פעמים \(\frac25\) נכנס בתוך \(\frac34\)? התשובה \(\frac{15}8\), קצת פחות מ־2. בדיקה: \(\frac25\cdot\frac{15}8=\frac{30}{40}=\frac34\).`,
    why: r`חילוק בגורם \(b\) הוא כפל במספר שמבטל את \(b\): \(\frac52\cdot\frac25=1\). כופלים את המונה ואת המכנה של \(\frac{3/4}{2/5}\) בגורם \(\frac52\), והמכנה הופך ל־1.`,
    gen: r`\(\frac ab\div\frac cd=\frac ab\cdot\frac dc\) כאשר \(b,c,d\neq0\).`,
    infi: r`בכלל המנה: \(\frac{a_{n+1}}{a_n}=\frac{5^{n+1}}{(n+1)!}\div\frac{5^n}{n!}=\frac{5^{n+1}}{(n+1)!}\cdot\frac{n!}{5^n}=\frac5{n+1}\).`,
    traps: [r`כפל במחלק במקום בהופכי שלו: \(\frac34\div\frac25\neq\frac34\cdot\frac25\).`, 'הופכים רק את המחלק (השבר השני).', r`כשמחלקים מספר חיובי במספר בין 0 ל־1, התוצאה גדלה. אם יצא פחות מהמחולק, כנראה יש טעות.`],
    ex: [7, 8],
  },
  {
    name: 'שברים מורכבים',
    num: r`\(\frac{1+\frac12}{\frac34}\): כופלים מונה ומכנה ב־4, המכנה המשותף של \(\frac12\) וגם \(\frac34\): \(\frac{4+2}{3}=2\).`,
    why: r`כפל המונה והמכנה באותו מספר שונה מ־0 לא משנה את השבר. בוחרים מספר שמבטל את כל המכנים הפנימיים בבת אחת.`,
    gen: r`\(\frac{A}{B}=\frac{A\cdot m}{B\cdot m}\), כאשר \(m\) הוא המכנה המשותף של כל השברים הפנימיים.`,
    infi: r`\(\frac{1+\frac1n}{1-\frac1{n^2}}\) נוצר אחרי חילוק בחזקה המובילה. כפל בגורם \(n^2\) מחזיר שבר פשוט \(\frac{n}{n-1}\).`,
    traps: [r`חוק הפילוג: \(n^2\left(1+\frac1n\right)=n^2+n\), לא \(n^2+1\).`, 'כופלים את המונה <b>ואת</b> המכנה.'],
    ex: [9],
  },
];

function learn() {
  return h('div', {},
    R('שברים הם המקום שבו רוב החישובים באינפי נתקעים: חילוק בחזקה המובילה, כפל בצמוד, כלל המנה ובדיקת מונוטוניות הם כולם פעולות בשברים. לכל מיומנות כאן יש דוגמה מספרית, הסבר למה הכלל נכון, הכללה, דוגמה מאינפי וטעויות נפוצות.', 'p'),
    SKILLS.map(sk => h('section', { class: 'card' },
      h('h2', { style: { marginTop: 0 } }, sk.name),
      h('div', { class: 'intu', html: rich('<b>דוגמה מספרית</b>' + sk.num) }),
      h('div', { class: 'defn', html: rich('<b>למה זה נכון</b>' + sk.why) }),
      h('div', { class: 'thm', html: rich('<b>הכלל</b>' + sk.gen) }),
      h('div', { class: 'intu', html: rich('<b>איפה זה באינפי</b>' + sk.infi) }),
      h('div', { class: 'trap' }, h('b', {}, 'טעויות נפוצות'), h('ul', {}, sk.traps.map(t => h('li', { html: rich(t) })))),
      h('div', { class: 'row' }, h('span', { class: 'note' }, 'תרגול בלוח החי:'), sk.ex.map(i => h('a', { class: 'btn small', href: `#/alg/fractions/board/${i + 1}` }, `תרגיל ${i + 1}`))))),
    h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/u03/board' }, 'חזרה ללוח של יחידה 03')));
}

function board(arg) {
  const i = Math.max(0, Math.min(FRACTIONS.length - 1, (parseInt(arg, 10) || 1) - 1));
  const ex = FRACTIONS[i];
  return h('div', {},
    h('div', { class: 'row' }, FRACTIONS.map((x, k) => h('a', { class: 'btn small', href: `#/alg/fractions/board/${k + 1}`, style: k === i ? { borderColor: 'var(--acc)' } : null, title: x.title }, String(k + 1)))),
    h('div', { class: 'sheet' },
      h('div', { class: 'note' }, `${ex.skill} · רמה ${ex.level} מתוך 5`),
      h('span', { class: 'qnum' }, `תרגיל ${i + 1}.`), h('span', { class: 'task', html: richTask(ex.task) })),
    liveBoard(ex),
    h('div', { class: 'row' }, i < FRACTIONS.length - 1 ? h('a', { class: 'btn primary', href: `#/alg/fractions/board/${i + 2}` }, 'לתרגיל הבא') : null));
}

export function page(app, tab, arg) {
  const cur = TABS.some(t => t[0] === tab) ? tab : 'learn';
  app.append(h('div', { class: 'note' }, h('a', { href: '#/alg' }, 'אלגברה שאינפי מניח שאתה יודע')), h('h1', {}, 'שברים'), tabsNav('#/alg/fractions', TABS, cur));
  app.append(cur === 'learn' ? learn() : board(arg));
  return 'שברים: ' + TABS.find(t => t[0] === cur)[1];
}
