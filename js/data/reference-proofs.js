import { reference } from './reference-ink.js';
import { eq, step as row } from './sequence-helpers.js';

const r = String.raw;

export function inductionReference(ex) {
  return reference(ex, ({ board, step, mark }) => {
    mark(2, r`\sum_{i=1}^{k}i(i+1)`, 'hypothesis', 'under', { tone: 'focus' });
    mark(3, r`\sum_{i=1}^{k+1}i(i+1)`, 'goal', 'frame', { tone: 'operation' });
    step(3).tex = step(3).tex.replace('P(k+1):', r`\underbrace{P(k+1)}_{\text{?}}:`);
    mark(4, '(k+1)(k+2)', 'new-term', 'circle', { tone: 'focus' });
    step(6).marks = step(6).marks.map(mark => ({ ...mark, t: 'color', track: 'common-factor', tone: 'operation' }));
    mark(6, r`\frac{(k+1)(k+2)}{3}`, 'outside-factor', 'color', { tone: 'operation', track: 'common-factor' });
    step(6).expand.forEach(line => { line.onBoard = true; });
    board.formal = r`נסמן את הטענה ב־ \(P(n)\). עבור \(n=1\) שני האגפים שווים ל־ \(2\). נניח \(P(k)\) עבור \(k\ge1\). לאחר הוספת האיבר הבא ושימוש בהנחה מקבלים \[\sum_{i=1}^{k+1}i(i+1)=\frac{k(k+1)(k+2)}3+(k+1)(k+2)=\frac{(k+1)(k+2)(k+3)}3.\] זו \(P(k+1)\), ומכאן לפי אינדוקציה הטענה נכונה לכל \(n\ge1\).`;
  });
}

export function alternatingReference(ex) {
  return reference(ex, ({ board, mark }) => {
    mark(1, r`-\frac12`, 'odd-first', 'under', { tone: 'condition' });
    mark(2, r`\frac13`, 'even-first', 'under', { tone: 'focus' });
    mark(3, r`-\frac14`, 'odd-next', 'under', { tone: 'condition' });
    mark(5, r`-\frac12`, 'minimum', 'brace', { tone: 'result', labelTex: 'a_1' });
    mark(5, r`\frac13`, 'maximum', 'brace', { tone: 'result', labelTex: 'a_2' });
    board.formal = r`עבור \(n\) אי־זוגי, \(n+1\ge2\), ולכן \(-\frac12\le-\frac1{n+1}<0\), ושוויון בחסם התחתון מתקבל ב־ \(n=1\). עבור \(n\) זוגי, \(n+1\ge3\), ולכן \(0<\frac1{n+1}\le\frac13\), ושוויון בחסם העליון מתקבל ב־ \(n=2\). לכן אלה המינימום והמקסימום. נוסף על כך, \(a_1<a_2\) ו־ \(a_2>a_3\), ולכן הסדרה אינה מונוטונית.`;
  });
}

export function recursiveReference(ex) {
  return reference(ex, ({ step, mark }) => {
    mark(4, r`L=\frac82=4`, 'candidate', 'under', { tone: 'condition' });
    mark(5, r`a_n<4`, 'hypothesis', 'frame', { tone: 'focus' });
    mark(7, r`a_n+8-3a_n`, 'common-top', 'under', { tone: 'operation' });
    mark(8, r`(4-a_n)`, 'positive-factor', 'circle', { tone: 'result', pad: 3 });
    step(8).expand.forEach(line => { line.onBoard = true; });
    mark(9, r`L=\lim a_n`, 'now-exists', 'under', { tone: 'result' });
  });
}

export function domainReference(ex) {
  return reference(ex, ({ step, mark }) => {
    mark(1, r`x^2-16\ge0`, 'radicand', 'frame', { tone: 'condition' });
    mark(2, r`x\le-4`, 'left-branch', 'under', { tone: 'focus' });
    mark(2, r`x\ge4`, 'right-branch', 'under', { tone: 'operation' });
    mark(4, r`x\ne-5`, 'excluded-point', 'circle', { tone: 'condition', pad: 3 });
    mark(5, '(-5,-4]', 'remaining-left', 'under', { tone: 'result' });
    mark(5, r`[4,\infty)`, 'remaining-right', 'under', { tone: 'result' });
    step(5).trap = { tex: r`D=(-5,-4]\cup[4,\infty)`, why: r`פסלנו את הנקודה \(-5\), לא את הענף שלפניה. למשל \(-6\) נותן רדיקנד \(20\) ומכנה \(-1\), ולכן הוא קלט חוקי.`,
      check: x => x*x-16>=0 && x+5!==0 && !(x>-5&&x<=-4 || x>=4), at: -6 };
    step(5).expand.push({ tex: r`\left(({-\infty},-4]\cup[4,\infty)\right)\setminus\{-5\}`, onBoard: true,
      what: 'גרענו נקודה אחת בלבד מהענף השמאלי.', rule: r`\(-5\) נמצא בענף השמאלי. \(-4\) ו־ \(4\) כלולים כי השורש יכול להתאפס.` });
  });
}

export function imageReference(ex) {
  return reference(ex, ({ board, step, mark, annotate }) => {
    const trace = { track: 'distribution', tone: 'focus', levels: ['learn', 'detail'] };
    step(2).tex = r`\k{dist-y}{y}\left(\k{dist-x}{x}\k{dist-two}{-2}\right)=x+1`;
    step(2).marks = ['dist-x', 'dist-two'].map(to => ({ t: 'arrow', k: 'dist-y', to, ...trace }));
    const expanded = { tex: r`yx-2y=x+1\quad(x\ne2)`, onBoard: true,
      what: 'כפלנו את הגורם שמחוץ לסוגריים בכל מחובר.', rule: 'חוק הפילוג. המינוס שייך למחובר השני.' };
    annotate(expanded, 'yx', 'first-product', 'color', trace);
    annotate(expanded, '-2y', 'second-product', 'color', trace);
    const moved = { tex: r`yx-x=1+2y\quad(f(x)=y)`, onBoard: true,
      what: 'חיסרנו את הקלט והוספנו פעמיים את הפלט בשני האגפים.', rule: 'אותן פעולות בשני אגפי שוויון שומרות על השוויון.' };
    annotate(moved, '+2y', 'transferred', 'color', trace);
    step(3).expand = [expanded,
      { tex: r`(yx-2y)-x+2y=(x+1)-x+2y\quad(x\ne2)`, what: 'כתבנו את אותן שתי פעולות בשני האגפים.', rule: 'חיסור והוספה של אותם ביטויים אינם משנים את קבוצת הפתרונות.' }, moved,
      { tex: r`y\cdot x-x=x\cdot(y-1)`, what: 'הוצאנו את הקלט כגורם משותף.', rule: 'המחובר השני הוא הקלט כפול מינוס אחת.' }];
    mark(3, r`\left(y-1\right)`, 'coefficient', 'circle', { tone: 'operation', pad: 3 });
    mark(4, r`\frac{2y+1}{y-1}`, 'isolated', 'frame', { tone: 'operation' });
    step(4).expand.unshift({ tex: r`\frac{(y-1)x}{y-1}=\frac{2y+1}{y-1}\quad(y\ne1)`, what: 'חילקנו את שני האגפים במקדם.', rule: 'בחלוקה במקדם שאינו אפס משמאל נשאר הקלט לבדו.' });
    step(5).expand.unshift({ tex: r`\frac{2y+1}{y-1}=2\ \Rightarrow\ 2y+1=2y-2\ \Rightarrow\ 1=-2`, onBoard: true,
      what: 'בדקנו שהקלט שקיבלנו אינו הקלט הפסול.', rule: r`עבור \(y\ne1\) הכפל במכנה חוקי. מתקבלת סתירה, ולכן הקלט לעולם אינו \(2\).` });
    mark(5, r`0\cdot x=3`, 'impossible', 'under', { tone: 'condition' });
    board.formal = r`תחום ההגדרה הוא \(x\ne2\). משוואת הפלט \(y=\frac{x+1}{x-2}\) שקולה בתחום זה ל־ \((y-1)x=2y+1\). עבור \(y=1\) מתקבלת הסתירה \(0=3\). לכל \(y\ne1\) בוחרים \(x=\frac{2y+1}{y-1}\). אילו \(x=2\) היינו מקבלים \(2y+1=2y-2\), ולכן הקלט חוקי. מכיוון שהמעברים הפיכים, הפלט שלו הוא \(y\), והתמונה היא \(\mathbb R\setminus\{1\}\).`;
  });
}

export function signFlipReference(ex) {
  return reference(ex, ({ board, step, mark, annotate }) => {
    const direction = { track: 'inequality-direction', tone: 'condition', levels: ['learn', 'detail'] };
    mark(1, r`\ge`, 'before-direction', 'color', direction);
    const divided = step(2).expand[0];
    divided.onBoard = true;
    annotate(divided, r`\le`, 'flipped-direction', 'color', direction);
    annotate(divided, '-3', 'negative-divisor', 'label', { occurrence: 1, labelTex: '-3<0', tone: 'focus', levels: ['learn', 'detail'] });
    mark(2, r`\le`, 'after-direction', 'color', direction);
    step(2).trap = { tex: r`x\k{wrong-direction}{\ge}-3`, marks: [{ t: 'strike', k: 'wrong-direction', tone: 'error' }],
      why: r`ב־ \(x=0\) האי־שוויון \(-3x\ge9\) שגוי, ואילו \(x\ge-3\) מתקיים. חלוקה בשלילי הופכת את הכיוון.`,
      at: 0, check: x => (-3*x>=9) !== (x>=-3) };
    board.formal = r`נחסר \(2\) משני האגפים ונקבל \(-3x\ge9\). חלוקה ב־ \(-3<0\) הופכת את הכיוון ונותנת \(x\le-3\). קבוצת הפתרונות היא \((-\infty,-3]\).`;
  });
}

export function injectiveDifferenceReference(ex) {
  return reference(ex, ({ mark }) => {
    mark(2, r`(x_2^2)`, 'sub-left', 'frame', { tone: 'focus' });
    mark(2, r`(x_1^2)`, 'sub-right', 'frame', { tone: 'operation' });
    mark(3, r`x_2^2-x_1^2`, 'difference-of-squares', 'under', { tone: 'operation' });
    mark(4, r`(x_2-x_1)`, 'positive-difference', 'color', { tone: 'focus' });
    mark(4, r`(x_2+x_1)`, 'positive-sum', 'color', { tone: 'operation' });
    mark(5, r`x_2+x_1>0`, 'positive-sum', 'under', { tone: 'result' });
  });
}

export function injectiveSquaresReference(ex) {
  return reference(ex, ({ board, step, mark, annotate }) => {
    const q = r`x_1^2+x_1x_2+x_2^2`;
    const bounds = r`\frac{x_1^2}{2}+\frac{x_2^2}{2}+\frac{(x_1+x_2)^2}{2}+1`;
    const pair = check => x => [x, -x, x+2].every(y => check(x, y));
    const F = x => x**3+x;
    const data = (kind, tex, what, why, rule, holds, details, question) =>
      row(kind, tex, what, why, rule, 'הצעד משמש להכרעה האם שני קלטים יכולים לתת אותו פלט.', holds,
        (details.length ? details : [[tex, rule]]).map(([tex, rule]) => [tex, rule, null, { onBoard: details.length > 0 }]), question);
    board.tool = 'נניח שוויון פלטים, נוציא גורם משותף ונוכיח שהגורם השני חיובי בעזרת סכום ריבועים.';
    board.steps.splice(0, board.steps.length,
      data('assume', r`f(x_1)=f(x_2)`, 'הנחנו ששני קלטים ממשיים נותנים אותו פלט.', 'נראה כי שוויון הפלטים כופה שוויון קלטים.', 'זו תחילת הוכחה לפי הגדרת חד־חד־ערכיות.', pair((x,y)=>F(x)!==F(y)||x===y),
        [[r`x_1,x_2\in\mathbb R\quad\Rightarrow\quad \bigl(f(x_1)=f(x_2)\ \Longrightarrow\ x_1=x_2\bigr)`, 'הגרירה היא יעד ההוכחה לכל זוג ממשי.']],
        ['איזה שוויון מניחים?', 'שוויון פלטים', 'שוויון קלטים', 'בשוויון קלטים מסיימים.']),
      data('substitute', r`x_1^3+x_1=x_2^3+x_2`, 'הצבנו את שני הקלטים בנוסחה.', 'עכשיו אפשר להעביר את הפלט השני לאותו אגף ולפרק.', 'ההפרש בין שני האגפים נשמר.', pair((x,y)=>eq(F(x)-F(y),x**3+x-y**3-y)), [],
        ['מה מציבים במקום הפלט הראשון?', r`\(x_1^3+x_1\)`, r`\(x_1^3\)`, 'הפלט כולל גם את האיבר הליניארי.']),
      data('expand', r`(x_1^3-x_2^3)+(x_1-x_2)=0`, 'חיסרנו את הפלט השני משני האגפים וקיבצנו.', 'המינוס פועל על שני המחוברים של הפלט שהעברנו.', 'פותחים סוגרי מינוס ומארגנים את המחוברים.', pair((x,y)=>eq(F(x)-F(y),(x**3-y**3)+(x-y))),
        [[r`x_1^3+x_1-(x_2^3+x_2)=0\quad(f(x_1)=f(x_2))`, 'הפעלנו את אותה החסרה בשני האגפים.'], [r`x_1^3+x_1-x_2^3-x_2=0\quad(f(x_1)=f(x_2))`, 'המינוס פועל על שני המחוברים.']],
        ['איזה סימן מקבל האיבר הליניארי שהעברנו?', r`\(-x_2\)`, r`\(+x_2\)`, 'סוגרי המינוס כוללים אותו.']),
      data('factor', r`(x_1-x_2)(${q}+1)=0`, 'כתבנו את הפרש הקוביות כמכפלה והוצאנו גורם משותף.', 'אותו הפרש מופיע גם בחלק הליניארי, כשמקדם הכפל שלו הוא אחת.', 'משתמשים בהפרש קוביות ובפילוג לאחור.', pair((x,y)=>eq(F(x)-F(y),(x-y)*(x*x+x*y+y*y+1))),
        [[r`x_1^3-x_2^3=(x_1-x_2)(x_1^2+x_1x_2+x_2^2)`, 'פירוק הפרש חזקות שלישיות.'], [r`(x_1-x_2)(${q})+(x_1-x_2)\cdot1=0\quad(f(x_1)=f(x_2))`, 'כתבנו במפורש את הכפל באחת.']],
        ['מה נשאר בסוגריים מהחלק הליניארי?', r`\(1\)`, r`\(0\)`, 'מחובר זה הוא הגורם כפול אחת.']),
      data('complete', r`${q}+1=${bounds}`, 'פירקנו לחצאים והרכבנו ריבוע שלם.', 'המכפלה המעורבת עלולה להיות שלילית. נשתמש בחצי מכל ריבוע כדי לבנות ביטוי שאפשר לקבוע את סימנו.', 'ריבוע סכום נפתח לשני ריבועים ופעמיים המכפלה.', pair((x,y)=>eq(x*x+x*y+y*y+1,(x*x+y*y+(x+y)**2)/2+1)),
        [[r`x_1^2=\frac{x_1^2}{2}+\frac{x_1^2}{2}\quad`, 'חילקנו את הריבוע הראשון לשני חצאים.'],
         [r`x_2^2=\frac{x_2^2}{2}+\frac{x_2^2}{2}\quad`, 'חילקנו גם את הריבוע השני.'],
         [r`\frac{x_1^2}{2}+\frac{x_2^2}{2}+\left(\frac{x_1^2}{2}+x_1x_2+\frac{x_2^2}{2}\right)+1`, 'קיבצנו שני חצאים עם המכפלה המעורבת.'],
         [r`x_1x_2=\frac{2x_1x_2}{2}\quad`, 'כתבנו גם את המכפלה במכנה שתיים.'],
         [r`\frac{x_1^2}{2}+\frac{x_2^2}{2}+\frac{x_1^2+2x_1x_2+x_2^2}{2}+1`, 'איחדנו את שלושת האיברים שבסוגריים למכנה משותף.'],
         [r`x_1^2+2x_1x_2+x_2^2=(x_1+x_2)^2\quad`, 'זיהינו ריבוע סכום.']],
        ['כיצד כותבים את המכפלה עם מכנה שתיים?', r`\(\frac{2x_1x_2}{2}\)`, r`\(\frac{x_1x_2}{2}\)`, 'מכפילים גם את המונה.']),
      data('bound', r`${bounds}\ge1>0`, 'הראינו שהגורם השני גדול ממש מאפס.', 'כל אחד משלושת הריבועים תורם מספר לא שלילי. האחת נותנת חסם חיובי לכל זוג.', 'סכום של אי־שליליים אינו שלילי.', pair((x,y)=>x*x+x*y+y*y+1>=1), [],
        ['איזה גורם לא יכול להתאפס?', 'הגורם שקיבלנו בו חסם תחתון של אחת', 'הפרש הקלטים', 'הפרש הקלטים עשוי להיות אפס.']),
      data('conclude', r`(x_1-x_2)(${q}+1)=0\quad\Rightarrow\quad x_1=x_2`, 'הגורם הראשון חייב להתאפס, ולכן הפונקציה חד־חד־ערכית.', 'במכפלה אפס צריך גורם אפס. כבר בדקנו שהגורם השני חיובי.', 'שוויון הפלטים גורר שוויון קלטים.', pair((x,y)=>F(x)!==F(y)||x===y), [],
        ['מה דרוש כדי לסיים?', 'להסיק שוויון קלטים', 'למצוא שני פלטים שונים', 'כבר התחלנו מזוג שרירותי של פלטים שווים.']));
    // אחרי החלפת רשימת הצעדים, פונקציית העריכה עדיין פונה לאותה רשימה.
    step(2).expand = [{ tex: r`f(x_j)=x_j^3+x_j\quad(j\in\{1,2\})`, what: 'הצבנו באותה נוסחה לכל קלט.', rule: 'אותה פונקציה משמשת בשני האגפים.' }];
    mark(2, r`x_1^3+x_1`, 'output1', 'frame', { tone: 'focus' });
    const moving = { track: 'move-output', tone: 'condition', levels: ['learn', 'detail'] };
    mark(2, r`x_2^3+x_2`, 'output2', 'color', moving);
    annotate(step(3).expand[0], r`-(x_2^3+x_2)`, 'negated-output', 'color', moving);
    annotate(step(3).expand[1], r`-x_2^3-x_2`, 'distributed-minus', 'color', moving);
    mark(3, r`-x_2^3`, 'cube-minus', 'color', moving);
    mark(3, r`-x_2`, 'linear-minus', 'color', { ...moving, occurrence: 1 });
    mark(4, r`(x_1-x_2)`, 'common', 'color', { tone: 'focus' });
    const square = { track: 'completed-square', tone: 'operation', levels: ['learn', 'detail'] };
    annotate(step(5).expand[2], r`\frac{x_1^2}{2}+x_1x_2+\frac{x_2^2}{2}`, 'chosen-halves', 'color', square);
    annotate(step(5).expand[4], r`\frac{x_1^2+2x_1x_2+x_2^2}{2}`, 'shared-denominator', 'color', square);
    mark(5, r`\frac{(x_1+x_2)^2}{2}`, 'square', 'color', square);
    mark(6, r`\ge1>0`, 'not-zero', 'under', { tone: 'result' });
    board.formal = r`יהיו \(x_1,x_2\in\mathbb R\) כך ש־ \(f(x_1)=f(x_2)\). לאחר החסרה ופירוק הפרש הקוביות נקבל \[(x_1-x_2)(${q}+1)=0.\] מכיוון ש־ \(${q}+1=${bounds}\ge1\), הגורם השני חיובי, ולכן \(x_1=x_2\). זו חד־חד־ערכיות לפי ההגדרה.`;
    board.alternative = r`להשוואה, בפונקציה \(g(x)=x^3-2x\) הגורם השני הוא \(${q}-2\). החסם \(-2\) לבדו אינו קובע את סימנו. מפרקים \[g(x)=x(x^2-2),\] ומקבלים שני קלטים שונים שנותנים אפס, \(0\) ו־ \(\sqrt2\). לכן \(g\) אינה חד־חד־ערכית.`;
  });
}
