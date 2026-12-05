import { reference } from './reference-ink.js';

const r = String.raw;
const trace = (track, tone = 'focus') => ({ track, tone, levels: ['learn','detail'] });
const result = { tone: 'result' };

function affine({ step, mark, anchor, annotate }, coefficient, constant) {
  const cancel = { tone:'operation', group:'remove-constant', levels:['learn','detail'] };
  const a=anchor(step(2),constant,'left-constant'), b=anchor(step(2),constant,'right-constant',1);
  step(2).marks.push(...[a,b].map(k=>({t:'color',k,...cancel})));
  step(3).marks.push(...[a,b].map(k=>({t:'strike',k,on:'prev',...cancel})));
  const same = trace('common-coefficient');
  const division = { tex:r`\frac{${coefficient}x_1}{${coefficient}}=\frac{${coefficient}x_2}{${coefficient}}\quad(${coefficient}x_1=${coefficient}x_2)`, onBoard:true,
    what:'חילקנו את שני האגפים במקדם המשותף.', rule:'מכיוון שהמקדם אינו אפס, המנה שלו בעצמו היא אחת.' };
  mark(3,`${coefficient}x_1`,'left-with-coefficient','color',same);
  annotate(division,r`\frac{${coefficient}x_1}{${coefficient}}`,'left-before-cancel','color',same);
  step(4).expand.push(division);
  mark(4,'x_1','left-after-cancel','color',same);
}

function collision({ mark }, a, b, y) {
  mark(1,`x_1=${a}`,'first-distinct-input','under',{tone:'focus'});
  mark(1,`x_2=${b}`,'second-distinct-input','under',{tone:'operation'});
  const equal = trace('one-output','result');
  mark(2,`=${y}`,'first-output','color',equal);
  mark(3,`=${y}`,'second-output','color',equal);
  mark(4,'f(x_1)=f(x_2)','same-output','color',equal);
}

function quadratic({ mark }, b) {
  const diff = trace('difference-factor');
  const sum = trace('positive-factor','operation');
  mark(3,'(x_2-x_1)','linear-difference','color',diff);
  mark(4,'(x_2-x_1)','factored-difference','color',diff);
  mark(4,`x_2+x_1+${b}`,'factored-sum','color',sum);
  mark(5,`x_2+x_1+${b}`,'positive-sum','color',sum);
}

function crossMultiplication({ step, mark, anchor }, x1, x2, product, constant, coefficient) {
  const domain = trace('denominators','condition');
  mark(1,`${x1}\\ne0`,'first-valid-denominator','color',domain);
  mark(1,`${x2}\\ne0`,'second-valid-denominator','color',domain);
  mark(2,`(${x1})`,'first-cross-multiplier','color',domain);
  mark(2,`(${x2})`,'second-cross-multiplier','color',domain);
  for (const [fragment, name, tone] of [[product,'product','focus'], [constant,'constant','operation']]) {
    const a=anchor(step(3),fragment,`${name}-left`), b=anchor(step(3),fragment,`${name}-right`,1);
    const styles={ group:name,tone,levels:['learn','detail'] };
    step(3).marks.push(...[a,b].map(k=>({t:'color',k,...styles})));
    step(4).marks.push(...[a,b].map(k=>({t:'strike',k,on:'prev',...styles})));
  }
  const division={tex:r`\frac{${coefficient}x_1}{${coefficient}}=\frac{${coefficient}x_2}{${coefficient}}\quad(${coefficient}\ne0)`,onBoard:true,
    what:'חילקנו בשני האגפים במקדם שנותר.',rule:'המנה של המקדם בעצמו היא אחת.'};
  step(5).expand.push(division);
  mark(5,'x_1=x_2','same-input','under',result);
}

function powers({ mark }, lower, upper, power) {
  const compare = trace('order-for-positive-input','condition');
  mark(1,`0\\le u_${lower}<u_${upper}`,'ordered-nonnegative','color',compare);
  const factor = `(u_${upper}-u_${lower})`;
  mark(2,factor,'difference-factor','color',compare);
  mark(3,factor,'positive-difference','color',compare);
  if (power===4) mark(3,`(u_${upper}^2+u_${lower}^2)`,'sum-of-squares','under',result);
}

function cubic({ step, mark, annotate }, coefficient) {
  const factor = trace('difference-of-cubes');
  mark(2,'(x_2-x_1)','cube-factor','color',factor);
  mark(3,'(x_2-x_1)','shared-linear-factor','color',factor);
  const square = trace('quadratic-part','operation');
  const a = r`\frac{x_1^2}2`, b = r`\frac{x_2^2}2`, c = r`\frac{(x_1+x_2)^2}2`;
  const half = { tex:r`${a}+${b}+\left(${a}+x_1x_2+${b}\right)`,onBoard:true,
    what:'פירקנו כל ריבוע לחצאים, וקיבצנו חצי מכל אחד עם המכפלה המעורבת.',rule:'שני החצאים מסתכמים לריבוע המקורי.' };
  annotate(half,r`${a}+x_1x_2+${b}`,'half-square-inputs','color',square);
  const join = { tex:r`${a}+${b}+\frac{x_1^2+2x_1x_2+x_2^2}2`,onBoard:true,
    what:'הכפלנו את המכפלה המעורבת בשתיים במונה ובמכנה ואיחדנו.',rule:'כל המחוברים בסוגריים כתובים כעת במכנה שתיים.' };
  annotate(join,r`\frac{x_1^2+2x_1x_2+x_2^2}2`,'same-denominator','color',square);
  step(4).expand.push(half,join);
  step(4).tex = r`x_1^2+x_1x_2+x_2^2=${a}+${b}+${c}\ge0`;
  mark(4,c,'completed-square','color',square);
  step(5).expand.push({ tex:r`x_2^2+x_1x_2+x_1^2+${coefficient}\ge${coefficient}>0`,onBoard:true,
    what:'הקבוע החיובי מונע מהגורם השני להתאפס.',rule:'שלושת הריבועים אינם שליליים.' });
}

const injectivity = {
  1: edit=>affine(edit,3,'-7'), 2: edit=>collision(edit,'-1','1','6'),
  4: edit=>quadratic(edit,2), 5: edit=>quadratic(edit,5),
  6: edit=>crossMultiplication(edit,'x_1-1','x_2-1','2x_1x_2','-3',-5),
  7: edit=>collision(edit,'0','1','0'), 9: edit=>collision(edit,'0',r`\sqrt2`,'0'),
  10: edit=>affine(edit,5,'+2'), 11: edit=>collision(edit,'-1','1','-6'),
  12: edit=>powers(edit,2,1,2), 13: edit=>quadratic(edit,4), 14: edit=>quadratic(edit,4),
  15: edit=>collision(edit,'-3','-1','-3'),
  16: edit=>crossMultiplication(edit,'x_1+4','x_2+4','3x_1x_2','-8',14),
  17: edit=>crossMultiplication(edit,'2x_1-3','2x_2-3','10x_1x_2','-3',-17),
  18: edit=>cubic(edit,2), 19: edit=>collision(edit,'0','2','0'), 20: edit=>collision(edit,'0','3','0'),
  21: edit=>cubic(edit,5), 22: edit=>collision(edit,'-1','1','3'), 23: edit=>powers(edit,1,2,4),
};

const extensions = {
  1: ({ mark }) => {
    const nonnegative = trace('image-excludes-negative','condition');
    mark(1,'f(-1)=1=f(1)','not-injective','under',{tone:'focus'});
    mark(2,r`x^2\ge0`,'nonnegative-output','color',nonnegative);
    mark(3,r`-1\notin\operatorname{Im}f`,'missing-output','color',nonnegative);
  },
  2: ({ mark, step }) => {
    const same = trace('solve-inverse','operation');
    mark(1,'y+5','add-five','color',same);
    mark(2,r`\frac{y+5}{3}`,'divide-by-three','color',same);
    mark(3,r`\frac{y+5}{3}`,'inverse-formula','color',same);
    step(2).expand.push({ tex:r`\frac{y+5}{3}=\frac{3x}{3}=x\quad(y+5=3x)`,onBoard:true,
      what:'חילקנו בשני האגפים בשלוש.',rule:'המנה של שלוש בעצמו היא אחת.' });
  },
  3: ({ mark }) => {
    const inverse = trace('cube-root');
    mark(1,r`x=\sqrt[3]y`,'solve-as-root','color',inverse);
    mark(2,r`\sqrt[3]y`,'witness-to-every-output','color',inverse);
    mark(3,'x_1=x_2','proved-injective','under',result);
  },
  4: ({ mark }) => {
    const sign = trace('odd-sign','condition');
    mark(2,'-x','negative-input','color',sign);
    mark(3,'-f(x)','opposite-output','color',sign);
  },
  5: ({ mark }) => {
    const asymmetry = trace('asymmetric-domain','condition');
    mark(1,r`-1\notin D`,'counterpart-missing','color',asymmetry);
    mark(2,r`-x\notin D`,'symmetry-fails','color',asymmetry);
  },
};

export function withMappingInk(board) {
  const edit = board.id.startsWith('u06-ext-') ? extensions[board.id.slice(8)] : injectivity[board.id.slice(5)];
  return edit ? reference(board,edit) : board;
}
