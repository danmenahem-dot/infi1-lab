/* תקן הסימון, שלב ב, יחידה 05: מסגרת לתשובה ומלכודות בתחום ובתמונה */
import { registerStageB } from './ink-stage-b.js';

const r = String.raw;
const ids = ['d1', 'd2', 'd3', 'd4', 'd5', 'd10', 'd11', 'd12', 'd14', 'i1', 'i2', 'i3', 'i4', 'i5', 'i10', 'i11', 'i12', 'i13'];
const only = Object.fromEntries(ids.map(id => [`u05-${id}`, ({ answer }) => answer()]));
const withTrap = (n, line) => ({ answer, trap }) => { trap(n, line); answer(); };

// שכחת נקודה שבה המכנה מתאפס
const zeroDenominator = (n, wrong, x, value) => withTrap(n, { tex: r`D=${wrong}`, bad: wrong,
  why: r`המכנה מתאפס ב־ \(x=${x}\), ושם הביטוי \(${value}\) אינו מוגדר. לכן \(${x}\notin D\).`,
  check: t => t - x === 0, at: x });
// לוגריתם אי־שלילי דורש ארגומנט לפחות 1, לא רק אי־שלילי
const logAtLeastOne = (c, x) => withTrap(3, { tex: r`\ln\left(x^2-${c}\right)\ge0\iff x^2-${c}\ge0`, bad: r`x^2-${c}\ge0`,
  why: r`\(\ln t\ge0\) בדיוק כש־ \(t\ge1\), כי \(\ln1=0\). בהצבת \(x=${x}\) מתקבל \(x^2-${c}=${+(x * x - c).toFixed(2)}\), שאינו שלילי, אבל הלוגריתם שלו שלילי.`,
  check: t => t * t - c >= 0 && Math.log(t * t - c) < 0, at: x });
// ערך שאינו מתקבל בפונקציה רציונלית
const missedValue = (value, show, equation) => withTrap(6, { tex: r`\mathrm{Im}(f)=\mathbb R`, bad: r`\mathbb R`,
  why: r`הערך \(y=${show}\) אינו מתקבל: המשוואה \(f(x)=${show}\) מובילה ל־ \(${equation}\), שאין לה פתרון.`,
  check: y => y === value, at: value });
// תמונה לפי ערכי הקצוות, כשהקודקוד בתוך הקטע
const vertexInside = (wrong, vertex, low, compare) => withTrap(6, { tex: r`\mathrm{Im}(f)=${wrong}`, bad: wrong,
  why: r`הפונקציה אינה מונוטונית בקטע: \(0\) שייך לתחום, ו־ \(f(0)=${vertex}\). לכן גם \(${vertex}\) בתמונה, ${compare}.`,
  check: y => y < low, at: vertex });

registerStageB({
  ...only,
  'u05-d6': zeroDenominator(5, r`[2,\infty)`, 5, r`\frac{\sqrt3}{0}`),
  'u05-d13': zeroDenominator(5, r`[-3,\infty)`, 2, r`\frac{\sqrt5}{0}`),
  'u05-d7': withTrap(1, { tex: r`x^2-16>0`, bad: '>0',
    why: r`שורש שלישי מוגדר גם למספר שלילי, למשל \(\sqrt[3]{-8}=-2\). רק המכנה אסור להתאפס. בהצבת \(x=0\) הביטוי \(\frac1{\sqrt[3]{-16}}\) מוגדר, אף ש־ \(0^2-16<0\).`,
    check: x => x * x - 16 < 0 && Math.cbrt(x * x - 16) !== 0, at: 0 }),
  'u05-d8': withTrap(2, { tex: r`x^2>25\iff x>5`, bad: 'x>5',
    why: r`גם מספרים שליליים שערכם המוחלט גדול מ־ \(5\) מקיימים זאת. בהצבת \(x=-6\) מתקבל \(36-25=11>0\), ולכן \(-6\in D\).`,
    check: x => x * x - 25 > 0 && !(x > 5), at: -6 }),
  'u05-d9': logAtLeastOne(3, 1.8),
  'u05-d15': logAtLeastOne(8, 2.9),
  'u05-d16': withTrap(2, { tex: r`\ln\left(x^2-8\right)\ge0`, bad: r`\ge0`,
    why: r`השורש נמצא במכנה, ולכן הוא חייב להיות שונה מ־ \(0\). בהצבת \(x=3\) מתקבל \(\ln(9-8)=\ln1=0\), והמכנה מתאפס.`,
    check: x => Math.log(x * x - 8) === 0, at: 3 }),
  'u05-d17': withTrap(5, { tex: r`6-x\ge0`, bad: r`\ge0`,
    why: r`השורש נמצא במכנה, ולכן צריך \(6-x>0\) ולא רק \(6-x\ge0\). בהצבת \(x=6\) המכנה הוא \(\sqrt0=0\).`,
    check: x => Math.sqrt(6 - x) === 0, at: 6 }),
  'u05-i6': missedValue(1, '1', 'x+1=x-2'),
  'u05-i7': missedValue(3, '3', '3x+2=3x-12'),
  'u05-i14': missedValue(2.5, r`\frac52`, r`5x-1=5x+\frac{15}2`),
  'u05-i8': withTrap(6, { tex: r`\mathrm{Im}(f)=[-4,\infty)`, bad: r`[-4,\infty)`,
    why: r`התחום מוגבל ל־ \([1,3]\), ולכן \(x^2\le9\) ו־ \(y\le5\). למשל \(y=-4\) דורש \(x=0\), ו־ \(0\notin[1,3]\).`,
    check: y => !(Math.sqrt(y + 4) >= 1 && Math.sqrt(y + 4) <= 3), at: -4 }),
  'u05-i9': vertexInside(r`[0,5]`, -4, 0, r`אף שהוא קטן מ־ \(f(-2)=0\)`),
  'u05-i17': vertexInside(r`[-1,7]`, -2, -1, r`אף שהוא קטן מ־ \(f(1)=-1\)`),
  'u05-i18': vertexInside(r`(4,9)`, 0, 4, r`אף שהוא קטן מ־ \(f(-2)=4\)`),
  'u05-i15': withTrap(6, { tex: r`\mathrm{Im}(f)=\mathbb R\setminus\{2\}`, bad: r`\mathbb R\setminus\{2\}`,
    why: r`הפונקציה קבועה בתחום: \(\frac{2(x-2)}{x-2}=2\) לכל \(x\ne2\). למשל \(f(3)=\frac21=2\), ולכן \(2\) הוא הערך היחיד שמתקבל.`,
    check: x => (2 * x - 4) / (x - 2) === 2, at: 3 }),
  'u05-i16': withTrap(5, { tex: r`\mathrm{Im}(f)=[0,9]`, bad: '[0,9]',
    why: r`\(f\) הוא שורש של \(9-x^2\), ולכן \(f(x)\le\sqrt9=3\). למשל \(y=9\) אינו מתקבל: \(\sqrt{9-x^2}=9\) דורש \(x^2=-72\).`,
    check: y => 9 - y * y < 0, at: 9 }),
  'u05-i19': withTrap(4, { tex: r`2\le\frac1y\le5\iff\frac12\le y\le\frac15`, bad: r`\frac12\le y\le\frac15`,
    why: r`מעבר להופכי של מספרים חיוביים הופך את סדר אי־השוויון: \(2<5\), אבל \(\frac12>\frac15\). לכן אף \(y\) אינו מקיים את השורה.`,
    check: y => !(0.5 <= y && y <= 0.2), at: 0.3 }),
  'u05-i20': withTrap(3, { tex: r`x=\sqrt{y}`, bad: r`\sqrt{y}`,
    why: r`התחום הוא \([-3,-1]\), ולכן \(x\) שלילי ו־ \(x=-\sqrt y\). למשל עבור \(y=4\): \(\sqrt4=2\notin[-3,-1]\), ואילו \(x=-2\) מתאים.`,
    check: y => Math.sqrt(y) > -1, at: 4 }),
});
