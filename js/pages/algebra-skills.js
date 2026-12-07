/* אזור האלגברה · המיומנויות שהתגלו כקשות בלמידה האישית: הסבר קצר עם דוגמה מספרית, ולוח חי לכל מיומנות. */
import { h, R, rich, tabsNav } from '../ui.js';
import { boardPage } from './shared.js';
import { ALGEBRA_SKILLS } from '../data/algebra-skills.js';

const r = String.raw;
const TABS = [['learn', 'הסבר'], ['board', 'לוח חי']];

// board: מספרי הלוחות כאן; fractions: לוחות השברים הקיימים
const CARDS = [
  { name: 'חוק הפילוג', num: r`\(3(2+5)=3\cdot7=21\), וגם \(3\cdot2+3\cdot5=6+15=21\). שתי מכפלות, לא אחת.`,
    rule: r`\(a(b+c+d)=ab+ac+ad\): מספר המכפלות שווה למספר המחוברים בסוגריים.`,
    trap: r`\(3(x^2-2x+4)\ne3x^2-6x+4\): שכחו להכפיל את האיבר החופשי. בהצבת \(x=0\): \(12\ne4\).`, board: [1] },
  { name: 'כפל מקוצר', num: r`\((5-1)^2=16\), אבל \(5^2-1^2=24\). ההפרש, \(8\), הוא בדיוק \(2\cdot5\cdot1\): האיבר האמצעי.`,
    rule: r`\((a-b)^2=a^2-2ab+b^2\). האיבר האמצעי בא משתי המכפלות המעורבות.`,
    trap: r`\((3x-1)^2\ne9x^2+1\). אסור להעלות כל איבר בריבוע בנפרד.`, board: [2] },
  { name: 'הוצאת מינוס', num: r`\(5-8=-3\) ו־ \(8-5=3\): החלפת הסדר הפכה את הסימן.`,
    rule: r`\(A-B=-(B-A)\), ובפרט \(x_2-x_1=-(x_1-x_2)\).`,
    trap: r`\(3-x\ne-(3-x)\): מוסיפים מינוס רק יחד עם החלפת הסדר.`, board: [3, 4] },
  { name: 'השלמה לריבוע', num: r`\(x^2-4x+5\): חצי מ־ \(-4\) הוא \(-2\), ובריבוע \(4\). מוסיפים ומחסירים \(4\), והערך לא משתנה.`,
    rule: r`\(x^2+bx+c=\big(x+\tfrac b2\big)^2+c-\tfrac{b^2}{4}\)`,
    trap: r`שוכחים לחסר את מה שהוספנו: \(x^2-4x+5\ne(x-2)^2+5\).`, board: [5] },
  { name: 'סכום ריבועים', num: r`\(a=1,\ b=-1\): \(ab=-1<0\), ובכל זאת \(a^2+ab+b^2=1\ge0\). צריך הוכחה ולא סימן של כל מחובר.`,
    rule: r`\(a^2\pm ab+b^2=\dfrac{(a\pm b)^2+a^2+b^2}{2}\)`,
    trap: r`\(ab\) יכול להיות שלילי, ולכן ״כל המחוברים חיוביים״ אינו נימוק.`, board: [6] },
  { name: 'צמצום שברים', num: r`\(\frac{2\cdot6}{3\cdot6}=\frac23\), אבל \(\frac{2+6}{3+6}=\frac89\ne\frac23\).`,
    rule: r`מצמצמים רק <b>גורם</b> שמכפיל את כל המונה ואת כל המכנה, ושונה מאפס.`,
    trap: r`\(\frac{x^2+4}{x^2}\ne4\): \(x^2\) הוא מחובר במונה, לא גורם.`, fractions: [2, 3] },
  { name: 'שורש וערך מוחלט', num: r`\(\sqrt{(-3)^2}=\sqrt9=3\), לא \(-3\).`,
    rule: r`\(\sqrt{x^2}=|x|\). מסירים את הערך המוחלט לפי הסימן של מה שבתוכו, בכל תחום בנפרד.`,
    trap: r`\(\sqrt{x^2}=x\) נכון רק כאשר \(x\ge0\).`, board: [7] },
];

function learn() {
  return h('div', {},
    R('אלו המקומות שבהם האלגברה עצרה אותי בפועל. בכל כרטיס: דוגמה מספרית, הכלל והטעות הנפוצה, ואחר כך לוח שבו רואים כל מהלך עם חצים וסימונים.', 'p'),
    CARDS.map(c => h('section', { class: 'card' },
      h('h2', { style: { marginTop: 0 } }, c.name),
      h('div', { class: 'intu', html: rich('<b>דוגמה מספרית</b> ' + c.num) }),
      h('div', { class: 'thm', html: rich('<b>הכלל</b> ' + c.rule) }),
      h('div', { class: 'trap', html: rich('<b>הטעות הנפוצה</b> ' + c.trap) }),
      h('div', { class: 'row' }, h('span', { class: 'note' }, 'בלוח החי:'),
        (c.board || []).map(n => h('a', { class: 'btn small', href: `#/alg/skills/board/${n}` }, `לוח ${n}`)),
        (c.fractions || []).map(n => h('a', { class: 'btn small', href: `#/alg/fractions/board/${n}` }, `שברים ${n}`))))));
}

export function page(app, tab, arg) {
  const cur = TABS.some(t => t[0] === tab) ? tab : 'learn';
  app.append(h('div', { class: 'note' }, h('a', { href: '#/alg' }, 'אלגברה שאינפי מניח שאתה יודע')), h('h1', {}, 'מיומנויות שהתגלו כקשות'), tabsNav('#/alg/skills', TABS, cur));
  app.append(cur === 'learn' ? learn() : boardPage(ALGEBRA_SKILLS, '#/alg/skills/board', arg, 'כל צעד מציג את המהלך על הלוח. ״נסה לבד״ מבקש ממך את השורה הבאה.'));
  return 'מיומנויות אלגבריות: ' + TABS.find(t => t[0] === cur)[1];
}
