/* תקן הסימון, שלב ב, יחידה 01: מסגרת לתשובה, חצי פילוג ומלכודות */
import { registerStageB } from './ink-stage-b.js';

const r = String.raw;

registerStageB({
  'u01-e1': ({ answer }) => answer('@fraction-answer', { replace: true }),
  'u01-e2': ({ answer }) => answer(),
  'u01-e3': ({ answer }) => answer(),
  'u01-e4': ({ answer }) => answer(),
  'u01-e5': ({ answer, trap }) => {
    trap(4, { tex: r`x\in(-\infty,-1]\cup[2,\infty)`, bad: '-1]',
      why: r`בנקודה \(x=-1\) המכנה מתאפס, ולכן הביטוי אינו מוגדר בה והקצה נשאר פתוח. בהצבה מתקבל \(\frac{-1-2}{-1+1}=\frac{-3}{0}\), שאינו מספר.`,
      check: () => !Number.isFinite((-1 - 2) / (-1 + 1)) });
    answer();
  },
  'u01-e6': ({ answer, trap }) => {
    trap(5, { tex: r`x\in(-2,5]`, bad: '5]',
      why: r`המספר \(5\) אינו שייך לאף אחת מהקבוצות: \(5\notin A\) כי \(5>4\), ו־ \(5\notin B\) כי הקטע \([1,5)\) פתוח בקצה.`,
      check: x => !((-2 < x && x <= 4) || (1 <= x && x < 5)), at: 5 });
    answer('@union-result', { replace: true });
  },
  'u01-e7': ({ step, answer, trap, distribute }) => {
    distribute(2, '@outside-x', [['1'], [r`\frac2x`]], { line: step(2).expand[0], group: 'expand-by-x' });
    trap(2, { tex: r`\frac{x\left(1+\frac2x\right)}{x\left(1-\frac2x\right)}=\frac{x+\frac2x}{x-\frac2x}`, bad: r`x+\frac2x`,
      why: r`גורם ההרחבה כופל כל מחובר בסוגריים, גם את האחת. בהצבת \(x=4\) מתקבל \(4\left(1+\frac24\right)=6\), ואילו \(4+\frac24=4.5\).`,
      check: x => x * (1 + 2 / x) !== x + 2 / x, at: 4 });
    answer();
  },
  'u01-e8': ({ answer }) => answer(),
  'u01-e9': ({ answer, trap }) => {
    trap(6, { tex: r`\frac{k(k+1)(k+2)}{3}+(k+1)(k+2)=\frac{(k+1)(k+2)}{3}\left(k+1\right)`, bad: r`\left(k+1\right)`,
      why: r`המחובר השני הוא \((k+1)(k+2)=3\cdot\frac{(k+1)(k+2)}{3}\), ולכן בסוגריים נשאר \(k+3\) ולא \(k+1\). בהצבת \(k=1\) הצד השמאלי הוא \(2+6=8\), ואילו הצד הימני הוא \(2\cdot2=4\).`,
      check: k => k * (k + 1) * (k + 2) / 3 + (k + 1) * (k + 2) !== (k + 1) * (k + 2) / 3 * (k + 1), at: 1 });
    answer();
  },
  'u01-e10': ({ answer, trap, distribute }) => {
    distribute(6, '3', [['2k'], ['1']], { prev: true });
    trap(6, { tex: r`3(2k+1)=6k+1`, bad: '6k+1',
      why: r`הגורם \(3\) כופל את שני המחוברים: \(3(2k+1)=6k+3\). בהצבת \(k=1\) מתקבל \(9\), ולא \(7\).`,
      check: k => 3 * (2 * k + 1) !== 6 * k + 1, at: 1 });
    answer();
  },
  'u01-e11': ({ answer, trap }) => {
    trap(6, { tex: r`S_{k+1}=\frac56-\frac1{k+3}`, bad: r`=\frac56-\frac1{k+3}`,
      why: r`רק \(-\frac1{k+1}\) ו־ \(+\frac1{k+1}\) נגדיים, והמחובר \(-\frac1{k+2}\) נשאר. בהצבת \(k=2\) מתקבל \(S_3=\frac14+\frac2{15}=\frac{23}{60}\), ואילו השורה נותנת \(\frac{38}{60}\).`,
      check: k => Math.abs((5 / 6 - 1 / (k + 2) - 1 / (k + 3)) - (5 / 6 - 1 / (k + 3))) > 1e-9, at: 2 });
    answer();
  },
  'u01-e12': ({ step, answer, trap, distribute }) => {
    distribute(5, '-', [['k', 1], ['2', 1]], { line: step(5).expand[0], onBoard: true });
    trap(5, { tex: r`(k+1)\left[2k-(k+2)\right]=(k+1)(k+2)`, bad: '(k+2)', occurrence: 1,
      why: r`המינוס לפני הסוגריים הופך את הסימן של שני המחוברים: \(2k-(k+2)=2k-k-2=k-2\). בהצבת \(k=5\) מתקבל \(10-7=3\), ולא \(7\).`,
      check: k => 2 * k - (k + 2) !== k + 2, at: 5 });
    answer();
  },
  'u01-e13': ({ step, answer, trap, distribute }) => {
    distribute(3, '(2k+2)!', [['(2k+2)', 1], ['(2k+1)!']], { line: step(3).expand[0], onBoard: true, group: 'double-factorial' });
    trap(4, { tex: r`\frac{(2k+2)(2k+1)}{(k+1)^2}=\frac{2k+1}{k+1}`, bad: r`\frac{2k+1}{k+1}`,
      why: r`\(2k+2=2(k+1)\), ולכן מצטמצם עותק אחד של \(k+1\) ונשאר הגורם \(2\). בהצבת \(k=1\) מתקבל \(\frac{4\cdot3}{4}=3\), ואילו \(\frac32\).`,
      check: k => (2 * k + 2) * (2 * k + 1) / (k + 1) ** 2 !== (2 * k + 1) / (k + 1), at: 1 });
    answer();
  },
  'u01-e14': ({ answer, trap }) => {
    trap(3, { tex: r`T_{k+1}=7\cdot7^{2k+1}+5(4\cdot5^k)`, bad: r`7\cdot`,
      why: r`\(2(k+1)+1=2k+3\): המעריך גדל בשתיים, ולכן \(7^{2k+3}=7^2\cdot7^{2k+1}=49\cdot7^{2k+1}\). בהצבת \(k=0\) מתקבל \(7^3=343\), ואילו \(7\cdot7^1=49\).`,
      check: k => 7 ** (2 * k + 3) !== 7 * 7 ** (2 * k + 1), at: 0 });
    answer();
  },
  'u01-e15': ({ step, answer, trap, distribute }) => {
    distribute(5, 'k', [['k', 1], ['2']], { line: step(5).expand[0], onBoard: true });
    trap(5, { tex: r`(k^2-k+2)+(k+1)(k+2)=(k^2-k+2)+(k^2+2)`, bad: '(k^2+2)',
      why: r`בכפל סוגריים כל איבר כופל כל איבר, ולכן חסר \(3k\): \((k+1)(k+2)=k^2+3k+2\). בהצבת \(k=1\) מתקבל \(2\cdot3=6\), ואילו \(1+2=3\).`,
      check: k => (k + 1) * (k + 2) !== k * k + 2, at: 1 });
    answer();
  },
  'u01-e16': ({ answer, trap }) => {
    trap(3, { tex: r`a_{k+2}\ge2\cdot2^{k+1}+2^k=3\cdot2^k`, bad: r`3\cdot2^k`,
      why: r`\(2\cdot2^{k+1}=4\cdot2^k\), ולכן הסכום הוא \(4\cdot2^k+2^k=5\cdot2^k\). בהצבת \(k=1\) מתקבל \(8+2=10\), ולא \(6\).`,
      check: k => 2 * 2 ** (k + 1) + 2 ** k !== 3 * 2 ** k, at: 1 });
    answer();
  },
});
