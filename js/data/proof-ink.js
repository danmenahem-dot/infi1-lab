import { reference } from './reference-ink.js';

const r = String.raw;
const trace = (track, tone = 'focus') => ({ track, tone, levels: ['learn', 'detail'] });
const result = { tone: 'result' };

const edits = {
  'u04-e1': ({ mark }) => {
    const goal = trace('epsilon-goal');
    mark(1,r`\frac1n`,'exact-gap','color',goal);
    mark(2,r`\frac1n`,'gap-inequality','color',goal);
    mark(3,r`n>\frac1\varepsilon`,'threshold','brace',{ tone:'condition',labelTex:r`\varepsilon>0` });
    mark(4,r`\frac1n<\varepsilon`,'epsilon-conclusion','under',result);
  },
  'u04-e2': ({ mark }) => {
    const common = trace('multiply-limit','operation');
    mark(1,r`-2(2n+3)`,'multiply-entire-denominator','color',common);
    mark(2,r`-4n-6`,'distributed-minus','color',common);
    const bound = trace('simple-gap','result');
    mark(4,r`\frac5{2n}`,'upper-gap','color',bound);
    mark(5,r`\frac5{2n}`,'solve-upper-gap','color',bound);
    mark(6,r`\frac5{2n}`,'apply-upper-gap','color',bound);
  },
  'u04-e3': ({ mark }) => {
    const building = trace('lower-product','operation');
    mark(1,'n(n-2)','factored-expression','color',building);
    mark(2,'n(n-2)','compare-product','color',building);
    mark(2,r`n\ge3`,'when-factor-positive','under',{tone:'condition'});
    mark(3,r`\max\{3,\lfloor M\rfloor+1\}`,'choose-maximum','under',{tone:'condition'});
    mark(4,'n(n-2)','apply-comparison','color',building);
    mark(4,'n>M','passed-height','under',result);
  },
  'u04-e4': ({ mark }) => {
    const sign = trace('negative-square-direction','condition');
    mark(1,r`-n^2<-M`,'negative-side','color',sign);
    mark(1,'n^2>M','positive-side','color',sign);
    mark(2,'n^2>M','used-positive-side','color',sign);
    mark(3,r`\lfloor\sqrt M\rfloor+1`,'chosen-n','under',{tone:'focus'});
    mark(4,r`-n^2<-M`,'original-inequality','color',sign);
  },
  'u04-e5': ({ mark }) => {
    const plus = trace('positive-subsequence'), minus = trace('negative-subsequence','condition');
    mark(1,'a_{2k}=(-1)^{2k}=1','positive-values','color',plus);
    mark(1,'a_{2k-1}=(-1)^{2k-1}=-1','negative-values','color',minus);
    mark(2,r`\left|1-L\right|`,'distance-to-one','color',plus);
    mark(2,r`\left|-1-L\right|`,'distance-to-minus-one','color',minus);
    mark(3,r`\ge1`,'one-gap-large','under',result);
    mark(4,r`\varepsilon_0=1`,'fixed-epsilon','under',{tone:'condition'});
  },
  'u04-e7': ({ step, mark }) => {
    step(2).tex = r`a_n\to L\quad\Longrightarrow\quad L^2-L-12=(L-4)(L+3)=0`;
    const value = trace('limit-candidate','condition');
    mark(2,'(L-4)','possible-four','color',value);
    mark(3,'a_n>4','proved-four-bound','under',result);
    mark(4,'(a_n-4)(a_n+3)','positive-product','brace',{tone:'result',labelTex:'a_n>4'});
    mark(5,'L=4','proved-four','color',value);
  },
  'u04-e8': ({ step, mark }) => {
    step(2).tex = r`\begin{aligned}&a_n\to L,\quad L\ge2\\&\Longrightarrow\quad L=4-\frac3L\quad\Longrightarrow\quad L^2=4L-3\end{aligned}`;
    const pending = trace('fixed-point','condition');
    mark(4,'L=3','candidate-three','color',pending);
    mark(5,r`2\le a_n<3`,'invariant-interval','under',result);
    const common = trace('shared-a','operation');
    mark(6,r`\frac3{a_n}`,'existing-denominator','color',common);
    mark(7,r`\frac{4a_n-3-a_n^2}{a_n}`,'combined-fraction','color',common);
    mark(8,'(3-a_n)(a_n-1)','strictly-positive-factors','under',result);
    mark(9,'L=3','confirmed-three','color',pending);
  },
  'u04-e9': ({ step, mark }) => {
    step(2).tex = r`a_n\to L\quad\Longrightarrow\quad L=2-L\iff L=1`;
    const candidate = trace('false-limit-candidate','condition');
    mark(2,'L=1','possible-one','color',candidate);
    mark(3,r`\left|a_n-1\right|`,'distance-to-one','color',candidate);
    mark(4,'a_{2k-1}=0','odd-subsequence','under',{tone:'focus'});
    mark(4,'a_{2k}=2','even-subsequence','under',{tone:'operation'});
    mark(5,r`\ge1`,'fixed-obstruction','under',{tone:'condition'});
  },
  'u04-e10': ({ mark }) => {
    const lower = trace('square-growth','operation');
    mark(1,'a_n^2+2','increment-two','under',lower);
    mark(2,'a_n^2+2','induction-increment','color',lower);
    mark(3,r`\sqrt{2n-1}`,'increasing-lower','under',result);
    mark(4,r`\frac{M^2+1}2`,'chosen-threshold','under',{tone:'condition'});
  },
  'u04-e11': ({ mark }) => {
    const conjugate = r`\sqrt{n+1}+\sqrt n`;
    const same = trace('positive-conjugate','operation');
    mark(2,conjugate,'multiply-by-conjugate','color',same);
    mark(3,conjugate,'unchanged-denominator','color',same);
    mark(4,conjugate,'compare-denominator','color',same);
    const gap = trace('square-root-bound','result');
    mark(4,r`\frac1{\sqrt n}`,'upper-gap','color',gap);
    mark(5,r`\frac1{\sqrt n}`,'solve-upper-gap','color',gap);
    mark(6,r`\frac1{\sqrt n}`,'apply-upper-gap','color',gap);
  },
  'u04-e12': ({ mark }) => {
    const common = trace('distribute-the-two','operation');
    mark(1,r`-2(n^2+n+1)`,'multiply-all','color',common);
    mark(2,r`-2n^2-2n-2`,'distribute-all','color',common);
    const rest = trace('remaining-numerator');
    mark(2,'-2n-1','negative-numerator','color',rest);
    mark(3,'2n+1','positive-magnitude','color',rest);
    mark(4,'2n+1','compared-numerator','color',rest);
    mark(5,r`\frac2n`,'simplified-bound','under',result);
    mark(6,r`\frac2\varepsilon`,'discovered-threshold','under',{tone:'condition'});
  },
  'u04-e13': ({ mark }) => {
    const root = r`\sqrt{n^2+n}+n`;
    const initial = trace('conjugate-S');
    mark(1,root,'first-conjugate','color',initial);
    mark(2,root,'algebraically-kept','color',initial);
    mark(3,r`\frac{2n-S}{2S}`,'combined-denominator','under',{tone:'operation'});
    const negative = trace('numerator-rationalization','operation');
    mark(4,r`n-\sqrt{n^2+n}`,'negative-numerator','color',negative);
    mark(5,r`-\frac nS`,'rationalized-numerator','color',negative);
    mark(6,r`-\frac n{2S^2}`,'simplified-double-fraction','color',negative);
    const bound = trace('epsilon-bound','result');
    mark(7,r`\frac1{8n}`,'one-over-eight-n','color',bound);
    mark(8,r`\frac1{8n}`,'one-over-eight-n-applied','color',bound);
  },
  'u04-e14': ({ mark }) => {
    const rest = trace('positive-remainder','operation');
    const rem = r`\frac{n+2}{n^2+n}`;
    mark(1,rem,'division-remainder','color',rest);
    mark(2,rem,'positive-remainder','color',rest);
    const lower = trace('linear-lower','result');
    mark(2,'n-1','linear-lower','color',lower);
    mark(3,'n-1','solving-threshold','color',lower);
    mark(4,'n-1','applied-threshold','color',lower);
  },
  'u04-e15': ({ mark }) => {
    const high = trace('subsequence-one'), low = trace('subsequence-zero','operation');
    mark(1,'a_{4k+1}','near-one','color',high);
    mark(1,'a_{4k}','near-zero','color',low);
    mark(2,r`a_{4k+1}\to1`,'limit-one','color',high);
    mark(2,r`a_{4k}\to0`,'limit-zero','color',low);
    mark(3,r`>\frac12`,'true-separation','under',{tone:'condition'});
    mark(4,r`<\frac14+\frac14=\frac12`,'contradictory-separation','under',{tone:'condition'});
  },
  'u04-e16': ({ step, mark }) => {
    step(2).tex = r`a_n\to L\quad\Longrightarrow\quad L=\frac{L^2+6}5\quad\Longrightarrow\quad5L=L^2+6`;
    const lower = trace('root-two','condition');
    mark(4,'L=2','candidate-two','color',lower);
    mark(5,'0<a_n<2','induction-interval','under',result);
    const grouping = trace('common-denominator','operation');
    mark(6,r`\frac{a_n^2+6}5`,'existing-fraction','color',grouping);
    mark(7,r`\frac{a_n^2+6-5a_n}5`,'combined-fraction','color',grouping);
    mark(8,'(a_n-2)(a_n-3)','product-of-negatives','brace',{tone:'result',labelTex:r`a_n<2<3`});
    mark(9,'L=2','confirmed-two','color',lower);
  },
};

export function withProofInk(board) {
  return Object.hasOwn(edits, board.id) ? reference(board, edits[board.id]) : board;
}
