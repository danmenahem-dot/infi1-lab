/* תקן הסימון, שלב ב, יחידה 03: מסגרת לתשובה, חצי פילוג ומלכודות */
import { registerStageB } from './ink-stage-b.js';

const r = String.raw;
// שורת הזהות של הצמוד עוברת לראש שורות הפירוט ומוצגת גם ברמת הלמידה
const toFront = (line, index) => { line.expand.unshift(...line.expand.splice(index, 1)); return line.expand[0]; };

registerStageB({
  'lead-4n3': ({ answer }) => answer(r`\frac{1}{2}`),
  'lead-n4': ({ answer }) => answer('0', { occurrence: 1 }),
  'conj-10n': ({ step, answer, distribute }) => {
    const row = toFront(step(2), 1);
    distribute(2, '(a-b)', [['a', 1], ['b', 1]], { line: row, onBoard: true });
    answer('5');
  },
  'dominant-alt': ({ answer }) => answer(r`\frac15`),
  'bounded-trig': ({ answer }) => answer('0', { occurrence: 1 }),
  'ratio-n2-fact': ({ answer }) => answer(r`a_n\to0`),
  'euler-10': ({ answer }) => answer('@euler-limit', { replace: true }),
  'sand-sum': ({ answer, trap }) => {
    trap(2, { tex: r`\frac{n}{n^2+2n}\le S_n\le\frac{n}{n^2+2}`, bad: r`\frac{n}{n^2+2}`,
      why: r`בסכום יש \(n\) מחוברים, ולכן כל חסם של מחובר מוכפל ב־ \(n\): \(S_n\le n\cdot\frac{n}{n^2+2}\). בהצבת \(n=2\) מתקבל \(S_2=\frac13+\frac14=\frac7{12}\), שגדול מ־ \(\frac26=\frac13\).`,
      check: n => { let s = 0; for (let k = 1; k <= n; k++) s += n / (n * n + 2 * k); return s > n / (n * n + 2); }, at: 2 });
    answer('1');
  },
  'binomial-root': ({ answer, trap }) => {
    trap(2, { tex: r`\frac{(3n+1)(3n+2)(3n+3)}{(n+1)(2n+1)(2n+2)}\longrightarrow\frac{3n}{2n}=\frac32`, bad: r`\frac32`,
      why: r`יש שלושה גורמים בכל צד, ולכן החזקה המובילה היא \(27n^3\) מעל \(4n^3\). בהצבת \(n=1000\) המנה שווה בערך \(6.73\), קרוב ל־ \(\frac{27}4\) ולא ל־ \(1.5\).`,
      check: n => Math.abs((3 * n + 1) * (3 * n + 2) * (3 * n + 3) / ((n + 1) * (2 * n + 1) * (2 * n + 2)) - 1.5) > 1, at: 1000 });
    answer('@root-result', { replace: true });
  },
  'ratio-growth': ({ answer, trap }) => {
    trap(2, { tex: r`3\left(\frac n{n+1}\right)^n\longrightarrow3`, bad: '3', occurrence: 1,
      why: r`הבסיס שואף ל־ \(1\), אבל גם המעריך גדל, ולכן אסור להציב את הגבול של הבסיס: \(\left(\frac n{n+1}\right)^n=\frac1{\left(1+\frac1n\right)^n}\to\frac1e\). בהצבת \(n=100\) מתקבל בערך \(1.11\), רחוק מ־ \(3\).`,
      check: n => Math.abs(3 * (n / (n + 1)) ** n - 3) > 1, at: 100 });
    answer(r`a_n\to+\infty`);
  },
  'conj-two-roots': ({ step, answer, trap, distribute }) => {
    distribute(2, r`\left(\sqrt a-\sqrt b\right)`, [[r`\sqrt a`, 1], [r`\sqrt b`, 1]], { line: step(2).expand[0], onBoard: true });
    trap(3, { tex: r`(n^2+3n)-(n^2-n)=2n`, bad: '2n',
      why: r`המינוס לפני הסוגריים הופך גם את \(-n\) ל־ \(+n\), ולכן מתקבל \(4n\). בהצבת \(n=1\) מתקבל \((1+3)-(1-1)=4\), ולא \(2\).`,
      check: n => (n * n + 3 * n) - (n * n - n) !== 2 * n, at: 1 });
    answer('@answer', { replace: true });
  },
  'exp-hierarchy': ({ answer, trap }) => {
    trap(3, { tex: r`\frac{n\left(\frac23\right)^n+1}{3+n^2\left(\frac23\right)^n}\longrightarrow\frac{0+1}{3+\infty}=0`, bad: r`3+\infty`,
      why: r`גם \(n^2\left(\frac23\right)^n\to0\): במבחן המנה \(\frac{(n+1)^2}{n^2}\cdot\frac23\to\frac23<1\). בהצבת \(n=40\) מתקבל \(1600\left(\frac23\right)^{40}\approx0.00014\).`,
      check: n => n * n * (2 / 3) ** n < 1, at: 40 });
    answer(r`\frac13`);
  },
  'root-of-sum': ({ answer, trap }) => {
    trap(2, { tex: r`\sqrt[n]{2^n+3^n+5^n}=2+3+5=10`, bad: '2+3+5',
      why: r`שורש של סכום אינו סכום השורשים. בהצבת \(n=2\) מתקבל \(\sqrt{4+9+25}=\sqrt{38}\approx6.2\), ולא \(10\).`,
      check: n => Math.abs((2 ** n + 3 ** n + 5 ** n) ** (1 / n) - 10) > 1, at: 2 });
    answer(r`\lim_{n\to\infty}\sqrt[n]{2^n+3^n+5^n}=5`);
  },
  'nested-root': ({ step, answer, trap, distribute }) => {
    step(2).expand.unshift({ tex: r`\left(\sqrt a-\sqrt b\right)\left(\sqrt a+\sqrt b\right)=a-b` });
    distribute(2, r`\left(\sqrt a-\sqrt b\right)`, [[r`\sqrt a`, 1], [r`\sqrt b`, 1]], { line: step(2).expand[0], onBoard: true });
    trap(4, { tex: r`\frac{\sqrt n}{\sqrt{n+\sqrt n}+\sqrt n}=\frac1{\sqrt{1+\sqrt n}+1}`, bad: r`\sqrt{1+\sqrt n}`,
      why: r`מחלקים ב־ \(\sqrt n\), ולכן בתוך השורש מחלקים ב־ \(n\): \(\frac{\sqrt n}{n}=\frac1{\sqrt n}\). בהצבת \(n=4\) מתקבל \(\sqrt{1+\frac12}\approx1.22\), ואילו \(\sqrt{1+2}\approx1.73\).`,
      check: n => Math.abs(Math.sqrt(1 + 1 / Math.sqrt(n)) - Math.sqrt(1 + Math.sqrt(n))) > 1e-9, at: 4 });
    answer('@answer', { replace: true });
  },
  'cube-root-diff': ({ step, answer, trap, distribute }) => {
    step(5).expand.unshift({ tex: r`(a-b)\left(a^2+ab+b^2\right)=a\left(a^2+ab+b^2\right)-b\left(a^2+ab+b^2\right)` });
    distribute(5, r`\left(a^2+ab+b^2\right)`, [['a'], ['b']], { line: step(5).expand[0], onBoard: true, group: 'plusA' });
    trap(3, { tex: r`C_n=\sqrt[3]{n+1}+\sqrt[3]{n}`, bad: r`\sqrt[3]{n+1}+\sqrt[3]{n}`,
      why: r`הצמוד של שורשים ריבועיים נותן כאן \(a^2-b^2=\sqrt[3]{(n+1)^2}-\sqrt[3]{n^2}\), ובו עדיין יש שורשים. הגורם \(a^2+ab+b^2\) נותן \(a^3-b^3=1\). בהצבת \(n=1\) מתקבל \(\sqrt[3]4-1\approx0.59\), ולא \(1\).`,
      check: n => Math.abs(Math.cbrt((n + 1) ** 2) - Math.cbrt(n * n) - 1) > 1e-9, at: 1 });
    answer('@cube-limit', { replace: true });
  },
  'euler-hard': ({ answer, trap }) => {
    trap(3, { tex: r`\left(1+u_n\right)^n\longrightarrow1^{\infty}=1`, bad: '=1',
      why: r`\(1^\infty\) היא צורה לא מוגדרת: הבסיס שואף ל־ \(1\) והמעריך גדל. בהצבת \(n=100\) הביטוי שווה בערך \(7.2\), קרוב ל־ \(e^2\approx7.39\) ולא ל־ \(1\).`,
      check: n => ((n * n + n + 1) / (n * n - n + 3)) ** n > 2, at: 100 });
    answer('e^2');
  },
  'factorial-ratio': ({ answer, trap }) => {
    trap(1, { tex: r`\frac{((n+1)!)^2}{(2n+2)!}\cdot\frac{(2n)!}{(n!)^2}=\frac{(n+1)^2}{2n+1}`, bad: r`\frac{(n+1)^2}{2n+1}`,
      why: r`\((2n+2)!=(2n+2)(2n+1)(2n)!\), ולכן במכנה נשארים שני גורמים. בהצבת \(n=1\) מתקבל \(\frac4{24}\cdot\frac21=\frac13\), ואילו \(\frac43\).`,
      check: n => (n + 1) ** 2 / ((2 * n + 1) * (2 * n + 2)) !== (n + 1) ** 2 / (2 * n + 1), at: 1 });
    answer(r`a_n\to0`);
  },
  'telescoping': ({ answer, trap }) => {
    trap(2, { tex: r`\sum_{k=1}^n\frac1{k(k+2)}=\frac12\left(1-\frac1{n+2}\right)`, bad: r`1-\frac1{n+2}`,
      why: r`ההפרש הוא בין \(k\) ל־ \(k+2\), ולכן נשארים שני איברים בהתחלה, \(1\) ו־ \(\frac12\), ושניים בסוף. בהצבת \(n=2\) מתקבל \(\frac13+\frac18=\frac{11}{24}\), ואילו \(\frac12\cdot\frac34=\frac38\).`,
      check: n => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / (k * (k + 2)); return Math.abs(s - (1 - 1 / (n + 2)) / 2) > 1e-9; }, at: 2 });
    answer(r`\frac34`);
  },
  'conj-8n3': ({ step, answer, distribute }) => {
    const row = toFront(step(2), 2);
    distribute(2, r`\left(\sqrt{n^2+8n+3}-n\right)`, [[r`\sqrt{n^2+8n+3}`, 1], ['n', 5]], { line: row, onBoard: true });
    answer('4');
  },
});
