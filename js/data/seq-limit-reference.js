import { eq, step } from './sequence-helpers.js';

const r = String.raw;
const degree = r`n^4`;
const numerator = r`\k{leading-num}{3n^2}+\k{one}{1}`;
const denominator = r`\k{leading-den}{n^4}+\k{linear}{2n}`;
const powerDivisor = key => r`\k{${key}}{${degree}}`;
const bottomUnsplit = r`\frac{${denominator}}{${powerDivisor('divide-den')}}`;
const topSplit = r`\frac{\k{leading-num}{3n^2}}{${degree}}+\frac{\k{one}{1}}{${degree}}`;
const bottomSplit = r`\frac{\k{leading-den}{n^4}}{${degree}}+\frac{\k{linear}{2n}}{${degree}}`;
const normalized = r`\frac{\frac3{n^2}+\frac1{n^4}}{1+\frac2{n^3}}`;
const normalizedValue = n => (3/n**2 + 1/n**4) / (1 + 2/n**3);
const f = n => (3*n*n + 1) / (n**4 + 2*n);
const mark = (t, k, on='cur') => ({ t, k, on });

function chalk(kind, tex, what, why, rule, holds, expand, question, marks, trap) {
  const [q, right, wrong, feedback] = question;
  return {
    ...step(kind, tex, what, why, rule, '', holds, expand, [q, right, wrong, feedback || why]),
    noPre: true, marks, ...(trap ? { trap } : {}),
  };
}

export const leadingPowerReference = {
  id: 'lead-n4', level: 1,
  title: 'מנה שבה המכנה גדל מהר יותר',
  task: r`חשבו את הגבול \(\displaystyle\lim_{n\to\infty}\frac{3n^2+1}{n^4+2n}\).`,
  v: { name: 'n', type: 'n' },
  pre: r`\lim_{n\to\infty}`,
  start: r`\frac{${numerator}}{${denominator}}`,
  domain: r`\(n\) טבעי חיובי. המכנה והחזקה \(n^4\) חיוביים.`,
  identify: 'גם המונה וגם המכנה גדלים. אנחנו רוצים לראות את ההשפעה של כל מחובר על היחס ביניהם.',
  tool: 'מחפשים את החזקה הגבוהה ביותר במכנה כדי להפוך את המחובר הגדול שלו לקבוע.',
  followWriting: true,
  steps: [
    chalk('divide', r`\frac{\frac{${numerator}}{${powerDivisor('divide-num')}}}{${bottomUnsplit}}`,
      r`חילקנו את כל המונה ואת כל המכנה ב־ \(n^4\).`,
      'זה הגורם שהופך את החזקה המובילה במכנה לאחת ונותן לנו מכנה עם גבול סופי.',
      r`\(\frac AB=\frac{A/c}{B/c}\) כאשר \(B,c\ne0\).`,
      n => eq(f(n), ((3*n*n+1)/n**4) / ((n**4+2*n)/n**4)),
      [
        [r`\frac{1/n^4}{1/n^4}=1`, 'המונה והמכנה כאן זהים ושונים מאפס.', null,
          { what: 'כתבנו אחת כשבר.', why: 'כך נוכל לשנות את הצורה תוך שמירה על הערך.', cond: r`\(n>0\).` }],
        [r`\frac AB\cdot\frac{1/n^4}{1/n^4}=\frac{A/n^4}{B/n^4}\quad(B\ne0,\ n>0)`,
          'כופלים מונה במונה ומכנה במכנה. שני האיברים המקוריים מתחלקים באותו גורם.'],
      ],
      ['באיזו חזקה כדאי לחלק את שתי הקומות כדי שהאיבר המוביל במכנה ייהפך לאחת?', r`\(n^4\)`, r`\(n^2\)`,
        r`חלוקה ב־ \(n^2\) משאירה במכנה איבר \(n^2\) שגדל בלי גבול.`],
      [mark('circle','leading-num','prev'),mark('circle','leading-den','prev'),mark('box','divide-num'),mark('box','divide-den')],
      { tex:r`\frac{3n^2+1}{n^4+2n}=\frac{\frac3{n^2}+1}{1+2n}`,
        why:r`באגף הימני רק המחובר הראשון בכל קומה חולק. למשל, ב־ \(n=2\) השבר המקורי הוא \(\frac{13}{20}\), והימני הוא \(\frac7{20}\). חייבים לחלק את כל המחוברים.`,
        check:n=>!eq(f(n),(3/n**2+1)/(1+2*n)), at:2 }),
    chalk('split', r`\frac{${topSplit}}{${bottomUnsplit}}`,
      'פיצלנו את המונה הפנימי לשני שברים.',
      'כל מחובר במונה מקבל אותו מכנה. בשלב הזה אנחנו משאירים את הקומה התחתונה כמו שהיא.',
      r`\(\frac{a+b}{c}=\frac ac+\frac bc\) כאשר \(c\ne0\).`,
      n=>eq((3*n*n+1)/n**4,3*n*n/n**4+1/n**4),
      [[r`(3n^2+1)\cdot\frac1{n^4}=3n^2\cdot\frac1{n^4}+1\cdot\frac1{n^4}`,
        'חלוקה היא כפל בהופכי. הפילוג מכפיל בו גם את האחת.']],
      ['מה קורה לאחת במונה?',r`היא הופכת ל־ \(\frac1{n^4}\)`,'היא נשארת אחת בלי מכנה'],
      [mark('box','one','prev'),mark('under','leading-num'),mark('under','one')]),
    chalk('splitFraction', r`\frac{${topSplit}}{${bottomSplit}}`,
      'פיצלנו גם את הקומה התחתונה.',
      'החזקה הרביעית ופעמיים האינדקס הם שני מחוברים. נחלק את שניהם לפני שמתחילים לצמצם.',
      r`\(\frac{a+b}{c}=\frac ac+\frac bc\), והמכנה כאן חיובי.`,
      n=>eq((n**4+2*n)/n**4,n**4/n**4+2*n/n**4),
      [[r`(n^4+2n)\cdot\frac1{n^4}=n^4\cdot\frac1{n^4}+2n\cdot\frac1{n^4}`,
        'מפלגים את הכפל על שני המחוברים במכנה הפנימי.']],
      ['איזה שבר נוצר מהמחובר השני במכנה?',r`\(\frac{2n}{n^4}\)`,r`\(2n\)`],
      [mark('box','linear','prev'), mark('under','leading-den'),mark('under','linear')]),
    chalk('factor',
      r`\frac{\frac{3\k{n2-top}{n^2}}{\k{n2-bottom}{n^2}\cdot n^2}+\frac1{n^4}}{\frac{\k{n4-top}{n^4}}{\k{n4-bottom}{n^4}}+\frac{2\k{n-top}{n}}{\k{n-bottom}{n}\cdot n^3}}`,
      'כתבנו את החזקות כמכפלות כדי לחשוף גורמים משותפים.',
      'עכשיו רואים בכל שבר איזה גורם מופיע גם במונה וגם במכנה. אותו סימון צבע מופיע בשני המקומות.',
      r`\(n^4=n^2\cdot n^2\) וגם \(n^4=n\cdot n^3\).`,
      n=>n**4===n*n**3 && n**4===(n*n)**2,
      [[r`n^4=n^{2+2}=n^2\cdot n^2`,'בשבר הראשון מחפשים גורם משותף בגודל ריבוע.'],
       [r`n^4=n^{1+3}=n\cdot n^3`,'בשבר האחרון מחפשים גורם אחד של האינדקס.']],
      ['איזו צורה חושפת את הגורם המשותף לשבר הראשון?',r`\(n^4=n^2\cdot n^2\)`,r`\(n^4=n^2+n^2\)`],
      ['n2-top','n2-bottom','n4-top','n4-bottom','n-top','n-bottom'].map(k=>mark('color',k))),
    chalk('cancel', r`\frac{\k{small-num}{\frac3{n^2}+\frac1{n^4}}}{\k{small-den}{1+\frac2{n^3}}}`,
      'צמצמנו את הגורמים הזהים בתוך כל אחד מהשברים.',
      'גורם משותף חיובי שווה לעצמו, ולכן המנה שלו בעצמו היא אחת. המקדמים שלוש ושתיים נשארים במונים שלהם.',
      r`\(\frac{ac}{bc}=\frac ab\) כאשר \(b,c\ne0\).`,
      n=>eq(3*n*n/n**4,3/n**2)&&eq(2*n/n**4,2/n**3)&&eq(f(n),normalizedValue(n)),
      [[r`\frac{3n^2}{n^2\cdot n^2}=3\cdot\frac{n^2}{n^2}\cdot\frac1{n^2}=\frac3{n^2}`,'מפרידים את מנת הגורמים הזהים, ששווה אחת.'],
       [r`\frac{n^4}{n^4}=1`,r`כשהגורם היחיד מצטמצם נשארת אחת. הצמצום חוקי כי \(n>0\).`],
       [r`\frac{2n}{n\cdot n^3}=2\cdot\frac nn\cdot\frac1{n^3}=\frac2{n^3}`,'בשבר האחרון נשארות שלוש חזקות במכנה.']],
      ['מה נשאר מהאיבר המוביל במכנה?',r`\(1\)`,r`\(0\)`, 'צמצום גורם שונה מאפס בעצמו נותן אחת. ביטול מחוברים נגדיים היה נותן אפס.'],
      ['n2-top','n2-bottom','n4-top','n4-bottom','n-top','n-bottom'].map(k=>mark('strike',k,'prev'))),
    chalk('limit', r`\lim_{n\to\infty}\left(\frac3{n^2}+\frac1{n^4}\right)=\k{num-limit}{0}`,
      'חישבנו את גבול המונה.',
      'לשני השברים מונים קבועים ומכנים שגדלים בלי גבול, ולכן שניהם שואפים לאפס.',
      'גבול סכום סופי של סדרות מתכנסות הוא סכום הגבולות.',
      n=>3/n**2+1/n**4<=4/n**2,
      [[r`\frac3{n^2}\to0,\qquad \frac1{n^4}\to0`,'מחשבים גבול לכל מחובר בנפרד.']],
      ['מה גבול המונה?',r`\(0\)`,r`\(3\)`],
      [mark('circle','small-num','prev'),mark('under','num-limit')]),
    chalk('limit', r`\lim_{n\to\infty}\left(1+\frac2{n^3}\right)=\k{den-limit}{1}`,
      'חישבנו בנפרד את גבול המכנה.',
      'רק השבר הקטן מתאפס. האחת קבועה, ולכן הגבול של המכנה שונה מאפס.',
      'קבוע שואף לעצמו, ומותר לחבר את שני הגבולות הסופיים.',
      n=>eq((1+2/n**3)-1,2/n**3),
      [[r`\frac2{n^3}\to0\quad\Rightarrow\quad 1+\frac2{n^3}\to1+0=1`,'בודקים במפורש את תנאי המכנה.']],
      ['איזה תנאי צריך לפני חלוקת הגבולות?', 'גבול המכנה שונה מאפס', 'גבול המונה שונה מאפס'],
      [mark('under','den-limit')]),
    chalk('limit', r`\lim_{n\to\infty}\left(${normalized}\right)=\frac01=\k{answer}{0}`,
      'חילקנו את גבול המונה בגבול המכנה.',
      'גבול המכנה הוא אחת. לכן המנה מתקרבת לאפס אף שהמונה והמכנה בנוסחה המקורית גדלים בלי גבול.',
      'אריתמטיקה של גבולות (גבול של מנה): גבול המכנה חייב להיות שונה מאפס.',
      n=>normalizedValue(n)>0&&normalizedValue(n)<=4/n**2,
      [[r`\frac01=0`,'זהו חישוב בין שני גבולות סופיים, ולא הצבה של אינסוף.']],
      ['מה ערך הגבול המבוקש?',r`\(0\)`,r`\(1\)`],
      [mark('circle','den-limit','prev'),mark('box','answer')]),
  ],
  formal: r`לכל \(n>0\) מחלקים את המונה ואת המכנה ב־ \(n^4\) ומקבלים \[${normalized}.\] המונה שואף לאפס והמכנה שואף לאחת. לפי אריתמטיקה של גבולות (גבול של מנה), הגבול הוא \(0\).`,
  takeaway: 'בחרו את החזקה שמנרמלת את המכנה. חלקו כל מחובר בנפרד. רק אחרי שגבול המכנה נמצא ושונה מאפס, חלקו את הגבולות.',
  answer: '0', sample: [1e5, f, 1e-8],
};
