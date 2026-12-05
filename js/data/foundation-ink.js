import { reference } from './reference-ink.js';

const r = String.raw;
const trace = (track, tone = 'focus') => ({ track, tone, levels: ['learn', 'detail'] });
const result = { tone: 'result' };

const edits = {
  'u01-e1': ({ board, step, mark, annotate }) => {
    mark(1, r`\frac{10}{9}`, 'reciprocal-divisor', 'under', { tone: 'focus' });
    const pair3 = trace('factor-three'), pair2 = trace('factor-two', 'operation');
    mark(2, r`3\cdot10`, 'product-top', 'under', { tone: 'focus' });
    step(3).marks = [['a','d',pair3], ['b','c',pair2]].flatMap(([a,b,style]) => [a,b].map(k => ({ t: 'color', k, ...style })));
    step(4).marks = [['a','d',pair3], ['b','c',pair2]].flatMap(([a,b,style]) => [a,b].map(k => ({ t: 'strike', k, on: 'prev', ...style })));
    const ones = { tex: r`\frac33=1,\qquad\frac22=1`, onBoard: true, what: 'כל זוג גורמים תורם אחת.', rule: 'המנה של מספר שונה מאפס בעצמו היא אחת.' };
    annotate(ones, r`\frac33`, 'three-to-one', 'color', pair3);
    annotate(ones, r`\frac22`, 'two-to-one', 'color', pair2);
    step(4).expand.push(ones);
    mark(5, r`\frac56`, 'fraction-answer', 'under', result);
    board.formal = r`המחלק שונה מאפס. מחליפים חלוקה בכפל בהופכי, מפרקים לגורמים ומצמצמים \[\frac34\div\frac9{10}=\frac34\cdot\frac{10}9=\frac{3\cdot2\cdot5}{2\cdot2\cdot3\cdot3}=\frac56.\]`;
  },
  'u01-e2': ({ board, step, mark }) => {
    mark(1, 'x+3', 'retained-factor', 'color', trace('difference-of-squares', 'operation'));
    const common = { tone: 'focus', group: 'shared-factor' };
    step(1).marks = step(1).marks.filter(mark => !['a','b'].includes(mark.k)).concat(['a','b'].map(k => ({ t: 'color', k, ...common })));
    step(2).marks = ['a','b'].map(k => ({ t: 'strike', k, on: 'prev', ...common }));
    mark(2, 'x+3', 'alone-factor', 'color', trace('difference-of-squares', 'operation'));
    board.formal = r`עבור \(x\ne3\) מתקיים \[\frac{x^2-9}{x-3}=\frac{(x-3)(x+3)}{x-3}=x+3.\] הגורם \(x-3\) מצטמצם לאחת בתחום המקורי.`;
  },
  'u01-e4': ({ board, mark }) => {
    const low = trace('absolute-lower'), high = trace('absolute-upper', 'operation');
    mark(1, '-5', 'distance-lower', 'color', low);
    mark(1, '<5', 'distance-upper', 'color', high);
    mark(2, '-4', 'shifted-lower', 'color', low);
    mark(2, '<6', 'shifted-upper', 'color', high);
    mark(3, '-2', 'scaled-lower', 'color', low);
    mark(3, '<3', 'scaled-upper', 'color', high);
    board.formal = r`מפתחים את הערך המוחלט לפי תנאי המרחק, מוסיפים אחת לכל אחד משלושת החלקים, ומחלקים בגורם החיובי שתיים. \[|2x-1|<5\iff -5<2x-1<5\iff-4<2x<6\iff-2<x<3.\] קבוצת הפתרונות היא \((-2,3)\).`;
  },
  'u01-e5': ({ board, mark }) => {
    const hole = trace('excluded-domain', 'condition'), zero = trace('included-zero', 'result');
    mark(1, 'x=-1', 'pole', 'circle', { ...hole, pad: 3 });
    mark(1, 'x=2', 'zero', 'circle', { ...zero, pad: 3 });
    mark(2, r`\times`, 'invalid-column', 'color', hole);
    mark(2, '0', 'zero-column', 'color', zero);
    mark(3, 'x<-1', 'left-interval', 'under', hole);
    mark(3, r`x\ge2`, 'right-interval', 'under', zero);
    board.formal = r`התחום הוא \(x\ne-1\). נקודת האפס של המונה היא \(2\). היחס חיובי כאשר שני הגורמים שליליים, כלומר \(x<-1\), או כששניהם חיוביים, כלומר \(x>2\). בנקודה \(2\) המונה מתאפס והמכנה אינו אפס. לכן הפתרון הוא \((-\infty,-1)\cup[2,\infty)\).`;
  },
  'u01-e6': ({ board, mark }) => {
    const joint = trace('overlap-restrictions');
    mark(2, r`-2<x\le4`, 'belongs-a', 'under', joint);
    mark(2, r`1\le x<5`, 'belongs-b', 'under', joint);
    mark(3, '[1,4]', 'overlap', 'brace', { ...joint, labelTex: r`1\le x\le4` });
    mark(5, '(-2,5)', 'union-result', 'under', result);
    board.formal = r`בחיתוך חייבים לקיים את שני התנאים, ולכן \(A\cap B=[1,4]\). לאיחוד מספיק להשתייך לאחת הקבוצות. מאחר שהן חופפות ומכסות ברצף את כל הנקודות בין הקצוות, \(A\cup B=(-2,5)\).`;
  },
  'u01-e7': ({ board, step, mark, annotate }) => {
    const common = trace('expand-by-x', 'operation');
    mark(1, r`\op{common}{x}`, 'multiplier-top', 'color', common);
    mark(1, r`\op{common}{x}`, 'multiplier-bottom', 'color', { ...common, occurrence: 1 });
    const numerator = { tex: r`x\left(1+\frac2x\right)=x\cdot1+x\cdot\frac2x=x+2\quad(x\ne0)`, onBoard: true,
      what: 'פילגנו את גורם ההרחבה במונה.', rule: 'מכפילים כל מחובר באותו גורם. בשבר מצטמצם הקלט ונשאר שתיים.' };
    annotate(numerator, 'x', 'outside-x', 'color', common);
    annotate(numerator, r`x\cdot\frac2x`, 'expanded-fraction', 'color', common);
    step(2).expand.unshift(numerator);
    mark(2, 'x+2', 'reduced-numerator', 'color', common);
    board.formal = r`הביטוי מוגדר עבור \(x\ne0,2\). כופלים את שתי הקומות ב־ \(x\) ומפלגים בכל אחת. מתקבל \[\frac{x(1+2/x)}{x(1-2/x)}=\frac{x+2}{x-2}.\] ההגבלות מהביטוי המקורי נשארות.`;
  },
  'u01-e8': ({ board, step, mark }) => {
    const candidate = trace('extraneous-root', 'condition');
    mark(3, '(x-3)', 'first-factor', 'under', { tone: 'focus' });
    mark(3, '(x+2)', 'second-factor', 'under', { tone: 'condition' });
    mark(4, 'x=-2', 'candidate', 'color', candidate);
    mark(5, r`2\neq-2`, 'failed-check', 'color', candidate);
    step(5).trap = { tex: r`x=-2\quad\k{false-solution}{\sqrt4=-2}`, marks: [{ t:'strike', k:'false-solution', tone:'error' }],
      at: -2, check: x=>Math.sqrt(x+6)!==x, why: r`העלאה בריבוע מטשטשת את הסימן. למשל \(2^2=(-2)^2\), אבל \(2\ne-2\). לכן בודקים במשוואה המקורית.` };
    board.formal = r`השורש אי־שלילי, ולכן פתרון חייב לקיים \(x\ge0\). בריבוע מקבלים \(x^2-x-6=0\iff(x-3)(x+2)=0\). מבין המועמדים \(3\) ו־ \(-2\), רק \(3\) אי־שלילי, והוא גם מקיים \(\sqrt{3+6}=3\). לכן הפתרון היחיד הוא \(3\).`;
  },
  'u01-e10': ({ board, step, mark }) => {
    const induction = trace('apply-hypothesis', 'operation');
    step(3).tex = step(3).tex.replace('P(k+1):', r`\underbrace{P(k+1)}_{\text{?}}:`);
    mark(2, '2k+1', 'assumed-bound', 'color', induction);
    mark(5, '(2k+1)', 'substituted-hypothesis', 'color', induction);
    mark(6, '6k+3', 'bound-expanded', 'under', { tone: 'operation' });
    mark(7, '2k+3', 'bound-target', 'under', result);
    board.formal = r`עבור \(n=1\) מתקיים \(3=2\cdot1+1\). נניח \(3^k\ge2k+1\) עבור \(k\ge1\). כפל בשלוש החיובי נותן \[3^{k+1}\ge3(2k+1)=6k+3\ge2k+3=2(k+1)+1.\] אי־השוויון האחרון נובע מ־ \(4k\ge0\). כך הוכחנו את מעבר האינדוקציה.`;
  },
  'u01-e11': ({ board, step, mark, anchor }) => {
    const p = r`\frac1{k+1}`;
    mark(3, r`\frac{2}{(k+1)(k+3)}`, 'new-summand', 'under', { tone: 'focus' });
    const minus = anchor(step(5), `-${p}`, 'negative-summand'), plus = anchor(step(5), p, 'positive-summand', 1);
    const pair = { group: 'opposites', tone: 'operation' };
    step(5).marks.push(...[minus,plus].map(k => ({ t: 'color', k, ...pair })));
    step(6).marks.push(...[minus,plus].map(k => ({ t: 'strike', k, on:'prev', ...pair })));
    board.formal = r`ב־ \(n=2\) שני האגפים הם \(1/4\). בהנחת הנוסחה עבור \(k\ge2\), מוסיפים את האיבר הבא, ששווה ל־ \(\frac1{k+1}-\frac1{k+3}\). המחובר החדש \(\frac1{k+1}\) מבטל את המחובר הנגדי מהנחת האינדוקציה. לכן \[S_{k+1}=\frac56-\frac1{k+2}-\frac1{k+3},\] כנדרש.`;
  },
  'u01-e12': ({ board, mark }) => {
    const common = trace('factored-k-plus-one', 'operation');
    mark(3, '(k+1)', 'difference-first-factor', 'color', common);
    mark(3, '(k+1)', 'difference-second-factor', 'color', { ...common, occurrence: 1 });
    mark(4, '(k+1)', 'outside-difference', 'color', { ...common, occurrence: 2 });
    mark(5, '(k-2)', 'non-negative', 'brace', { tone: 'result', labelTex: r`k\ge5\Rightarrow k-2>0` });
    board.formal = r`ב־ \(n=5\) מתקיים \(2^5=32\ge30\). נניח \(2^k\ge k(k+1)\) עבור \(k\ge5\). מתקיים \[2k(k+1)-(k+1)(k+2)=(k+1)(k-2)\ge0.\] לכן \(2^{k+1}\ge2k(k+1)\ge(k+1)(k+2)\), כנדרש.`;
  },
  'u01-e13': ({ board, step, mark, anchor }) => {
    const pairK = trace('old-factorial', 'focus'), pair2K = trace('double-factorial', 'operation');
    mark(2, r`\frac{(k!)^2}{(2k)!}`, 'ratio-reciprocal', 'under', { tone: 'focus' });
    for (const [term, key, style] of [['(k!)^2', 'factorial-k', pairK], ['(2k)!','factorial-2k',pair2K]]) {
      const a = anchor(step(3),term,`${key}-a`), b = anchor(step(3),term,`${key}-b`,1);
      const group = { group: style.track, tone: style.tone, levels: style.levels };
      step(3).marks.push(...[a,b].map(k=>({t:'color',k,...group})));
      step(4).marks.push(...[a,b].map(k=>({t:'strike',k,on:'prev',...group})));
    }
    mark(5, r`\frac{k-1}{k+1}`, 'ratio-excess', 'brace', { tone: 'result', labelTex: r`k\ge2` });
    board.formal = r`מתקיים \(B_2=6\). עבור \(k\ge2\), פירוק העצרות נותן \[\frac{B_{k+1}}{B_k}=\frac{(2k+2)(2k+1)}{(k+1)^2}=\frac{2(2k+1)}{k+1}=3+\frac{k-1}{k+1}\ge3.\] לכן מהנחת האינדוקציה \(B_k\ge 6\cdot3^{k-2}\) נקבל \(B_{k+1}\ge6\cdot3^{k-1}\).`;
  },
  'u01-e14': ({ board, mark }) => {
    const same = trace('power-seven', 'operation');
    mark(3, r`7^{2k+1}`, 'original-power', 'color', same);
    mark(4, r`7^{2k+1}`, 'carried-power', 'color', same);
    mark(5, r`5m+4\cdot7^{2k+1}`, 'integer-quotient', 'brace', { tone: 'result', labelTex: r`5m+4\cdot7^{2k+1}\in\mathbb Z` });
    board.formal = r`עבור \(n=0\) מתקבל \(T_0=11\). מהנחת האינדוקציה \(T_k=11m\) עם \(m\in\mathbb Z\), ופירוק החזקות, נקבל \[T_{k+1}=5T_k+44\cdot7^{2k+1}=11(5m+4\cdot7^{2k+1}).\] הסוגריים שלמים, ולכן גם \(T_{k+1}\) מתחלק ב־ \(11\).`;
  },
  'u01-e15': ({ board, mark }) => {
    const same = trace('shared-power-two', 'operation');
    mark(2, '(k+1)(k+2)2^k', 'next-product', 'under', { tone: 'focus' });
    mark(3, '2^k', 'old-sum-power', 'color', same);
    mark(3, '2^k', 'new-term-power', 'color', { ...same, occurrence: 1 });
    mark(4, '2^k', 'extracted-power', 'color', same);
    mark(5, '2(k^2+k+2)', 'factor-created', 'under', { tone: 'operation' });
    board.formal = r`ב־ \(n=1\) שני האגפים הם שתיים. נניח \(S_k=2^k(k^2-k+2)-2\). מוסיפים את האיבר הבא ומוציאים את \(2^k\) כגורם משותף. \[\begin{aligned}S_{k+1}&=2^k[(k^2-k+2)+(k+1)(k+2)]-2\\&=2^{k+1}(k^2+k+2)-2.\end{aligned}\] מאחר ש־ \((k+1)^2-(k+1)+2=k^2+k+2\), זוהי נוסחת האינדוקציה עבור \(k+1\).`;
  },
  'u01-e16': ({ board, mark }) => {
    const low = trace('lower-comparison'), high = trace('upper-comparison', 'operation');
    mark(3, '2^{k+2}', 'proved-lower', 'color', low);
    mark(4, '3^{k+2}', 'proved-upper', 'color', high);
    mark(5, '2^{k+2}', 'combined-lower', 'color', low);
    mark(5, '3^{k+2}', 'combined-upper', 'color', high);
    board.formal = r`עבור \(n=0,1\) החסמים מתקיימים בהצבה. נניח את שני החסמים ב־ \(k\) וב־ \(k+1\). לפי הנסיגה ומכיוון שהמקדמים חיוביים, \[\begin{aligned}a_{k+2}&\ge 2\cdot2^{k+1}+2^k=5\cdot2^k\ge2^{k+2},\\a_{k+2}&\le 2\cdot3^{k+1}+3^k=7\cdot3^k\le3^{k+2}.\end{aligned}\] בכך הוכחנו את המעבר על שני איברים עוקבים.`;
  },
};

export function withFoundationInk(board) {
  return Object.hasOwn(edits, board.id) ? reference(board, edits[board.id]) : board;
}
