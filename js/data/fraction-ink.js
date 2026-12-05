import { reference } from './reference-ink.js';

const r = String.raw;
const trace = (track, tone = 'operation') => ({ track, tone, levels: ['learn','detail'] });

function cancelPair({ step }, from, to, pairs) {
  const marked = pairs.flatMap(([name, a, b, tone]) => [a,b].map(k=>({k,tone,group:name,levels:['learn','detail']})));
  step(from).marks = marked.map(mark=>({ ...mark,t:'color' }));
  step(to).marks = marked.map(mark=>({ ...mark,t:'strike',on:'prev' }));
}

function multiplier({ mark }, left, right) {
  for (const [index, factor] of [left,right].entries()) {
    const group = `common-multiplier-${index}`;
    for (const occurrence of [0,1]) mark(1, factor, `${group}-${occurrence}`, 'color', { occurrence,group,tone:index ? 'focus' : 'operation' });
  }
}

function numericDenominator(edit, left, right, denominator) {
  multiplier(edit,left,right);
  const same=trace('shared-denominator','focus');
  const { mark }=edit;
  mark(2,denominator,'first-denominator','color',same);
  mark(2,denominator,'second-denominator','color',{ ...same,occurrence:1 });
  mark(3,denominator,'retained-denominator','color',same);
}

const edits = {
  f1: edit => cancelPair(edit,1,2,[['six','g1','g2','operation']]),
  f2: edit => cancelPair(edit,1,2,[['linear','c1','c2','operation']]),
  f3: edit => cancelPair(edit,1,2,[['twice-x','a','b','operation']]),
  f4: edit => numericDenominator(edit,r`\op{common}{4}`,r`\op{common}{3}`,'24'),
  f5: edit => numericDenominator(edit,r`\op{common}{3}`,r`\op{common}{2}`,'36'),
  f6: edit => {
    multiplier(edit,r`\op{common}{(x+2)}`,r`\op{common}{x}`);
    const same=trace('shared-denominator','focus'), { mark }=edit;
    for(const n of [2,3,4]) mark(n,'x(x+2)',`denominator-${n}`,'color',same);
    const factor=trace('common-two','operation');
    mark(3,'2x+2','even-sum','color',factor);
    mark(4,'2(x+1)','factored-sum','color',factor);
  },
  f7: edit => {
    multiplier(edit,r`\op{common}{(n+1)}`,r`\op{common}{n}`);
    edit.step(2).tex=r`\frac{\k{p}{n}+1-\k{q}{n}}{n(n+1)}`;
    cancelPair(edit,2,3,[['opposite-indices','p','q','operation']]);
    edit.mark(3,r`\frac{1}{n(n+1)}`,'one-remains','under',{tone:'result'});
  },
  f8: ({ step, mark }) => {
    const inverse=trace('reciprocal-numerator');
    mark(1,r`\frac{5}{2}`,'inverted-divisor','color',inverse);
    mark(2,'5','reciprocal-in-numerator','color',inverse);
    step(2).kind = step(3).kind = 'mult';
    mark(3,r`\frac{15}{8}`,'fraction-result','under',{ tone:'result' });
  },
  f9: edit => {
    edit.mark(1,r`\frac{x^2-1}{x^2}`,'inverted-divisor','under',{tone:'focus'});
    cancelPair(edit,2,3,[['x-factor','a','d','focus'],['plus-one','b','c','operation']]);
  },
  f10: edit => {
    const multiplier=trace('square-multiplier','focus');
    edit.mark(1,r`\op{common}{n^2}`,'numerator-multiplier','color',multiplier);
    edit.mark(1,r`\op{common}{n^2}`,'denominator-multiplier','color',{...multiplier,occurrence:1});
    edit.mark(2,'n^2+n','expanded-numerator','color',multiplier);
    cancelPair(edit,3,4,[['plus-one','p','q','operation']]);
  },
};

export function withFractionInk(ex) {
  return reference(ex, edit => {
    edits[ex.id](edit);
    const { board } = edit;
    board.formal = [board.domain, ...board.steps.map(step => r`<p>${step.what}</p>\[${step.tex}\]`)].filter(Boolean).join('');
  });
}
