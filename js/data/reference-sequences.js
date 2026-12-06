import { reference } from './reference-ink.js';

const r = String.raw;
const write = (tex, what, rule, onBoard = true) => ({ tex, what, rule, onBoard });

export function polynomialReference(ex) {
  return reference(ex, ({ board, step }) => {
    const split = write(r`\frac{\frac{4n^3}{n^3}-\frac{2n}{n^3}+\frac1{n^3}}{\frac{8n^3}{n^3}+\frac{n^2}{n^3}+\frac3{n^3}}`,
      'פיצלנו את המונה ואת המכנה. עכשיו אפשר לעבור שבר־שבר.', 'כל המחוברים מתחלקים באותה חזקה חיובית.');
    const factor = write(r`\frac{\frac{4n^3}{n^3}-\frac{2\cdot n}{n\cdot n^2}+\frac1{n^3}}{\frac{8n^3}{n^3}+\frac{n^2}{n^2\cdot n}+\frac3{n^3}}`,
      'כתבנו את החזקה כמכפלה שתחשוף את הגורם המשותף בכל שבר.', 'בחילוק חזקות מחפשים גורם זהה במונה ובמכנה.');
    factor.tex = r`\frac{\frac{4\k{top-a}{n^3}}{\k{top-b}{n^3}}-\frac{2\cdot n}{n\cdot n^2}+\frac1{n^3}}{\frac{8\k{bottom-a}{n^3}}{\k{bottom-b}{n^3}}+\frac{n^2}{n^2\cdot n}+\frac3{n^3}}`;
    step(2).expand.unshift(split, factor);
    step(2).marks = ['top', 'bottom'].flatMap(group => ['a', 'b'].map(side => ({
      t: 'strike', k: `${group}-${side}`, on: 'prev', tone: 'operation', group, levels: ['learn', 'detail'],
    })));
    step(3).marks = step(3).marks.map(mark => ({ ...mark, group: 'zero', tone: 'result' }));
    board.formal = r`לכל \(n\ge1\) מחלקים את שתי הקומות ב־ \(n^3\) ומקבלים \[\frac{4-\frac2{n^2}+\frac1{n^3}}{8+\frac1n+\frac3{n^3}}.\] המונה שואף ל־ \(4\) והמכנה שואף ל־ \(8\neq0\). לפי אריתמטיקה של גבולות (גבול של מנה), הגבול הוא \(\frac12\).`;
  });
}

export function powerReference(ex) {
  return reference(ex, ({ step, mark }) => {
    step(1).inkReason = 'החזקה המסומנת בשורת הפתיחה נבחרה כבר לפני החלוקה. השבר המלא כאן עומד כשורת ביניים נקייה.';
    mark(5, r`n^2\cdot n^2`, 'factor-top', 'under', { tone: 'operation' });
    mark(5, r`n\cdot n^3`, 'factor-bottom', 'under', { tone: 'operation' });
    step(6).inkReason = 'בשורה הקודמת סומנו שני הפירוקים. השורה הנוכחית מבודדת את התוצאה כדי להשוות אותה לנוסחה לפני הפישוט.';
  });
}

export function squareConjugateReference(ex) {
  return reference(ex, ({ board, step, mark }) => {
    mark(1, r`\left(\sqrt{n^2+10n}+n\right)`, 'conjugate', 'circle', { tone: 'focus' });
    mark(2, r`\left(\sqrt{n^2+10n}\right)^2-n^2`, 'squares', 'under', { tone: 'operation' });
    step(2).expand.unshift(write(r`\sqrt{n^2+10n}\cdot\sqrt{n^2+10n}+n\sqrt{n^2+10n}-n\sqrt{n^2+10n}-n^2`,
      'פתחנו את הכפל במונה לארבעה איברים.', 'המינוס שייך לשתי המכפלות שמתקבלות מהמחובר השני.'));
    step(2).tex = step(2).tex.replace('(n^2+10n)-n^2', r`(\k{sq-positive}{n^2}+10n)\k{sq-negative}{-n^2}`);
    step(3).marks = ['sq-positive', 'sq-negative'].map(k => ({ t: 'strike', k, on: 'prev', tone: 'operation', group: 'squares' }));
    mark(4, r`\sqrt{1+\frac{10}{n}}`, 'normalized-root', 'under', { tone: 'operation' });
    mark(5, r`\frac{10}n`, 'shrinking', 'circle', { tone: 'result' });
    board.formal = r`עבור \(n\ge1\) הצמוד חיובי. בכפל ובחילוק בו נקבל \[\sqrt{n^2+10n}-n=\frac{10n}{\sqrt{n^2+10n}+n}=\frac{10}{\sqrt{1+10/n}+1}.\] הגבול הוא \(5\), לפי רציפות השורש ואריתמטיקה של גבולות.`;
  });
}

export function factorialReference(ex) {
  return reference(ex, ({ board, step, anchor, mark, annotate }) => {
    const original = r`\frac{n^2\,2^n}{n!}`;
    const next = r`\frac{(n+1)^2\,2^{n+1}}{(n+1)!}`;
    step(1).expand = [write(r`a_n=${original}`, 'כתבנו את האיבר הנוכחי.', 'כל הגורמים חיוביים עבור אינדקס טבעי חיובי.'),
      write(r`a_{n+1}=${next}`, 'הצבנו את האינדקס הבא בכל מקום.', 'העצרת, החזקה והריבוע משתנים יחד.'),
      write(r`\frac{a_{n+1}}{a_n}=\frac{${next}}{${original}}`, 'בנינו מנה עם שבר בכל קומה.', 'המחלק חיובי, ולכן אפשר להפוך אותו ולכפול.')];
    mark(1, r`\frac{n!}{n^2\,2^n}`, 'inverse', 'frame', { tone: 'focus' });
    const factors = write(r`\frac{(n+1)(n+1)\,2\cdot2^n}{(n+1)n!}\cdot\frac{n!}{n^2\,2^n}`, 'פתחנו את העצרת, החזקה ואת הריבוע של הגורם החדש.', 'מכאן אפשר להשוות את הגורמים הזהים.');
    // כל סבב צמצום: שורה עם הזוגות, קו מחיקה על שני האיברים בכל זוג, ושורה הבאה בלעדיהם
    const strikes = (keys, group, tone) => keys.map(k => ({ t: 'strike', k, on: 'prev', group, tone, levels: ['learn', 'detail'] }));
    const first = [['n!', 'fact'], ['2^n', 'power']].flatMap(([fragment, name]) => [anchor(factors, fragment, `${name}-a`), anchor(factors, fragment, `${name}-b`, 1)]);
    const afterFirst = write(r`\frac{(n+1)(n+1)\cdot2}{(n+1)\,n^2}`, r`מחקנו את \(n!\) ואת \(2^n\) משני הצדדים. נשארו רק הגורמים שלא התבטלו.`, 'צמצום מוחק גורם משותף אחד מהמונה ואחד מהמכנה, ושני העותקים נעלמים.');
    const second = ['remaining-up', 'remaining-down'].map((key, i) => anchor(afterFirst, '(n+1)', key, i ? 2 : 0));
    afterFirst.marks = strikes(first, 'common-factors', 'operation');
    const afterSecond = write(r`\frac{(n+1)\cdot2}{n^2}`, r`מחקנו את הגורם \((n+1)\) מהמונה ומהמכנה.`, r`נשאר עותק אחד של \((n+1)\) במונה.`);
    afterSecond.marks = strikes(second, 'extra-factor', 'condition');
    const one = write(r`\frac{n+1}{n+1}=1\quad(n\ge1)`, 'הזוג השלישי מצטמצם לאחת.', 'רק אחד משני העותקים של הגורם במונה נדרש לצמצום.', false);
    annotate(one, '=1', 'pair-one', 'under', { tone: 'condition' });
    step(2).expand = [step(2).expand[0], factors, afterFirst, one, afterSecond];
    const decay = { ...step(3), marks: [] };
    step(3).tex = r`\frac{a_{n+1}}{a_n}=\frac2n+\frac2{n^2}\le\frac{2}{5}+\frac{2}{25}=\frac{12}{25}<\frac12\quad(n\ge5)`;
    step(3).what = 'מצאנו חסם קבוע למנת השכנים.';
    step(3).why = 'כשמגדילים מכנה חיובי כל שבר קטן. החל מהאיבר החמישי שניהם חסומים על ידי ערכם באינדקס חמש.';
    step(3).expand = [write(r`n\ge5\ \Rightarrow\ \frac2n\le\frac25,\quad\frac2{n^2}\le\frac2{25}`, 'חסמנו כל שבר בנפרד.', 'המונים קבועים והמכנים חיוביים.', false)];
    mark(3, r`\frac12`, 'ratio-threshold', 'under', { tone: 'result' });
    decay.tex = r`0<a_{5+k}\le a_5\left(\frac12\right)^k\quad\Rightarrow\quad a_n\to0`;
    decay.what = 'הפעלנו את חסם הכפל שוב ושוב והסקנו דעיכה.';
    board.steps.push(decay);
    step(2).trap = { tex: r`\frac{(n+1)!}{n!}\k{false-unit}{=1}`,
      marks: [{ t: 'strike', k: 'false-unit', tone: 'error' }],
      why: r`מפרקים קודם את העצרת החדשה. נשאר הגורם \(n+1\): לדוגמה, \(4!/3!=4\).`, check: n => n + 1 !== 1, at: 3 };
    board.formal = r`האיברים חיוביים. מנת השכנים היא \[\frac{a_{n+1}}{a_n}=\frac{(n+1)^2\,2^{n+1}}{(n+1)n!}\cdot\frac{n!}{n^2\,2^n}=\frac{2(n+1)}{n^2}.\] המנה שואפת לאפס. בפרט, לכל \(n\ge5\) היא לכל היותר \(\frac12\). לכן \(0<a_{5+k}\le a_5(1/2)^k\) ומתקבל \(a_n\to0\).`;
  });
}

export function cubeConjugateReference(ex) {
  return reference(ex, ({ board, step, mark }) => {
    const left = r`\sqrt[3]{n+1}`, right = r`\sqrt[3]{n}`;
    const p = r`\left(${left}\right)`, q = r`\left(${right}\right)`;
    const product = r`${p}^2+${left}\cdot${right}+${q}^2`;
    const reduced = r`\sqrt[3]{(n+1)^2}+\sqrt[3]{n(n+1)}+\sqrt[3]{n^2}`;
    const firstPair = r`${p}^2${right}`, secondPair = r`${left}${q}^2`;
    const six = [r`${left}\cdot${p}^2`, r`${left}\cdot${p}\cdot${q}`, r`${left}\cdot${q}^2`,
      r`${right}\cdot${p}^2`, r`${right}\cdot${p}\cdot${q}`, r`${right}\cdot${q}^2`];
    const grouped = r`\begin{aligned}&\left(${left}-${right}\right)C_n={}\\ &${six[0]}\\ &{}+${six[1]}\\ &{}+${six[2]}-${six[3]}\\ &{}-${six[4]}-${six[5]}\end{aligned}`;
    const normalized = r`\frac{1}{\left(1+\frac1n\right)^{2/3}+\left(1+\frac1n\right)^{1/3}+1}`;
    board.identify = 'ההפרש הוא בין שני שורשים שלישיים שגדלים. נברר את גודלו אחרי שנכתוב אותו כשבר בעזרת הצמוד.';
    step(1).what = 'זיהינו הפרש של שני שורשים שלישיים והכנו את הזהות.';
    step(1).tex = r`\begin{aligned}&a=${left},\quad b=${right}\\&a^3=n+1,\quad b^3=n\end{aligned}`;
    step(2).expand = [
      write(r`\begin{aligned}a(a^2+ab+b^2)&=a\cdot a^2+a\cdot ab+a\cdot b^2\\&=a^3+a^2b+ab^2\end{aligned}\quad`, 'פילגנו את המחובר הראשון.', 'כופלים את הגורם בשלושת המחוברים ומאחדים חזקות.', false),
      write(r`\begin{aligned}-b(a^2+ab+b^2)&=-b\cdot a^2-b\cdot ab-b\cdot b^2\\&=-a^2b-ab^2-b^3\end{aligned}\quad`, 'פילגנו את המחובר השלילי.', 'המינוס נשמר בכל אחת משלוש המכפלות.', false),
      write(r`\begin{aligned}&a^3+a^2b+ab^2-a^2b-ab^2-b^3\\&=a^3+(a^2b-a^2b)+(ab^2-ab^2)-b^3\\&=a^3-b^3\end{aligned}\quad`, 'זיווגנו את האיברים הנגדיים בזהות.', 'כל זוג נגדיים מתבטל לאפס.', false),
    ];
    step(3).tex = r`\begin{aligned}C_n&=${product}\\&=\sqrt[3]{(n+1)^2}+\sqrt[3]{n(n+1)}\\&\phantom{={}}+\sqrt[3]{n^2}>0\end{aligned}`;
    step(3).expand.at(-1).tex = r`n>0\quad\Rightarrow\quad C_n>0`;
    mark(3, 'C_n', 'cube-conjugate', 'under', { tone: 'focus', track: 'cube-divisor', levels: ['learn', 'detail'] });
    step(4).tex = r`${left}-${right}=\frac{\left(${left}-${right}\right) C_n}{C_n}`;
    mark(4, 'C_n', 'cube-multiply', 'under', { tone: 'focus', track: 'cube-divisor', levels: ['learn', 'detail'] });
    mark(4, 'C_n', 'cube-divide', 'under', { occurrence: 1, tone: 'focus', track: 'cube-divisor', levels: ['learn', 'detail'] });
    step(4).expand = [write(r`\frac{C_n}{C_n}=1\quad(n\ge1)`, 'בדקנו שהצמוד חלקי עצמו שווה לאחת.', 'כל המחוברים חיוביים עבור אינדקס טבעי חיובי.')];
    const expanded = prefix => r`\frac{\begin{aligned}&${p}^3+\k{${prefix}plusA}{${firstPair}}\\&{}+\k{${prefix}plusB}{${secondPair}}\k{${prefix}minusA}{-${firstPair}}\\&\k{${prefix}minusB}{-${secondPair}}-${q}^3\end{aligned}}{C_n}`;
    step(5).tex = `=${expanded('expand-')}`;
    step(5).expand = [write(grouped, 'פתחנו שש מכפלות עם השורשים עצמם.', 'מכפילים כל אחד משני המחוברים בכל אחד משלושת המחוברים.'),
      ...[[0, r`${p}^3`], [1, firstPair], [2, secondPair], [3, firstPair], [4, secondPair], [5, r`${q}^3`]].map(([index, term]) =>
        write(`${index >= 3 ? '-' : ''}${six[index]}=${index >= 3 ? '-' : ''}${term}`, 'אספנו חזקות של אותו שורש.', 'מחברים מעריכים ושומרים על סימן המכפלה.', false))];
    step(6).tex = `=${expanded('')}`;
    step(6).expand = [write(`${firstPair}-${firstPair}=0`, 'בדקנו את הזוג הראשון.', 'הביטויים זהים והסימנים הפוכים.', false),
      write(`${secondPair}-${secondPair}=0`, 'בדקנו את הזוג השני.', 'כל זוג מתבטל בנפרד.', false)];
    const pairs = [['plusA', 'minusA', 'operation'], ['plusB', 'minusB', 'focus']];
    const tracePairs = (t, prefix, on) => pairs.flatMap(([a, b, tone]) => [a, b].map(k => ({ t, k: `${prefix}${k}`, tone, track: a, on, levels: ['learn', 'detail'] })));
    step(5).marks = tracePairs('color', 'expand-', 'cur');
    step(6).marks = tracePairs('color', '', 'cur');
    step(7).tex = r`=\frac{${p}^3+\k{zeroA}{0}+\k{zeroB}{0}-${q}^3}{C_n}`;
    step(7).expand = [write(`${firstPair}-${firstPair}=0`, 'חיברנו את שני האיברים בזוג הראשון.', 'לשני האיברים אותו גודל וסימנים הפוכים.', false),
      write(`${secondPair}-${secondPair}=0`, 'חיברנו את שני האיברים בזוג השני.', 'גם הזוג השני מסתכם לאפס.', false)];
    step(7).marks = tracePairs('strike', '', 'prev');
    step(7).marks.push({ t: 'color', k: 'zeroA', tone: 'operation', track: 'plusA', levels: ['learn', 'detail'] },
      { t: 'color', k: 'zeroB', tone: 'focus', track: 'plusB', levels: ['learn', 'detail'] });
    step(8).tex = r`=\frac{${p}^3-${q}^3}{C_n}`;
    step(8).expand = [write(r`\begin{aligned}&\frac{${p}^3+0+0-${q}^3}{C_n}\\&=\frac{${p}^3-${q}^3}{C_n}\end{aligned}\quad`, 'הסרנו שני אפסים.', 'אפס אינו משנה סכום.', false)];
    step(9).tex = r`=\frac{(n+1)-n}{C_n}`;
    step(9).what = 'ביטלנו את שני השורשים בחזקה שלישית.';
    step(9).why = 'כך המונה נהפך להפרש פשוט. את המחוברים במכנה נפשט בנפרד.';
    step(9).rule = 'שורש שלישי בחזקה שלישית מחזיר את הרדיקנד.';
    step(9).expand = [write(`${p}^3=n+1`, 'פישטנו את הקובייה הראשונה.', step(9).rule, false), write(`${q}^3=n`, 'פישטנו את הקובייה השנייה.', step(9).rule, false)];
    step(10).what = 'כתבנו כל מחובר במכנה כשורש שלישי יחיד.';
    step(11).why = r`המונה הוא \(1\). המכנה כולל שלושה מחוברים חיוביים, ובפרט הוא לפחות \(\sqrt[3]{n^2}\). לכן ההפרש המקורי חיובי, קטן או שווה ל־ \(1/\sqrt[3]{n^2}\), ושואף לאפס לפי סנדוויץ׳. במכפלה המקורית נחזיר עכשיו את הגורם החיצוני.`;
    step(12).tex = r`\begin{aligned}&\sqrt[3]{n^2}\left(${left}-${right}\right)\\&=\frac{\sqrt[3]{n^2}}{C_n}\end{aligned}`;
    step(13).tex = r`\begin{aligned}\frac{\sqrt[3]{n^2}}{C_n}&=${normalized}\end{aligned}`;
    step(13).expand = [
      write(r`\begin{aligned}\frac{\sqrt[3]{(n+1)^2}}{\sqrt[3]{n^2}}&=\sqrt[3]{\frac{(n+1)^2}{n^2}}\\&=\left(1+\frac1n\right)^{2/3}\end{aligned}\quad(n>0)`, 'חילקנו את המחובר הראשון בגורם הדומיננטי.', 'מחלקים בתוך השורש, ואז מחלקים את הגורמים בסוגריים.', false),
      ...step(13).expand,
      write(r`\frac{\sqrt[3]{n^2}}{\sqrt[3]{n^2}}=1`, 'חילקנו את המחובר האחרון בעצמו.', 'הגורם חיובי.', false),
    ];
    mark(13, r`\left(1+\frac1n\right)^{2/3}`, 'scaled-cube', 'under', { tone: 'operation' });
    mark(14, r`\frac13`, 'cube-limit', 'under', { tone: 'result' });
    board.formal = r`נסמן \(C_n=${reduced}>0\). לפי זהות הפרש הקוביות מתקיים \[\bigl(${left}-${right}\bigr)C_n=(n+1)-n=1.\] לכן הביטוי המקורי שווה ל־ \(\frac{\sqrt[3]{n^2}}{C_n}\). חלוקה ב־ \(\sqrt[3]{n^2}>0\) נותנת \[${normalized}.\] שני הביטויים עם \(1/n\) שואפים לאחת. המכנה שואף ל־ \(3\), ולכן הגבול הוא \(\frac13\).`;
  });
}

export function eulerReference(ex) {
  return reference(ex, ({ board, mark }) => {
    mark(1, '(n-3)+5', 'base-top', 'under', { tone: 'focus' });
    mark(2, r`\frac{n-3}{n-3}`, 'base-one', 'strike', { tone: 'operation' });
    mark(3, r`\frac{n-3}{5}`, 'new-den', 'circle', { tone: 'focus', pad: 3 });
    mark(4, r`\frac{n-3}5`, 'new-den', 'under', { tone: 'focus' });
    mark(4, r`\frac{n-3}5`, 'inner-power', 'under', { occurrence: 1, tone: 'focus' });
    board.steps[3].trap = { tex: r`\left(1+\frac1m\right)^{2n}=\left(1+\frac1m\right)^m`,
      why: r`החלפת המעריך משנה את הערך. לדוגמה, כש־ \(n=8\) מתקבל \(m=1\), ואז המעריכים הם \(16\) ו־ \(1\). הכוח החיצוני מחזיר את המעריך המקורי.`,
      at: 8, check: n => (1 + 5 / (n - 3)) ** (2 * n) !== (1 + 5 / (n - 3)) ** ((n - 3) / 5) };
    mark(5, r`e^{10}`, 'euler-limit', 'under', { tone: 'result' });
    board.formal = r`עבור \(n>3\), נסמן \(m_n=\frac{n-3}5>0\). אז \[\left(\frac{n+2}{n-3}\right)^{2n}=\left[\left(1+\frac1{m_n}\right)^{m_n}\right]^{\frac{10n}{n-3}}.\] הפנים שואף ל־ \(e\) כי \(m_n\to\infty\), והמעריך החיצוני שואף ל־ \(10\). מרציפות החזקה בבסיס חיובי, הגבול הוא \(e^{10}\).`;
  });
}
