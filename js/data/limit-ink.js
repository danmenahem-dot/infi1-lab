import { reference } from './reference-ink.js';

const r = String.raw;
const continuity = (track, tone = 'focus') => ({ track, tone, levels: ['learn', 'detail'] });
const row = (tex, what, rule, onBoard = true) => ({ tex, what, rule, onBoard });

function conjugate({ board, step, mark, anchor }, first, second, pair, normal, answer) {
  const conjugate = `${first}+${second}`;
  const same = continuity('conjugate');
  const opposite = { group: 'opposite-squares', tone: 'operation' };
  mark(1, conjugate, 'chosen-conjugate', 'under', same);
  mark(2, conjugate, 'carried-conjugate', 'under', same);
  const split = row(r`\frac{${pair[0]}+${pair[1]}-${pair[0]}${pair[2]}}{${conjugate}}`, 'פתחנו את הסוגריים במונה ושמרנו על כל סימן.', 'מינוס מחוץ לסוגריים הופך את הסימן של כל מחובר.');
  const positive = anchor(split, pair[0], 'positive-square');
  const negative = anchor(split, `-${pair[0]}`, 'negative-square');
  split.marks = [positive, negative].map(k => ({ t: 'color', k, ...opposite }));
  step(3).expand.push(split);
  step(3).marks.push(...[positive, negative].map(k => ({ t: 'strike', k, on: 'prev', group: 'opposite-squares', tone: 'operation', levels: ['learn', 'detail'] })));
  mark(3, conjugate, 'unchanged-conjugate', 'under', same);
  mark(4, normal, 'root-scale', 'under', { tone: 'operation' });
  mark(5, answer, 'answer', 'under', { tone: 'result' });
  board.formal = r`עבור \(n\ge1\) הצמוד \(${conjugate}\) חיובי. לאחר כפל וחילוק בצמוד, ריבוע השורשים נותן את המונה \(${pair[0]}+${pair[1]}-${pair[0]}${pair[2]}\). לאחר הביטול והחלוקה בגורם המוביל, \[${step(4).tex}.\] לפי רציפות השורש ואריתמטיקה של גבולות (גבול של מנה), הגבול הוא \(${answer}\).`;
}

const edits = {
  'dominant-alt': ({ board, mark }) => {
    const tail = r`\left(-\frac45\right)^n`;
    const same = continuity('alternating-ratio');
    mark(1, tail, 'normalized-tail', 'color', same);
    mark(1, tail, 'denominator-tail', 'color', { ...same, occurrence: 1 });
    mark(2, tail, 'tail-vanishes', 'under', same);
    board.formal = r`מחלקים את שתי הקומות ב־ \(5^n>0\) ומקבלים \[\frac{1+${tail}}{5-${tail}}.\] מאחר ש־ \(4/5<1\), החזקה הגאומטרית שואפת לאפס. המכנה שואף ל־ \(5\ne0\), ולכן גבול המנה הוא \(1/5\).`;
  },
  'bounded-trig': ({ board, mark }) => {
    const same = continuity('bounded-numerator');
    mark(1, '3\\sin n+2\\cos n', 'bounded-sum', 'brace', { ...same, labelTex: r`|\cdot|\le5` });
    mark(2, '3\\sin n+2\\cos n', 'same-numerator', 'color', same);
    mark(2, r`\frac5{\sqrt n}`, 'decaying-bound', 'under', { tone: 'result' });
    board.formal = r`לפי אי־שוויון המשולש, \(|3\sin n+2\cos n|\le3|\sin n|+2|\cos n|\le5\). מאחר ש־ \(\sqrt n>0\), \[0\le\left|\frac{3\sin n+2\cos n}{\sqrt n}\right|\le\frac5{\sqrt n}\longrightarrow0.\] משפט הסנדוויץ׳ נותן שהגבול המבוקש הוא אפס.`;
  },
  'sand-sum': ({ board, step, mark }) => {
    const low = continuity('sum-lower');
    const high = continuity('sum-upper', 'operation');
    const a = r`\frac{n^2}{n^2+2n}`, b = r`\frac{n^2}{n^2+2}`;
    mark(1, r`\frac{n}{n^2+2n}`, 'term-lower', 'color', low);
    mark(1, r`\frac{n}{n^2+2}`, 'term-upper', 'color', high);
    mark(2, a, 'sum-lower', 'color', low);
    mark(2, b, 'sum-upper', 'color', high);
    step(3).tex = r`\begin{aligned}${a}&=\frac1{1+\frac2n}\to1\\${b}&=\frac1{1+\frac2{n^2}}\to1\end{aligned}`;
    mark(3, a, 'lower-limit', 'color', low);
    mark(3, b, 'upper-limit', 'color', high);
    board.formal = r`לכל \(1\le k\le n\) מתקיים \(2\le2k\le2n\). המכנים חיוביים, ולכן מהשוואת ההופכיים מתקבל \[\frac{n}{n^2+2n}\le\frac{n}{n^2+2k}\le\frac{n}{n^2+2}.\] בסכימה על \(n\) איברים מתקבל \(${a}\le S_n\le${b}\). שני החסמים שואפים לאחת בחלוקה ב־ \(n^2\). לכן \(S_n\to1\) לפי סנדוויץ׳.`;
  },
  'binomial-root': ({ board, step, mark }) => {
    const scale = continuity('ratio-normalization', 'operation');
    const ratio = r`\frac{b_{n+1}}{b_n}`;
    const a = r`\frac{(3n+1)(3n+2)(3n+3)}{(n+1)(2n+1)(2n+2)}`;
    step(1).tex = r`\begin{aligned}b_n&=\frac{(3n)!}{n!(2n)!}\\${ratio}&=${a}\end{aligned}`;
    mark(1, ratio, 'ratio-before', 'color', scale);
    mark(2, ratio, 'ratio-after', 'color', scale);
    mark(3, r`\frac{27}{4}`, 'root-result', 'under', { tone: 'result' });
    board.formal = r`נסמן \(b_n=\frac{(3n)!}{n!(2n)!}>0\). בפירוק העצרות וביטול הגורמים המשותפים מקבלים \[${ratio}=${a}.\] בחלוקה של כל גורם ליניארי ב־ \(n\), הגבול הוא \(\frac{3\cdot3\cdot3}{1\cdot2\cdot2}=\frac{27}{4}\). לסדרה חיובית, אם גבול מנת השכנים הוא \(L>0\), אז גבול השורש מסדר \(n\) הוא \(L\). לכן גם כאן מתקבל \(\frac{27}{4}\).`;
  },
  'ratio-growth': ({ board, step, mark, anchor }) => {
    const fact = row(r`\frac{3\cdot3^n(n+1)n!}{(n+1)(n+1)^n}\cdot\frac{n^n}{3^n n!}`, 'פירקנו את העצרת ואת החזקות לפני הצמצום.', 'מבטלים רק גורמים שלמים ושונים מאפס.');
    const pairs = [['3^n','three','focus'], ['n!','factorial','operation'], ['(n+1)','new-index','condition']];
    for (const [part, name, tone] of pairs) {
      const a = anchor(fact, part, `${name}-a`), b = anchor(fact, part, `${name}-b`, 1);
      const levels = name === 'new-index' ? ['detail'] : ['learn', 'detail'];
      step(1).marks.push(...[a,b].map(k => ({ t: 'strike', k, group: name, tone, on: 'prev', levels })));
    }
    step(1).expand.push(fact);
    const same = continuity('euler-inverse');
    mark(2, r`\frac3e`, 'ratio-limit', 'color', same);
    mark(3, r`\frac3e`, 'ratio-larger', 'color', same);
    board.formal = r`כל איברי הסדרה חיוביים. לאחר פירוק וצמצום מקבלים \[\frac{a_{n+1}}{a_n}=3\left(\frac n{n+1}\right)^n=\frac3{(1+1/n)^n}\longrightarrow\frac3e>1.\] בוחרים \(1<q<3/e\). לכל \(n\) מאינדקס מסוים \(N\), המנה גדולה מ־ \(q\). מכאן \(a_{N+k}\ge a_Nq^k\to+\infty\), וזו המסקנה על הסדרה המקורית.`;
  },
  'conj-two-roots': edit => conjugate(edit, r`\sqrt{n^2+3n}`, r`\sqrt{n^2-n}`, ['n^2','3n','+n'], r`\sqrt{1+\frac3n}`, '2'),
  'exp-hierarchy': ({ board, mark }) => {
    const tail = r`\left(\frac23\right)^n`;
    const same = continuity('decaying-ratio');
    mark(1, tail, 'small-power', 'color', same);
    mark(2, r`\frac23\left(1+\frac1n\right)`, 'ratio-proof', 'under', same);
    mark(3, tail, 'small-power-again', 'color', same);
    board.formal = r`נחלק את המונה והמכנה ב־ \(3^n\) ונקבל \[\frac{n${tail}+1}{3+n^2${tail}}.\] לכל \(k\in\{1,2\}\), מנת השכנים של \(n^k(2/3)^n\) שואפת ל־ \(2/3<1\). ממבחן המנה שתי הסדרות שואפות לאפס. המכנה שואף ל־ \(3\), ולכן הגבול הוא \(1/3\).`;
  },
  'root-of-sum': ({ board, mark }) => {
    const same = continuity('upper-root', 'operation');
    mark(1, r`3\cdot5^n`, 'upper-power', 'brace', { ...same, labelTex: r`2^n,3^n\le5^n` });
    mark(2, r`5\sqrt[n]3`, 'upper-root', 'color', same);
    mark(4, r`5\sqrt[n]3`, 'upper-limit', 'color', same);
    board.formal = r`מאחר ש־ \(2^n,3^n\le5^n\), מתקיים \(5^n\le2^n+3^n+5^n\le3\cdot5^n\). שורש מסדר \(n\) שומר על הסדר בביטויים חיוביים, ולכן \[5\le\sqrt[n]{2^n+3^n+5^n}\le5\sqrt[n]3.\] החסם העליון שואף לחמש כי \(\sqrt[n]3\to1\). הגבול המבוקש הוא חמש לפי משפט הסנדוויץ׳.`;
  },
  'nested-root': edit => conjugate(edit, r`\sqrt{n+\sqrt n}`, r`\sqrt n`, ['n',r`\sqrt n`,''], r`\sqrt{1+\frac1{\sqrt n}}`, r`\frac12`),
  'euler-hard': ({ board, mark }) => {
    const same = continuity('euler-product', 'operation');
    mark(1, r`\frac{2n-2}{n^2-n+3}`, 'increment', 'under', { tone: 'focus' });
    mark(2, 'u_nv_n', 'product-limit', 'color', same);
    mark(3, 'u_nn', 'exponent-from-product', 'color', same);
    board.formal = r`נסמן \(u_n=\frac{2n-2}{n^2-n+3}\). הבסיס \(1+u_n\) חיובי. מתקיים \(u_n\to0\) וכן \[nu_n=\frac{2-2/n}{1-1/n+3/n^2}\to2.\] עבור \(n>1\) מתקיים \(u_n>0\), ולכן \(1/u_n\to+\infty\). בכתיבה \((1+u_n)^n=[(1+u_n)^{1/u_n}]^{nu_n}\), החלק הפנימי שואף ל־ \(e\). הגבול הוא \(e^2\).`;
  },
  'factorial-ratio': ({ board, step, mark, anchor }) => {
    const factors = row(r`\frac{(n+1)^2}{(2n+1)\cdot2(n+1)}`, 'כתבנו את הגורם הזוגי כמכפלה.', 'כפל פתוח חושף את הגורם המשותף לפני הצמצום.');
    const a = anchor(factors, '(n+1)', 'upper-factor'), b = anchor(factors, '(n+1)', 'lower-factor', 1);
    step(2).expand.push(factors);
    step(2).marks.push(...[a,b].map(k => ({ t: 'strike', k, group: 'common-factor', tone: 'operation', on: 'prev', levels: ['learn','detail'] })));
    mark(1, r`\frac{(2n)!}{(n!)^2}`, 'inverse-factorials', 'under', { tone: 'focus' });
    const q = continuity('ratio-quarter', 'result');
    mark(3, r`\frac14`, 'quarter-limit', 'color', q);
    mark(4, r`\frac14`, 'quarter-compared', 'color', q);
    board.formal = r`הסדרה חיובית. בפירוק העצרות מתקבל \[\frac{a_{n+1}}{a_n}=\frac{(n+1)^2}{(2n+1)(2n+2)}=\frac{n+1}{2(2n+1)}.\] לכל \(n\ge1\) מתקיים \(3(n+1)\le2(2n+1)\), ולכן המנה לכל היותר \(1/3\). מכאן \(0<a_n\le a_1(1/3)^{n-1}\to0\).`;
  },
  telescoping: ({ board, step, mark }) => {
    const same = continuity('telescoping-tail');
    mark(1, r`\frac1{k+2}`, 'delayed-term', 'under', { tone: 'focus' });
    mark(2, r`-\frac1{n+1}-\frac1{n+2}`, 'remaining-tail', 'color', same);
    mark(3, r`-\frac1{n+1}-\frac1{n+2}`, 'vanishing-tail', 'color', same);
    const row1 = row(r`\begin{aligned}2S_n={}&\left(1-\tfrac13\right)+\left(\tfrac12-\tfrac14\right)+\cdots\\&+\left(\tfrac1{n-1}-\tfrac1{n+1}\right)+\left(\tfrac1n-\tfrac1{n+2}\right)\end{aligned}\quad(n\ge4)`,
      'כתבנו את הקצוות של הסכום לפני שמבטלים.', 'האיברים עם המכנים משלוש עד האינדקס האחרון מופיעים פעם בכל סימן.');
    step(2).expand.push(row1);
    board.formal = r`לכל \(k\ge1\) מתקיים \(\frac1{k(k+2)}=\frac12(\frac1k-\frac1{k+2})\). בסכימה עבור \(n\ge3\) כל המחוברים עם מכנים \(3,\ldots,n\) מתבטלים בזוגות. לכן \[S_n=\frac12\left(1+\frac12-\frac1{n+1}-\frac1{n+2}\right)\longrightarrow\frac34.\]`;
  },
  'conj-8n3': ({ board, step, mark }) => {
    const carry = continuity('conjugate-carried', 'operation');
    for (const number of [1,2,3,4]) {
      const marks = step(number).marks;
      if (number === 1) marks[0] = { ...marks[0], ...carry };
      else marks.push({ t: 'color', k: 'd', ...carry });
    }
    step(3).marks = step(3).marks.filter(mark => mark.t !== 'arrow').map(mark => mark.t === 'strike' ? { ...mark, tone: 'operation', group: 'opposite-squares' } : mark);
    mark(5, r`\sqrt{1+\k{z2}{\frac{8}{n}}+\k{z3}{\frac{3}{n^2}}}`, 'normalized-root', 'under', { tone: 'operation' });
    step(6).marks = step(6).marks.map(mark => ({ ...mark, group: 'vanishing', tone: 'result' }));
    board.formal = r`לכל \(n>0\) הצמוד \(\sqrt{n^2+8n+3}+n\) חיובי. בכפל ובחילוק בו מתקבל \[\sqrt{n^2+8n+3}-n=\frac{8n+3}{\sqrt{n^2+8n+3}+n}=\frac{8+3/n}{\sqrt{1+8/n+3/n^2}+1}.\] חילקנו ב־ \(n=\sqrt{n^2}\). המונה שואף לשמונה והמכנה לשתיים, ולכן הגבול הוא ארבע.`;
  },
};

export function withLimitInk(board) {
  return Object.hasOwn(edits, board.id) ? reference(board, edits[board.id]) : board;
}
