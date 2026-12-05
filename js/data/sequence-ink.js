import { reference } from './reference-ink.js';

const r = String.raw;
const trace = (track, tone = 'focus') => ({ track, tone, levels: ['learn', 'detail'] });
const result = { tone: 'result' };

function commonDifference({ mark, board }, i, divisors, common, numerator, conclusion, formal) {
  const multiplicative = trace('positive-denominators', 'operation');
  for (const [j, term] of divisors.entries()) mark(i, term, `denominator-${j}`, 'color', multiplicative);
  mark(i + 1, common, 'common-denominator', 'color', multiplicative);
  mark(i + 2, numerator, 'simplified-numerator', 'under', result);
  mark(i + 3, conclusion, 'extreme-or-bound', 'under', result);
  board.formal = formal;
}

const edits = {
  'u02-e1': ({ board, mark }) => {
    const values = trace('input-output');
    mark(1, r`a_1=\frac12`, 'first-output', 'under', values);
    mark(2, 'a_2=1', 'second-output', 'under', values);
    board.formal = r`בהצבת האינדקסים בנוסחת הסדרה מתקבל \[\begin{aligned}a_1&=\frac{2\cdot1-1}{1+1}=\frac12,\\a_2&=\frac{2\cdot2-1}{2+1}=1,\\a_3&=\frac{2\cdot3-1}{3+1}=\frac54.\end{aligned}\]`;
  },
  'u02-e2': ({ board, mark }) => {
    const last = trace('last-term', 'operation');
    mark(1, '3n+1', 'last-item', 'color', last);
    mark(2, '3n+1', 'last-in-pair', 'color', last);
    mark(3, r`\frac{n(3n+5)}{2}`, 'paired-sum', 'under', result);
    board.formal = r`ההפרש בין שני איברים סמוכים הוא שלוש, ולכן \(a_n=4+3(n-1)=3n+1\). מחברים את הסכום ואת הסכום בסדר הפוך. כל אחד מ־ \(n\) הזוגות הוא \(4+(3n+1)=3n+5\). לכן \(2S_n=n(3n+5)\) ומתקבל \(S_n=n(3n+5)/2\).`;
  },
  'u02-e3': ({ board, step, mark, annotate }) => {
    mark(1, 'n+1', 'number-of-terms', 'under', { tone: 'focus' });
    const common = trace('geometric-overlap', 'operation');
    const firstSum = { tex: r`S_n=2+\sum_{k=1}^n2\cdot3^k\quad(n\ge1)`, onBoard: true, what: 'השארנו את האיבר הראשון מחוץ לסכום המשותף.', rule: 'האינדקס אפס נותן שתיים.' };
    const secondSum = { tex: r`3S_n=\sum_{k=1}^n2\cdot3^k+2\cdot3^{n+1}\quad(n\ge1)`, onBoard: true, what: 'השארנו את האיבר האחרון של הסכום המוזז מחוץ לסכום המשותף.', rule: 'כפל בשלוש מגדיל כל מעריך באחת.' };
    const middle = r`\sum_{k=1}^n2\cdot3^k`;
    annotate(firstSum, middle, 'original-middle', 'color', common);
    annotate(secondSum, middle, 'shifted-middle', 'color', common);
    step(3).expand.unshift(firstSum, secondSum);
    step(3).marks.push(...['original-middle','shifted-middle'].map(k=>({ t:'strike', k, on:'prev', ...common })));
    mark(3, r`2\cdot3^{n+1}-2`, 'surviving-ends', 'under', result);
    board.formal = r`יש \(n+1\) מחוברים, כי האינדקס מתחיל מאפס. בכפל בשלוש ובהחסרה מתקבל \[3S_n-S_n=2\cdot3^{n+1}-2.\] לכן \(S_n=3^{n+1}-1\).`;
  },
  'u02-e4': data => commonDifference(data, 2, [r`\frac{n+1}{n+3}`,r`\frac n{n+2}`], '(n+3)(n+2)', r`\frac2{(n+2)(n+3)}`, r`\sup a_n=1`,
    r`לכל \(n\ge1\) מתקיים \(a_{n+1}-a_n=2/((n+2)(n+3))>0\), לכן המינימום הוא \(a_1=1/3\). לפי \(a_n=1-2/(n+2)\), האיברים קטנים מאחת ומתקרבים אליה. לכן הסופרימום הוא אחת ואינו מתקבל.`),
  'u02-e6': ({ board, mark }) => {
    const half = trace('unattained-half', 'result');
    mark(1,r`\frac12`,'asymptotic-part','color',half);
    mark(2,r`\frac12`,'supremum','color',half);
    board.formal = r`הזהות \(a_n=\frac12-\frac3{2(2n+5)}\) מראה שהסדרה עולה כי השבר החיובי שמחסרים קטן. לכן האינפימום הוא \(a_1=2/7\). השבר שואף לאפס ונשאר חיובי, ולכן הסופרימום הוא \(1/2\) ואינו מתקבל.`;
  },
  'u02-e7': data => commonDifference(data, 1, [r`\frac{(n+1)^2}{n+2}`,r`\frac{n^2}{n+1}`], '(n+1)(n+2)', r`\frac{n^2+3n+1}{(n+1)(n+2)}`, r`\frac n2`,
    r`לכל \(n\ge1\) מתקיים \(a_{n+1}-a_n=\frac{n^2+3n+1}{(n+1)(n+2)}>0\), ולכן המינימום הוא \(a_1=1/2\). בנוסף \(n+1\le2n\) ושני המכנים חיוביים. לכן \(a_n\ge n/2\to+\infty\), והסדרה אינה חסומה מלמעלה.`),
  'u02-e8': data => commonDifference(data, 1, [r`\frac{n+1}{(n+1)^2+1}`,r`\frac n{n^2+1}`],r`(n^2+1)\left((n+1)^2+1\right)`, r`1-n-n^2`, r`\frac1n`,
    r`בהפרש השכנים מתקבל מונה \(1-n-n^2<0\) עבור \(n\ge1\) ומכנה חיובי, ולכן הסדרה יורדת. המקסימום הוא \(a_1=1/2\). כמו כן \(0<a_n\le1/n\to0\), ולכן האינפימום הוא אפס ואינו מתקבל.`),
  'u02-e9': ({ board, mark }) => {
    const even = trace('even'), odd = trace('odd','condition');
    mark(1,'-1','lower-even-odd','color',odd);
    mark(1,r`\le1`,'upper-even-odd','color',even);
    mark(2,'a_{2k}=1','even-constant','color',even);
    mark(2,'a_{2k-1}=-1','odd-constant','color',odd);
    board.formal = r`לכל \(n\) מתקיים \(-1\le(-1)^n\le1\), ולכן הסדרה חסומה. תת־הסדרה הזוגית קבועה ושווה לאחת ותת־הסדרה האי־זוגית קבועה ושווה למינוס אחת. לסדרה מתכנסת כל תת־סדרה מתכנסת לאותו גבול, ולכן הסדרה מתבדרת.`;
  },
  'u02-e10': ({ board, mark }) => {
    mark(1,'2n-3','sign-threshold','brace',{ tone:'focus',labelTex:r`2n-3>0\iff n>\tfrac32` });
    mark(2,r`n\ge2`,'eventually-increasing','under',result);
    mark(3,'(n-2)^2','square','under',result);
    board.formal = r`הפרש השכנים הוא \(2n-3\). הוא שלילי ב־ \(n=1\) וחיובי לכל \(n\ge2\). בהשלמה לריבוע \(a_n=(n-2)^2-4\ge-4\), ושוויון מתקבל ב־ \(n=2\). לכן המינימום הוא מינוס ארבע.`;
  },
  'u02-e11': ({ board, mark }) => {
    const same = trace('ratio-power');
    const fraction = r`\frac{n+1}{2n}`;
    mark(1,fraction,'adjacent-ratio','color',same);
    mark(2,fraction,'compare-ratio','color',same);
    mark(3,'a_1=a_2','two-maxima','under',result);
    mark(4,r`\inf a_n=0`,'lower-bound','under',result);
    board.formal = r`כל איברי הסדרה חיוביים. מנת השכנים \((n+1)/(2n)\) שווה לאחת ב־ \(n=1\), וקטנה מאחת עבור \(n\ge2\). לכן המקסימום מתקבל ב־ \(n=1,2\) והוא \(1/2\). מאחר שהמנה שואפת לחצי, היא חסומה בקבוע קטן מאחת החל מסף, ולכן \(a_n\to0\). האינפימום הוא אפס ואינו מתקבל.`;
  },
  'u02-e12': ({ board, mark }) => {
    const same = trace('conjugate-as-denominator');
    const root = r`\sqrt{n+1}+\sqrt n`;
    mark(1,root,'chosen-conjugate','color',same);
    mark(2,root,'new-denominator','color',same);
    mark(3,root,'old-denominator','color',same);
    mark(4,r`\frac1{2\sqrt n}`,'upper-decay','under',result);
    board.formal = r`כפל וחילוק בצמוד החיובי נותנים \(a_n=1/(${root})\). המכנה עולה ממש, ולכן ההופכי יורד. המקסימום הוא \(a_1=\sqrt2-1\). לכל \(n\ge1\) המכנה גדול מ־ \(2\sqrt n\), לכן \(0<a_n<1/(2\sqrt n)\to0\).`;
  },
  'u02-e13': ({ board, mark }) => {
    const same = trace('factorial-ratio');
    const ratio = r`\frac3{n+1}`;
    mark(1,ratio,'factorial-ratio','color',same);
    mark(2,ratio,'ratio-threshold','color',same);
    mark(3,'a_2=a_3','equal-maxima','under',result);
    mark(4,r`\frac12a_n`,'geometric-factor','under',result);
    board.formal = r`מנת השכנים היא \(3/(n+1)\). המנה גדולה מאחת ב־ \(n=1\), שווה לאחת ב־ \(n=2\), וקטנה מאחת בהמשך. לכן \(a_2=a_3=9/2\) הם המקסימום. לכל \(n\ge5\) המנה לכל היותר חצי, ולכן \(0<a_{5+k}\le a_5(1/2)^k\to0\). האינפימום הוא אפס ואינו מתקבל.`;
  },
  'u02-e14': ({ board, step, mark }) => {
    const candidate = trace('limit-if-exists','condition');
    step(2).tex = r`a_n\to L\quad\Longrightarrow\quad L=\sqrt{2+L}`;
    mark(2,r`L=\sqrt{2+L}`,'provisional-equation','under',candidate);
    mark(5,'(L-2)','root-two','under',{tone:'focus'});
    mark(6,'L=2','limit-candidate','color',candidate);
    mark(7,'a_n<2','induction-bound','under',result);
    mark(8,'(2-a_n)(1+a_n)','positive-factors','under',result);
    mark(9,'1\\le a_n<a_{n+1}<2','proved-convergence','under',result);
    board.formal = r`מתקיים \(1\le a_n<2\) באינדוקציה: הבסיס הוא \(a_1=1\), ואם \(1\le a_n<2\) אז \(1<\sqrt{2+a_n}<2\). נוסף לכך \((2-a_n)(1+a_n)>0\), ולכן \(2+a_n>a_n^2\), ומחיוביות מתקבל \(a_{n+1}>a_n\). הסדרה עולה וחסומה, ולכן קיימת התכנסות. ברציפות השורש הגבול מקיים \(L=\sqrt{2+L}\) וגם \(L\ge1\). פתרון המשוואה נותן \(L=2\).`;
  },
  'u02-e15': ({ board, mark }) => {
    const next = trace('new-summand', 'operation');
    mark(1,r`\frac1{(n+1)^2}`,'positive-increment','color',next);
    mark(3,r`\frac1{(n+1)^2}`,'added-increment','color',next);
    mark(4,r`\frac1{(n+1)^2}`,'bounded-increment','color',next);
    mark(4,r`\frac1n-\frac1{n+1}`,'telescoping-bound','under',result);
    board.formal = r`ההפרש \(a_{n+1}-a_n=1/(n+1)^2\) חיובי. נוכיח באינדוקציה \(a_n\le2-1/n\). הבסיס מתקיים כי \(a_1=1\). בהנחה עבור \(n\ge1\) משתמשים ב־ \(1/(n+1)^2\le1/(n(n+1))=1/n-1/(n+1)\). מכאן \(a_{n+1}\le2-1/(n+1)\). הסדרה עולה וחסומה מלמעלה בשתיים.`;
  },
  'u02-e16': ({ board, mark }) => {
    const square = trace('square-lower','operation');
    mark(2,r`a_n^2+2-2\sqrt2\cdot a_n`,'difference-numerator','color',square);
    mark(3,r`(a-\sqrt2)^2`,'positive-square','color',square);
    mark(4,r`a_{n+1}-\sqrt2\ge0`,'proved-lower','under',result);
    mark(5,'2-a_n^2','difference-nonpositive','under',{tone:'condition'});
    board.formal = r`האיבר הראשון הוא שתיים, וכל עוד האיבר הנוכחי חיובי, גם הבא חיובי. מתקיים \[a_{n+1}-\sqrt2=\frac{(a_n-\sqrt2)^2}{2a_n}\ge0.\] מכאן \(a_n\ge\sqrt2\) לכל \(n\). לכן \(a_{n+1}-a_n=(2-a_n^2)/(2a_n)\le0\), ומתקבל \(\sqrt2\le a_{n+1}\le a_n\le2\).`;
  },
};

export function withSequenceInk(board) {
  return Object.hasOwn(edits, board.id) ? reference(board, edits[board.id]) : board;
}
