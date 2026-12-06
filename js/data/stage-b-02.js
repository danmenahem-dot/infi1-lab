/* תקן הסימון, שלב ב, יחידה 02: מסגרת לתשובה, חצי פילוג ומלכודות */
import { registerStageB } from './ink-stage-b.js';

const r = String.raw;
const frameOnly = ({ answer }) => answer();

registerStageB({
  'u02-e1': frameOnly,
  'u02-e2': frameOnly,
  'u02-e3': ({ answer }) => answer('3^{n+1}-1'),
  'u02-e4': ({ step, answer, distribute }) => {
    distribute(4, 'n', [['n', 1], ['3']], { line: step(4).expand[1], onBoard: true });
    answer();
  },
  'u02-e5': ({ answer, trap }) => {
    trap(5, { tex: r`-\frac14\le a_n\le\frac13`, bad: r`-\frac14`,
      why: r`האיבר \(a_1=-\frac12\) קטן מ־ \(-\frac14\), ולכן \(-\frac14\) אינו חסם תחתון. החסם התחתון המיטבי הוא האיבר הקטן ביותר, \(-\frac12\).`,
      check: () => -1 / 2 < -1 / 4 });
    answer();
  },
  'u02-e6': ({ answer, trap }) => {
    trap(2, { tex: r`\max a_n=\frac12`, bad: r`\max a_n=\frac12`,
      why: r`לכל \(n\) מתקיים \(a_n=\frac12-\frac3{2(2n+5)}<\frac12\), ולכן \(\frac12\) הוא חסם עליון מיטבי שאינו מתקבל, ואין מקסימום. למשל \(a_{100}=\frac{101}{205}<\frac12\).`,
      check: n => (n + 1) / (2 * n + 5) < 1 / 2, at: 100 });
    answer();
  },
  'u02-e7': ({ step, answer, trap, distribute }) => {
    distribute(3, 'n^2', [['n', 1], ['2', 1]], { line: step(3).expand[1], onBoard: true });
    trap(3, { tex: r`=\frac{n^3+1-n^3-2n^2}{(n+1)(n+2)}`, bad: 'n^3+1',
      why: r`\((n+1)^3=n^3+3n^2+3n+1\): בחזקה של סכום יש גם איברים מעורבים. בהצבת \(n=1\) מתקבל \(2^3=8\), ולא \(1+1=2\).`,
      check: n => (n + 1) ** 3 !== n ** 3 + 1, at: 1 });
    answer();
  },
  'u02-e8': ({ step, answer, trap, distribute }) => {
    distribute(3, 'n', [['(n+1)^2'], ['1', 1]], { line: step(3).expand[1], onBoard: true });
    trap(3, { tex: r`=\frac{n^3+n^2+n+1-n^3+2n^2+2n}{(n^2+1)((n+1)^2+1)}`, bad: '+2n^2+2n',
      why: r`המינוס לפני הסוגריים חל על כל מחובר: \(-(n^3+2n^2+2n)=-n^3-2n^2-2n\). בהצבת \(n=1\) מתקבל \(-5\), ואילו \(-1+2+2=3\).`,
      check: n => -(n ** 3 + 2 * n * n + 2 * n) !== -(n ** 3) + 2 * n * n + 2 * n, at: 1 });
    answer();
  },
  'u02-e9': ({ answer, trap }) => {
    trap(2, { tex: r`a_{2k}=1\ \Rightarrow\ \lim_{n\to\infty}a_n=1`, bad: r`\lim_{n\to\infty}a_n=1`,
      why: r`תת־סדרה אחת אינה קובעת את הגבול. האיברים במקומות האי־זוגיים שווים \(-1\), למשל \(a_{101}=-1\), כך שהאיברים אינם מתקרבים למספר אחד.`,
      check: () => (-1) ** 101 !== 1 });
    answer();
  },
  'u02-e10': ({ answer, trap }) => {
    trap(1, { tex: r`a_{n+1}-a_n=2n-4`, bad: '2n-4',
      why: r`\((n+1)^2=n^2+2n+1\), והאחת נשארת בהפרש. בהצבת \(n=1\) מתקבל \(a_2-a_1=-4-(-3)=-1\), ולא \(-2\).`,
      check: n => ((n + 1) ** 2 - 4 * (n + 1)) - (n * n - 4 * n) !== 2 * n - 4, at: 1 });
    answer();
  },
  'u02-e11': ({ answer, trap }) => {
    trap(1, { tex: r`\frac{a_{n+1}}{a_n}=\frac{n+1}{n}`, bad: r`\frac{n+1}{n}`,
      why: r`\(\frac{2^n}{2^{n+1}}=\frac12\), ולכן במנה נשאר גם הגורם \(\frac12\). בהצבת \(n=1\) מתקבל \(\frac{a_2}{a_1}=\frac{1/2}{1/2}=1\), ולא \(2\).`,
      check: n => ((n + 1) / 2 ** (n + 1)) / (n / 2 ** n) !== (n + 1) / n, at: 1 });
    answer();
  },
  'u02-e12': ({ step, answer, trap, distribute }) => {
    distribute(2, r`(\sqrt{n+1}-\sqrt n)`, [[r`\sqrt{n+1}`, 1], [r`\sqrt n`, 1]], { line: step(2).expand[0], onBoard: true });
    trap(2, { tex: r`=\frac{(n+1)+n}{\sqrt{n+1}+\sqrt n}`, bad: '(n+1)+n',
      why: r`במכפלת צמודים מתקבל הפרש ריבועים: \((a-b)(a+b)=a^2-b^2\). בהצבת \(n=1\) מתקבל \((\sqrt2-1)(\sqrt2+1)=1\), ולא \(3\).`,
      check: n => Math.abs((Math.sqrt(n + 1) - Math.sqrt(n)) * (Math.sqrt(n + 1) + Math.sqrt(n)) - (2 * n + 1)) > 1e-9, at: 1 });
    answer();
  },
  'u02-e13': ({ answer, trap }) => {
    trap(1, { tex: r`\frac{a_{n+1}}{a_n}=\frac3n`, bad: r`\frac3n`,
      why: r`\((n+1)!=(n+1)\cdot n!\), ולכן \(\frac{n!}{(n+1)!}=\frac1{n+1}\). בהצבת \(n=1\) מתקבל \(\frac{a_2}{a_1}=\frac{9/2}{3}=\frac32\), ולא \(3\).`,
      check: n => Math.abs(3 / (n + 1) - 3 / n) > 1e-12, at: 1 });
    answer();
  },
  'u02-e14': ({ answer, trap }) => {
    trap(7, { tex: r`L=-1\ \Rightarrow\ \lim_{n\to\infty}a_n=-1`, bad: r`\lim_{n\to\infty}a_n=-1`,
      why: r`כל האיברים אי־שליליים, כי \(a_{n+1}=\sqrt{2+a_n}\ge0\). גבול של סדרה אי־שלילית אינו שלילי, ולכן המועמד \(-1\) נפסל. כבר \(a_2=\sqrt3>0\).`,
      check: () => Math.sqrt(3) > 0 });
    answer();
  },
  'u02-e15': ({ answer, trap }) => {
    trap(4, { tex: r`\frac1{(n+1)^2}\le\frac1{n+1}-\frac1{n+2}`, bad: r`\le\frac1{n+1}-\frac1{n+2}`,
      why: r`\(\frac1{n+1}-\frac1{n+2}=\frac1{(n+1)(n+2)}\), וזה קטן מ־ \(\frac1{(n+1)^2}\). בהצבת \(n=1\) מתקבל \(\frac14>\frac16\). לכן משווים ל־ \(\frac1{n(n+1)}\).`,
      check: n => 1 / (n + 1) ** 2 > 1 / (n + 1) - 1 / (n + 2), at: 1 });
    answer();
  },
  'u02-e16': ({ answer, trap }) => {
    trap(5, { tex: r`a_{n+1}-a_n=\frac{2+a_n^2}{2a_n}`, bad: r`\frac{2+a_n^2}{2a_n}`,
      why: r`\(\frac12\left(a_n+\frac2{a_n}\right)-a_n=\frac{a_n^2+2-2a_n^2}{2a_n}=\frac{2-a_n^2}{2a_n}\). בהצבת \(a_1=2\) מתקבל \(a_2-a_1=-\frac12\), ולא \(\frac32\).`,
      check: a => (a + 2 / a) / 2 - a !== (2 + a * a) / (2 * a), at: 2 });
    answer();
  },
});
