/* תקן הסימון, שלב ב, יחידה 06: מסגרת לתשובה, חצי פילוג ומלכודות בחד־חד־ערכיות, מונוטוניות והופכיות */
import { registerStageB } from './ink-stage-b.js';

const r = String.raw;
const frameOnly = ['i1', 'i2', 'i7', 'i10', 'i11', 'i12', 'ext-1', 'ext-2', 'ext-4', 'ext-5'];
const only = Object.fromEntries(frameOnly.map(id => [`u06-${id}`, ({ answer }) => answer()]));

// פתיחת מינוס לפני סוגריים: חץ מהמינוס לכל מחובר בשורת הכלל
const minusArrows = ({ step, distribute }) => distribute(3, '-', [['A'], ['B'], ['C']], { line: step(3).expand[0], onBoard: true });
const increasing = (extra = () => {}) => tools => { minusArrows(tools); extra(tools); tools.answer(r`f(x_2)>f(x_1)`); };
// כפל בהצלבה: חץ מהסוגריים הראשונים לשני המחוברים שבסוגריים השניים
const crossArrows = ({ step, distribute }, group) => distribute(3, '(A+B)', [['C'], ['D']], { line: step(3).expand[0], onBoard: true, group });
const crossTrap = (left, right) => ({ tex: `${left}=${right}`, bad: left.match(/\)(\(.+\))$/)[1],
  why: r`בכפל בהצלבה כל מונה מוכפל במכנה של השבר השני, ולא במכנה שלו. למשל \(\frac12=\frac24\), אבל \(1\cdot2\ne2\cdot4\).`,
  check: () => 1 * 2 !== 2 * 4, at: 0 });
// זוג אחד עם פלטים שונים אינו מוכיח חד־חד־ערכיות
const onePair = (f, a, b, counter) => ({ answer, trap }) => {
  trap(1, { tex: r`f(${a})\ne f(${b})\ \Rightarrow\ \forall x_1\ne x_2:\ f(x_1)\ne f(x_2)`, bad: r`\forall x_1\ne x_2:\ f(x_1)\ne f(x_2)`,
    why: r`זוג אחד עם פלטים שונים אינו מוכיח חד־חד־ערכיות. כדי להפריך מספיק זוג אחד עם פלטים שווים: \(${counter}\).`,
    check: () => f(a) !== f(b), at: 0 });
  answer();
};
// מכפלה מעורבת יכולה להיות שלילית
const mixedProduct = ({ answer, trap }) => {
  trap(4, { tex: r`x_1x_2\ge0\ \Rightarrow\ x_1^2+x_1x_2+x_2^2\ge0`, bad: r`x_1x_2\ge0`,
    why: r`המכפלה \(x_1x_2\) שלילית כשלמספרים סימנים שונים: בהצבת \(x_1=-1\) ו־ \(x_2=1\) מתקבל \(-1\). לכן משלימים לריבוע ולא מסתמכים על הסימן של כל מחובר.`,
    check: () => -1 * 1 < 0, at: 0 });
  answer(r`f(x_2)-f(x_1)>0`);
};

const edits = {
  ...only,
  'u06-i3': increasing(),
  'u06-i4': increasing(),
  'u06-i13': increasing(),
  'u06-i5': increasing(({ trap }) => trap(3, {
    tex: r`(x_2^2+5x_2-3)-(x_1^2+5x_1-3)=x_2^2-x_1^2+5(x_2-x_1)-6`, bad: '-6',
    why: r`המינוס לפני הסוגריים הופך גם את \(-3\) ל־ \(+3\), ולכן הקבועים מתבטלים. בהצבת \(x_1=x_2=0\) הצד השמאלי הוא \(0\), ואילו הימני \(-6\).`,
    check: t => (t * t + 5 * t - 3) - (t * t + 5 * t - 3) !== -6, at: 0 })),
  'u06-i14': increasing(({ trap }) => trap(5, {
    tex: r`x_2+x_1+4>4`, bad: '>4',
    why: r`כאן הקלטים יכולים להיות שליליים. בהצבת \(x_1=-2\) ו־ \(x_2=-1\) מתקבל \(-1-2+4=1\), שאינו גדול מ־ \(4\). הנימוק הנכון: \(x_1\ge-2\) ו־ \(x_2>-2\), ולכן הסכום חיובי.`,
    check: () => -1 - 2 + 4 <= 4, at: 0 })),
  'u06-i6': tools => {
    crossArrows(tools, 'product');
    tools.trap(2, crossTrap('(2x_1+3)(x_1-1)', '(2x_2+3)(x_2-1)'));
    tools.answer('@same-input', { replace: true });
  },
  'u06-i16': tools => {
    crossArrows(tools, 'product');
    tools.trap(4, { tex: r`12x_1-2x_2=12x_2-2x_1\ \Rightarrow\ 10x_1=10x_2`, bad: '10x_1=10x_2',
      why: r`בהעברת \(-2x_1\) לאגף שמאל הוא הופך ל־ \(+2x_1\), ולכן המקדם הוא \(12+2=14\) ולא \(12-2=10\). בהצבת \(x_1=1\) ו־ \(x_2=0\) מתקבל \(14\ne0\), ולא \(10\ne0\).`,
      check: () => 12 + 2 !== 10, at: 0 });
    tools.answer('@same-input', { replace: true });
  },
  'u06-i17': tools => {
    crossArrows(tools, 'product');
    tools.trap(2, crossTrap('(5x_1+1)(2x_1-3)', '(5x_2+1)(2x_2-3)'));
    tools.answer('@same-input', { replace: true });
  },
  'u06-i8': ({ step, answer, trap, distribute }) => {
    step(3).expand.unshift({ tex: r`-(x_2^3+x_2)=-x_2^3-x_2` });
    distribute(3, '-', [['x_2^3'], ['x_2', 1]], { line: step(3).expand[0], onBoard: true });
    trap(4, { tex: r`(x_1^3-x_2^3)+(x_1-x_2)=(x_1-x_2)(x_1^2+x_1x_2+x_2^2)`, bad: r`(x_1^2+x_1x_2+x_2^2)`,
      why: r`גם \(x_1-x_2=(x_1-x_2)\cdot1\) תורם לגורם המשותף, ולכן בסוגריים נוסף \(+1\). בהצבת \(x_1=1\) ו־ \(x_2=0\) הצד השמאלי הוא \(2\), ואילו הימני \(1\).`,
      check: () => (1 - 0) + (1 - 0) !== 1 * 1, at: 0 });
    answer('x_1=x_2');
  },
  'u06-i9': onePair(x => x ** 3 - 2 * x, 1, 2, r`f(0)=f(\sqrt2)=0`),
  'u06-i15': onePair(x => x * x + 4 * x, 0, 1, r`f(-3)=f(-1)=-3`),
  'u06-i19': onePair(x => x ** 3 - 4 * x, 1, 3, r`f(0)=f(2)=0`),
  'u06-i20': onePair(x => x ** 3 - 9 * x, 1, 2, r`f(0)=f(3)=0`),
  'u06-i22': onePair(x => x ** 4 + 2, 1, 2, r`f(-1)=f(1)=3`),
  'u06-i18': mixedProduct,
  'u06-i21': mixedProduct,
  'u06-i23': ({ answer, trap }) => {
    trap(1, { tex: r`x_1<x_2\ \Rightarrow\ x_1^4<x_2^4`, bad: 'x_1^4<x_2^4',
      why: r`זה נכון רק כששני המספרים אי־שליליים. בהצבת \(x_1=-2\) ו־ \(x_2=1\) מתקבל \(16>1\).`,
      check: () => (-2) ** 4 > 1, at: 0 });
    answer();
  },
  'u06-ext-3': ({ answer }) => answer('@proved-injective', { replace: true }),
  'u06-ext-6': ({ answer, trap }) => {
    trap(4, { tex: r`(g\circ f)(x)=\sqrt{x-2}`, bad: r`\sqrt{x-2}`,
      why: r`ב־ \(g\circ f\) מפעילים קודם את \(f\), כלומר את השורש, ורק אחר כך מחסרים \(2\). בהצבת \(x=4\) מתקבל \(g(f(4))=\sqrt4-2=0\), ואילו \(\sqrt{4-2}=\sqrt2\).`,
      check: x => Math.sqrt(x) - 2 !== Math.sqrt(x - 2), at: 4 });
    answer();
  },
  'u06-ext-7': ({ step, answer, trap, distribute }) => {
    distribute(2, 'y', [['x'], ['3']], { line: step(2).expand[0], onBoard: true });
    trap(3, { tex: r`yx-3y=2x+1\ \Rightarrow\ (y-2)x=1-3y`, bad: '1-3y',
      why: r`\(-3y\) עובר לאגף ימין כ־ \(+3y\). בהצבת \(x=4\) מתקבל \(y=f(4)=9\), ואז \((9-2)\cdot4=28=3\cdot9+1\), ואילו \(1-27=-26\).`,
      check: () => (9 - 2) * 4 !== 1 - 27, at: 0 });
    answer();
  },
  'u06-ext-8': ({ answer, trap }) => {
    trap(6, { tex: r`x=2-\sqrt{y+4}`, bad: r`2-\sqrt{y+4}`,
      why: r`בתחום \(x\ge2\) הקלט אינו קטן מ־ \(2\), ולכן הסימן מינוס נפסל. בהצבת \(y=5\) מתקבל \(2-3=-1\), ו־ \(-1\notin[2,\infty)\).`,
      check: y => 2 - Math.sqrt(y + 4) < 2, at: 5 });
    answer();
  },
  'u06-ext-9': ({ answer, trap }) => {
    trap(4, { tex: r`f^{-1}(y)=\frac{\ln y}{\ln(1-y)}`, bad: r`\frac{\ln y}{\ln(1-y)}`,
      why: r`לוגריתם של מנה הוא הפרש לוגריתמים: \(\ln\frac ab=\ln a-\ln b\). בהצבת \(y=\frac12\) מתקבל \(\ln1=0\), ואילו \(\frac{\ln0.5}{\ln0.5}=1\).`,
      check: y => Math.log(y / (1 - y)) !== Math.log(y) / Math.log(1 - y), at: 0.5 });
    answer();
  },
  'u06-ext-10': ({ answer, trap }) => {
    trap(3, { tex: r`z\in Z\quad\Rightarrow\quad\exists x\in X:\ f(x)=z`, bad: 'f(x)=z',
      why: r`\(f\) מחזירה איברים של \(Y\), ולא של \(Z\). דוגמה: \(f(x)=x\) ו־ \(g(y)=2y\). עבור \(z=2\) השורה נותנת \(x=2\), אבל \(g(f(2))=4\ne2\).`,
      check: () => 2 * 2 !== 2, at: 0 });
    answer();
  },
};

// שורות הפתיחה שעוד לא סומנו: ההנחה או ההצבה שעליה נשען ההמשך
const condition = { tone: 'condition' }, focus = { tone: 'focus' };
const givens = {
  'u06-i1': ({ mark }) => mark(1, 'f(x_1)=f(x_2)', 'equal-outputs', 'under', condition),
  'u06-i10': ({ mark }) => mark(1, 'f(x_1)=f(x_2)', 'equal-outputs', 'under', condition),
  'u06-i8': ({ mark }) => mark(1, 'f(x_1)=f(x_2)', 'equal-outputs', 'under', condition),
  'u06-ext-4': ({ mark }) => mark(1, r`x^2+1\ge1>0`, 'denominator-positive', 'under', condition),
  'u06-i18': ({ mark }) => mark(1, r`(x_1^3+2x_1)`, 'subtracted-output', 'under', focus),
  'u06-i21': ({ mark }) => mark(1, r`(x_1^3+5x_1-2)`, 'subtracted-output', 'under', focus),
};
const ordered = { 'u06-i3': '', 'u06-i4': r`(x_1^2+2x_1)`, 'u06-i5': r`(x_1^2+5x_1-3)`, 'u06-i13': r`(x_1^2+4x_1)`, 'u06-i14': r`(x_1^2+4x_1)` };
for (const [id, subtracted] of Object.entries(ordered)) givens[id] = ({ mark }) => {
  mark(1, 'x_1<x_2', 'assumed-order', 'under', condition);
  if (subtracted) mark(2, subtracted, 'subtracted-output', 'under', focus);
};

registerStageB(Object.fromEntries(Object.entries(edits).map(([id, edit]) =>
  [id, givens[id] ? tools => { givens[id](tools); edit(tools); } : edit])));
