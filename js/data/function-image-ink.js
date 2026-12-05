import { reference } from './reference-ink.js';

const r = String.raw;
const trace = (track, tone = 'focus') => ({ track, tone, levels: ['learn', 'detail'] });
const result = { tone: 'result' };

// המספרים מציינים שורות שבהן נשמר אותו תנאי. קצוות וענפים נבחרו לכל תרגיל.
const domains = {
  1: [[[1,2], r`\mathbb R\setminus\{3\}`]],
  2: [[[1,2], r`[5,\infty)`]],
  3: [[[1,2], r`(7,\infty)`]],
  4: [[[1,2], r`(-\infty,-3]\cup[3,\infty)`]],
  5: [[[1,2], '(-3,3)']],
  6: [[[1,2], '[2,5)'], [[3,4],r`(5,\infty)`]],
  7: [[[1,2], r`\mathbb R\setminus\{-4,4\}`]],
  8: [[[1,2], r`(-\infty,-5)\cup(5,\infty)`]],
  9: [[[1,2,3,4],r`(-\infty,-2]`], [[5,6],'[2,5)']],
  10: [[[1,2],r`(-\infty,-4]\cup[4,\infty)`]],
  11: [[[1,2],'(-4,4)']],
  12: [[[1,2],r`(-\infty,7)`]],
  13: [[[1,2],'[-3,2)'], [[3,4],r`(2,\infty)`]],
  15: [[[1,2,3,4],r`(-\infty,-3]\cup[3,\infty)`]],
  16: [[[1,2,3,4],r`(-\infty,-3)\cup(3,\infty)`]],
  17: [[[1,2,3,4],r`(-\infty,-3]`], [[5,6],'[3,6)']],
};

export function withDomainInk(ex) {
  const groups = domains[ex.id.slice(5)];
  if (!groups) return ex;
  return reference(ex, ({ board, step, mark }) => {
    const end = board.steps.length;
    for (const [index, [sequence, range]] of groups.entries()) {
      const style = trace(`domain-condition-${index}`, index ? 'condition' : 'focus');
      for (const i of sequence) mark(i, step(i).tex, `condition-${i}`, i === sequence[0] ? 'frame' : 'color', style);
      mark(end, range, `accepted-range-${index}`, 'color', style);
    }
  });
}

function parabola({ mark }, bound, witness, interval) {
  const confine = trace('boundary-and-witness', 'result');
  mark(2,bound,'necessary-bound','color',confine);
  mark(3,witness,'sufficient-for-witness','color',confine);
  mark(4,interval,'image-interval','under',confine);
}

function reciprocalQuadratic({ mark, step }, upper, radicand, numerator, offset, interval) {
  const bound = trace('upper-image-end','result');
  mark(2,upper,'upper-from-denominator','color',bound);
  mark(4,upper,'upper-from-isolation','color',bound);
  mark(5,interval,'bounded-positive-range','color',bound);
  mark(3,radicand,'value-of-square','under',{tone:'operation'});
  step(3).expand.splice(1, 0, { tex: r`\frac{y(x^2+${offset})}{y}=\frac{${numerator}}{y}\quad(y>0)`,
    what: 'כתבנו את החלוקה במקדם בשני האגפים.', rule: 'הפלט חיובי לפי החסם ולכן המכנה החדש אינו אפס.' });
}

function linearFraction({ step, mark, annotate }, values) {
  const { num, linear, offset, other, right, coefficient, solution } = values;
  const same = trace('image-distribution');
  step(2).tex = r`\k{outer-y}{y}\left(\k{linear-piece}{${linear}}\k{constant-piece}{${offset}}\right)=${num}`;
  step(2).marks = ['linear-piece','constant-piece'].map(to=>({ t:'arrow', k:'outer-y', to, ...same }));
  const product = { tex: r`${linear}y${offset}y=${num}\quad(y=f(x))`, onBoard:true,
    what:'כפלנו את הפלט בכל אחד משני המחוברים במכנה.', rule:'חוק הפילוג, כולל סימן המחובר הקבוע.' };
  annotate(product,`${offset}y`,'constant-times-y','color',same);
  const isolated = { tex:r`${linear}y-${other}=${right}\quad(y=f(x))`,onBoard:true,
    what:'אספנו את המחוברים שמכילים את הקלט בצד אחד.',rule:'מחסרים את אותם מחוברים משני האגפים ושומרים על שוויון.' };
  annotate(isolated,right,'moved-constant','color',same);
  step(3).expand = [product,
    { tex:r`(${linear}y${offset}y)-${other}-(${offset}y)=(${num})-${other}-(${offset}y)\quad`,
      what:'כתבנו במפורש את החיסור בשני האגפים.',rule:'חיסור מחובר שלילי שקול להוספת הנגדי.' },isolated];
  mark(3,r`\left(${coefficient}\right)`,'coefficient','under',{tone:'operation'});
  step(4).expand.unshift({ tex:r`\frac{(${coefficient})x}{${coefficient}}=\frac{${right}}{${coefficient}}\quad(${coefficient}\ne0)`,
    what:'חילקנו במקדם בשני האגפים והשארנו את הקלט לבדו.',rule:'בודקים שהמקדם שונה מאפס לפני הצמצום.' });
  mark(4,solution,'solution-of-isolation','under',result);
  mark(5,'0\\cdot x','zero-coefficient','under',{tone:'condition'});
}

function restrictedSquare({ mark }, radicand, range) {
  const same = trace('square-respects-domain','operation');
  mark(2,radicand,'square-after-isolation','color',same);
  mark(3,r`\sqrt{${radicand}}`,'root-witness','color',same);
  mark(4,r`\sqrt{${radicand}}`,'witness-in-domain','color',same);
  mark(5,radicand,'valid-values-under-root','color',same);
  mark(6,range,'exact-image','under',result);
}

const images = {
  1: edit => parabola(edit,r`\ge0`,r`y\ge0`,r`[0,\infty)`),
  2: edit => parabola(edit,r`\ge3`,r`y\ge3`,r`[3,\infty)`),
  3: edit => parabola(edit,r`\le 3`,r`y\le 3`,r`(-\infty,3]`),
  4: edit => reciprocalQuadratic(edit,r`\le1`,r`\frac{1}{y}-1`,1,1,r`\left(0,1\right]`),
  5: edit => reciprocalQuadratic(edit,r`\le\frac{1}{2}`,r`\frac{2}{y}-4`,2,4,r`\left(0,\frac{1}{2}\right]`),
  7: edit => linearFraction(edit,{ num:'3x+2',linear:'x',offset:'-4',other:'3x',right:'4y+2',coefficient:'y-3',solution:r`\frac{4y+2}{y-3}` }),
  8: edit => restrictedSquare(edit,'y+4','[-3,5]'),
  9: edit => restrictedSquare(edit,'y+4','[-4,5]'),
  10: edit => parabola(edit,r`\ge-7`,r`y\ge-7`,r`[-7,\infty)`),
  11: edit => parabola(edit,r`\le 8`,r`y\le 8`,r`(-\infty,8]`),
  12: edit => reciprocalQuadratic(edit,r`\le\frac{1}{2}`,r`\frac{3}{y}-6`,3,6,r`\left(0,\frac{1}{2}\right]`),
  13: edit => reciprocalQuadratic(edit,r`\le2`,r`\frac{4}{y}-2`,4,2,r`\left(0,2\right]`),
  14: edit => linearFraction(edit,{ num:'5x-1',linear:'2x',offset:'+3',other:'5x',right:'-3y-1',coefficient:'2y-5',solution:r`\frac{-3y-1}{2y-5}` }),
  15: ({ step, mark }) => {
    const coefficient = trace('condition-for-division','condition');
    mark(2,r`\left(y-2\right)`,'left-coefficient','color',coefficient);
    mark(2,r`\left(y-2\right)`,'right-coefficient','color',{...coefficient,occurrence:1});
    mark(3,r`y\ne2`,'may-divide','color',coefficient);
    mark(4,'y=2','cannot-divide','color',coefficient);
    step(5).tex = r`\frac{2\k{numerator-factor}{(x-2)}}{\k{denominator-factor}{x-2}}=2`;
    step(5).marks = ['numerator-factor','denominator-factor'].map(k=>({ t:'strike',k,tone:'operation',group:'cancel-factor' }));
    mark(6,r`\{2\}`,'constant-image','under',result);
  },
  16: ({ step, mark, anchor }) => {
    // בדיקת הקלט שמצאנו, שורה אחר שורה: מחיקה של 9 ושל 9− בקו בולט, ומסגרת סביב התשובה
    const line = (tex, what, rule) => ({ tex, what, rule, onBoard: true });
    const substituted = line(r`f\left(\sqrt{9-y^2}\right)=\sqrt{9-\left(\sqrt{9-y^2}\right)^2}`, 'הצבנו את הקלט שמצאנו במקום כל x בנוסחה.', 'מחליפים כל x, כולל זה שבריבוע.');
    const squared = line(r`=\sqrt{9-\left(9-y^2\right)}`, 'ריבוע של שורש מחזיר את מה שבתוכו.', r`\(\left(\sqrt a\right)^2=a\) כאשר \(a\ge0\). כאן \(9-y^2\ge0\) כי \(y\le3\).`);
    const opened = line(r`=\sqrt{9-9+y^2}`, 'פתחנו את הסוגריים: המינוס הופך את הסימן של שני המחוברים.', 'מינוס לפני סוגריים הופך כל מחובר.');
    const pair = [anchor(opened, '9', 'nine'), anchor(opened, '-9', 'minus-nine')];
    const cleared = line(r`=\sqrt{y^2}`, 'מחקנו את 9 ואת 9− ונשאר y².', 'מחובר ונגדו מצטמצמים לאפס.');
    cleared.marks = pair.map(k => ({ t: 'strike', k, on: 'prev', group: 'cancel-nines', tone: 'operation', levels: ['learn', 'detail'] }));
    const absolute = line(r`=\left|y\right|`, 'שורש של ריבוע הוא ערך מוחלט.', r`\(\sqrt{y^2}=|y|\), ולא \(y\).`);
    const done = line(r`=\k{answer}{y}`, 'הערך המוחלט של y שווה ל־ y כי y אינו שלילי.', r`\(|y|=y\) כאשר \(y\ge0\).`);
    done.marks = [{ t: 'frame', k: 'answer', group: 'cancel-nines', tone: 'result', levels: ['learn', 'detail'] }];
    step(4).expand = [substituted, squared, opened, cleared, absolute, done];
    const endpoint = trace('actual-upper-end','result');
    mark(2,'9-x^2','radicand-bound','under',{tone:'operation'});
    mark(3,r`\le3`,'function-bound','color',endpoint);
    mark(4,'[0,3]','admissible-values','color',endpoint);
    mark(5,'[0,3]','attained-range','color',endpoint);
  },
  17: edit => restrictedSquare(edit,'y+2','[-2,7]'),
  18: edit => restrictedSquare(edit,'y','[0,9)'),
  19: ({ mark }) => {
    const reciprocal = trace('positive-reciprocal','condition');
    mark(2,r`\frac1y`,'isolated-reciprocal','color',reciprocal);
    mark(3,r`\frac1y`,'domain-test','color',reciprocal);
    mark(4,r`\frac1{5}\le y\le\frac1{2}`,'inverted-order','color',reciprocal);
    mark(5,r`\left[\frac1{5},\frac1{2}\right]`,'bounded-image','under',result);
  },
  20: edit => restrictedSquare(edit,'y','[1,9]'),
};

export function withImageInk(board) {
  const edit = images[board.id.slice(5)];
  return edit ? reference(board, edit) : board;
}
