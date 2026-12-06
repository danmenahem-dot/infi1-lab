/* תקן הסימון, שלב ב, יחידה 04: מסגרת לתשובה, חצי פילוג ומלכודות */
import { registerStageB } from './ink-stage-b.js';

const r = String.raw;

registerStageB({
  'u04-e1': ({ answer }) => answer('@epsilon-conclusion', { replace: true }),
  'u04-e2': ({ step, answer, distribute }) => {
    distribute(2, '2', [['2n'], ['3']], { line: step(2).expand[0], onBoard: true });
    answer(r`N=\left\lfloor\frac5{2\varepsilon}\right\rfloor+1`);
  },
  'u04-e3': ({ answer }) => answer('@passed-height', { replace: true }),
  'u04-e4': ({ answer, trap }) => {
    trap(1, { tex: r`-n^2<-M\iff n^2<M`, bad: 'n^2<M',
      why: r`כפל של שני האגפים ב־ \(-1\) הופך את כיוון אי־השוויון. בהצבת \(n=3\) ו־ \(M=4\) מתקבל \(-9<-4\), שנכון, ואילו \(9<4\) לא נכון.`,
      check: n => (-n * n < -4) !== (n * n < 4), at: 3 });
    answer('@original-inequality', { replace: true });
  },
  'u04-e5': ({ answer, trap }) => {
    trap(1, { tex: r`a_n=(-1)^n\to0`, bad: r`\to0`,
      why: r`הערכים קופצים בין \(1\) ל־ \(-1\), ולכן המרחק מ־ \(0\) הוא תמיד \(\left|a_n-0\right|=1\). עבור \(\varepsilon=\frac12\) אין \(N\) מתאים.`,
      check: n => Math.abs((-1) ** n) >= 0.5, at: 7 });
    answer(r`\left|a_n-L\right|\ge1`);
  },
  'u04-e6': ({ step, answer, trap, distribute }) => {
    distribute(8, ['2', 1], [['4', 0], ['x', 3]], { line: step(8).expand[0], onBoard: true });
    trap(7, { tex: r`\frac{a_n+8}3-a_n=\frac{a_n+8-a_n}3`, bad: r`a_n+8-a_n`,
      why: r`כדי לחסר את \(a_n\) כותבים אותו במכנה \(3\): \(a_n=\frac{3a_n}3\). בהצבת \(a_n=2\) מתקבל \(\frac{10}3-2=\frac43\), ואילו \(\frac83\).`,
      check: x => (x + 8) / 3 - x !== (x + 8 - x) / 3, at: 2 });
    answer('L=4');
  },
  'u04-e7': ({ answer, trap }) => {
    trap(5, { tex: r`L^2-L-12=0\ \Rightarrow\ L=-3`, bad: 'L=-3',
      why: r`גם \(-3\) פותר את המשוואה, אבל כל האיברים גדולים מ־ \(4\), ולכן \(L\ge4\). גם ההצבה נכשלת: \(\sqrt{12-3}=3\neq-3\).`,
      check: L => Math.sqrt(12 + L) !== L, at: -3 });
    answer('@proved-four');
  },
  'u04-e8': ({ answer, trap }) => {
    trap(7, { tex: r`4-\frac3{a_n}-a_n=\frac{4-3-a_n^2}{a_n}`, bad: r`4-3-a_n^2`,
      why: r`גם \(4\) נכתב עם המכנה: \(4=\frac{4a_n}{a_n}\). בהצבת \(a_n=2\) מתקבל \(4-\frac32-2=\frac12\), ואילו \(\frac{4-3-4}2=-\frac32\).`,
      check: x => 4 - 3 / x - x !== (4 - 3 - x * x) / x, at: 2 });
    answer('@confirmed-three');
  },
  'u04-e9': ({ answer, trap }) => {
    trap(3, { tex: r`L=2-L\iff L=1\ \Rightarrow\ a_n\to1`, bad: r`a_n\to1`,
      why: r`משוואת הנקודה הקבועה מראה רק מה יהיה הגבול אם הוא קיים. כאן \(\left|a_n-1\right|=1\) לכל \(n\), למשל \(a_3=0\).`,
      check: n => Math.abs((n % 2 ? 0 : 2) - 1) >= 1, at: 3 });
    answer();
  },
  'u04-e10': ({ answer, trap }) => {
    trap(1, { tex: r`a_{n+1}^2=\left(a_n+\frac1{a_n}\right)^2=a_n^2+\frac1{a_n^2}`, bad: r`a_n^2+\frac1{a_n^2}`,
      why: r`בריבוע של סכום יש גם מכפלה כפולה: \(2\cdot a_n\cdot\frac1{a_n}=2\). בהצבת \(a_n=1\) מתקבל \((1+1)^2=4\), ולא \(2\).`,
      check: x => (x + 1 / x) ** 2 !== x * x + 1 / (x * x), at: 1 });
    answer(r`a_n\ge\sqrt{2n-1}>M`);
  },
  'u04-e11': ({ step, answer, trap, distribute }) => {
    distribute(3, r`(\sqrt{n+1}-\sqrt n)`, [[r`\sqrt{n+1}`, 1], [r`\sqrt n`, 1]], { line: step(3).expand[0], onBoard: true });
    trap(2, { tex: r`\sqrt{n+1}-\sqrt n=\sqrt{(n+1)-n}=1`, bad: r`\sqrt{(n+1)-n}`,
      why: r`הפרש שורשים אינו שורש ההפרש. בהצבת \(n=3\) מתקבל \(2-\sqrt3\approx0.27\), ולא \(1\).`,
      check: n => Math.abs(Math.sqrt(n + 1) - Math.sqrt(n) - 1) > 1e-9, at: 3 });
    answer(r`N=\left\lfloor\frac1{\varepsilon^2}\right\rfloor+1`);
  },
  'u04-e12': ({ step, answer, trap, distribute }) => {
    distribute(2, '2', [['n^2'], ['n', 1], ['1']], { line: step(2).expand[0], onBoard: true, group: 'distribute-the-two' });
    trap(2, { tex: r`2n^2+1-2(n^2+n+1)=2n^2+1-2n^2+n+1`, bad: '+n+1', occurrence: 1,
      why: r`הגורם \(-2\) כופל כל מחובר בסוגריים: \(-2(n^2+n+1)=-2n^2-2n-2\). בהצבת \(n=1\) מתקבל \(3-6=-3\), ואילו \(2+1-2+1+1=3\).`,
      check: n => 2 * n * n + 1 - 2 * (n * n + n + 1) !== 2 * n * n + 1 - 2 * n * n + n + 1, at: 1 });
    answer(r`N=\left\lfloor\frac2\varepsilon\right\rfloor+1`);
  },
  'u04-e13': ({ step, answer, trap, distribute }) => {
    distribute(2, r`(\sqrt{n^2+n}-n)`, [[r`\sqrt{n^2+n}`, 1], ['n', 5]], { line: step(2).expand[0], onBoard: true });
    // שבר כפול שמפושט, בלי איברים שמצטמצמים זה עם זה
    step(6).kind = 'simplify';
    trap(4, { tex: r`2n-\left(\sqrt{n^2+n}+n\right)=2n-\sqrt{n^2+n}+n`, bad: '+n', occurrence: 3,
      why: r`המינוס לפני הסוגריים הופך את הסימן של שני המחוברים, גם של \(n\). בהצבת \(n=1\) מתקבל \(2-\sqrt2-1\approx-0.41\), ואילו \(2-\sqrt2+1\approx1.59\).`,
      check: n => 2 * n - (Math.sqrt(n * n + n) + n) !== 2 * n - Math.sqrt(n * n + n) + n, at: 1 });
    answer(r`N=\left\lfloor\frac1{8\varepsilon}\right\rfloor+1`);
  },
  'u04-e14': ({ step, answer, trap, distribute }) => {
    distribute(1, '(n-1)', [['n^2'], ['n', 2]], { line: step(1).expand[0], onBoard: true });
    trap(2, { tex: r`\frac{n^3+2}{n^2+n}\approx\frac{n^3}{n^2}=n\ \Rightarrow\ a_n>n`, bad: 'a_n>n',
      why: r`קירוב לפי החזקות המובילות אינו מבטיח אי־שוויון. בהצבת \(n=2\) מתקבל \(a_2=\frac{10}6\approx1.67\), שקטן מ־ \(2\).`,
      check: n => (n ** 3 + 2) / (n * n + n) <= n, at: 2 });
    answer(r`N=\lfloor M\rfloor+2`);
  },
  'u04-e15': ({ answer, trap }) => {
    trap(1, { tex: r`a_n=\sin\frac{n\pi}2+\frac1n\to0`, bad: r`\to0`,
      why: r`רק המחובר \(\frac1n\) שואף ל־ \(0\). המחובר \(\sin\frac{n\pi}2\) מקבל שוב ושוב את הערך \(1\) ואת הערך \(-1\). בהצבת \(n=5\) מתקבל \(1+\frac15=1.2\).`,
      check: n => Math.abs(Math.sin(n * Math.PI / 2) + 1 / n) > 0.5, at: 5 });
    answer();
  },
  'u04-e16': ({ answer, trap }) => {
    trap(9, { tex: r`L=\frac{L^2+6}5\ \Rightarrow\ L=3`, bad: 'L=3',
      why: r`שני הפתרונות של משוואת הנקודה הקבועה הם רק מועמדים. הוכחנו \(a_n<2\) לכל \(n\), ולכן \(L\le2\) והמועמד \(3\) נפסל. למשל \(a_4\approx1.71\).`,
      check: L => L > 2, at: 3 });
    answer('@confirmed-two');
  },
});
