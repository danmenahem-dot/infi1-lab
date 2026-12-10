/* תיקוני גיר לפי מזהה תרגיל, בלי לגעת בלוח המלמד.
   op: {at, label?, tex?, before?, after?, drop?} מאתר שורה יחידה שה־tex שלה מכיל את at; {end:[[label,tex],...]} מוסיף בסוף.
   tex נכתב בצורה שאחרי applyChalk: \hl, \xo, \ans ישירות. verify נכשל אם at לא מצא שורה יחידה.
   מקור: ביקורת דן, 2026-12-10 (כמת בפתיחה, גרירה בסיום, בסיס אינדוקציה, תווית שמתאימה לשורה). */
const r = String.raw;
const MCT = 'משפט ההתכנסות המונוטונית', STEP = 'צעד האינדוקציה', BASE = 'בסיס האינדוקציה';
const DIVERGE = r`\forall L:\ a_n\not\to L`;   // ההערה מעליה: ״מסקנה: הסדרה מתבדרת״

const IND = [{ induction: true }];

export const CHALK_FIX = {
  // ---------- יחידה 01: לוחות אינדוקציה, תווית לפי תפקיד השורה ----------
  'u01-e9': IND, 'u01-e10': IND, 'u01-e11': IND, 'u01-e12': IND, 'u01-e13': IND, 'u01-e14': IND, 'u01-e15': IND, 'u01-e16': IND,

  // ---------- יחידה 02 ----------
  'u02-e4': [{ at: r`\ans{\min a_n=\inf a_n=\frac13`, before: [['סופרימום: לכל ε>0', r`a_n=1-\frac2{n+2}<1,\qquad 1-a_n=\frac2{n+2}<\varepsilon\iff n>\frac2\varepsilon-2\ \Rightarrow\ \exists n:\ a_n>1-\varepsilon`]] }],
  'u02-e6': [{ at: r`\ans{a_{n+1}>a_n,`, before: [['סופרימום: לכל ε>0', r`\frac12-a_n=\frac3{2(2n+5)}<\varepsilon\iff n>\frac3{4\varepsilon}-\frac52\ \Rightarrow\ \exists n:\ a_n>\frac12-\varepsilon`]] }],
  'u02-e8': [{ at: r`\ans{0<a_n\le`, before: [['אינפימום: לכל ε>0', r`0<a_n\le\frac1n<\varepsilon\iff n>\frac1\varepsilon\ \Rightarrow\ \exists n:\ a_n<0+\varepsilon`]] }],
  'u02-e14': [{ at: r`a_1=1<2,\qquad \hl{a_n<2}`, label: STEP, tex: r`\hl{a_n<2}\ \Rightarrow\ a_{n+1}=\sqrt{2+a_n}<\sqrt{2+2}=2`, before: [[BASE, r`a_1=1<2`]] }],
  'u02-e15': [
    { at: r`P(n):\ a_n\le2-\frac1n`, label: 'טענה מחוזקת', after: [[BASE, r`a_1=1\le2-\frac11=1`]] },
    { at: r`\le2-\frac1n+\frac1{(n+1)^2}`, label: STEP },
  ],
  // ---------- יחידה 04: הוכחות מההגדרה ונסיגה ----------
  'u04-e5': [
    { at: r`\hl{\left|1-L\right|}+`, label: 'אי־שוויון המשולש', before: [['הנחה בשלילה', r`a_n\to L`]] },
    { at: r`\max\left\{`, label: 'חסם מלמטה' },
    { at: r`\varepsilon_0=1}`, label: 'שלילת ההגדרה' },
    { end: [['מסקנה: הסדרה מתבדרת', DIVERGE]] },
  ],
  'u04-e6': [
    { at: r`\ans{a_n<4}`, label: STEP, before: [[BASE, r`a_1=2<4`]] },
    { at: r`a_n\nearrow,\ a_n<4`, label: MCT },
  ],
  'u04-e7': [
    { at: r`L^2-L-12=`, tex: r`a_n\to L\ \Rightarrow\ L=\sqrt{12+L}\ \Rightarrow\ L^2=12+L\ \Rightarrow\ L^2-L-12=\hl{(L-4)}(L+3)=0` },
    { at: r`\hl{a_n>4}\ \Rightarrow`, label: STEP, before: [[BASE, r`a_1=6>4`]] },
    { at: r`a_n\searrow,\ a_n>4`, label: MCT },
  ],
  'u04-e8': [
    { at: r`\hl{2\le a_n<3}`, label: STEP, before: [[BASE, r`2\le a_1=2<3`]] },
    { at: r`a_n\nearrow,\ a_n<3`, label: MCT },
  ],
  'u04-e9': [
    { at: r`a_3=0,\quad a_4=2`, after: [['נוסחה מפורשת', r`a_n=1+(-1)^n`]] },
    { at: r`\left|(-1)^n\right|=1`, label: 'מרחק מנקודת השבת' },
    { at: r`\varepsilon_0=1:`, label: 'שלילת ההגדרה', before: [['אי־שוויון המשולש', r`|0-L|+|2-L|\ge|2-0|=2\ \Rightarrow\ \max\{|0-L|,|2-L|\}\ge1`]] },
    { end: [['מסקנה: הסדרה מתבדרת', DIVERGE]] },
  ],
  'u04-e10': [
    { at: r`a_{n+1}^2=\hl{a_n^2+2}`, label: 'חסם מלמטה' },
    { at: r`a_n^2\ge2n-1\ \Rightarrow`, label: STEP, before: [['חיוביות', r`a_1=1>0,\quad a_n>0\ \Rightarrow\ a_{n+1}=a_n+\frac1{a_n}>0`], [BASE, r`a_1^2=1\ge2\cdot1-1`]] },
  ],
  'u04-e11': [
    { at: r`\left|\sqrt{n+1}-\sqrt n-0\right|`, tex: r`a_n=\sqrt{n+1}-\sqrt n,\qquad\left|a_n-0\right|` },
    { at: r`=\frac{\left(\sqrt{n+1}-\sqrt n\right)\left(`, label: 'כפל בצמוד' },
    { at: r`=(\sqrt{n+1})^2-(\sqrt n)^2`, label: 'הפרש ריבועים' },
  ],
  'u04-e12': [
    { at: r`\left|\frac{2n^2+1}{n^2+n+1}-2\right|`, tex: r`a_n=\frac{2n^2+1}{n^2+n+1},\qquad\left|a_n-2\right|` },
    { at: r`\frac2n<\varepsilon\iff`, label: 'בחירת N' },
    { end: [['מסקנה לפי ההגדרה', r`n>N\ \Rightarrow\ |a_n-2|<\frac2n<\varepsilon`]] },
  ],
  'u04-e13': [
    { at: r`\left|\sqrt{n^2+n}-n-\frac12\right|`, tex: r`a_n=\sqrt{n^2+n}-n,\qquad\left|a_n-\frac12\right|` },
    { at: r`=\frac{\left(\sqrt{n^2+n}-n\right)\left(`, label: 'כפל בצמוד' },
    { at: r`\frac{-n/S}{2S}`, label: 'שבר מקונן', tex: r`\frac{2n-S}{2S}=\frac{-\dfrac nS}{2S}=\hl{-\frac n{2S^2}}` },
    { at: r`<\frac n{2(2n)^2}`, before: [['חסם מלמטה', r`S=\sqrt{n^2+n}+n>\sqrt{n^2}+n=2n`]] },
  ],
  'u04-e14': [
    { at: r`=n^3+n^2-n^2-n=n^3-n`, drop: true },
    { at: r`=n-1+\hl{`, label: 'חילוק פולינומים', after: [['בדיקת החילוק', r`(n-1)(n^2+n)+(n+2)=n^3-n+n+2=n^3+2`]] },
    { at: r`>0\ \Rightarrow\ a_n>\hl{n-1}`, label: 'חסם מלמטה' },
  ],
  'u04-e15': [
    { at: r`\hl{>\frac12}`, label: 'חסם מלמטה' },
    { at: r`\left|a_n-a_m\right|\le`, label: 'אי־שוויון המשולש', before: [['הנחה בשלילה', r`a_n\to L,\ \ \varepsilon=\frac14:\quad\exists N\ \forall n>N:\ |a_n-L|<\frac14`]] },
    { end: [['סתירה: אין גבול', r`n=4k+1,\ m=4k>N:\quad\frac12<a_n-a_m<\frac12`]] },
  ],
  'u04-e16': [
    { at: r`\hl{0<a_n<2}`, label: STEP, before: [[BASE, r`0<a_1=1<2`]] },
    { at: r`x^2-5x+6=`, tex: r`a_n^2-5a_n+6=(a_n-2)(a_n-3)\ \Rightarrow\ \frac{\hl{(a_n-2)(a_n-3)}}5>0\quad(a_n-2<0,\ a_n-3<0)` },
    { at: r`a_n\nearrow,\ a_n<2`, label: MCT },
  ],

  // ---------- יחידה 07 ----------
  'u07-e1': [{ at: r`T_{\min}=\hl{2\pi}`, label: 'המחזור של הקוסינוס' }],
  'u07-e2': [{ at: r`\ans{T_{\min}=`, label: 'המחזור היסודי' }],
  'u07-e7': [
    { at: r`u=x-3\ \Longrightarrow`, label: 'הזזה ימינה ב־3' },
    { at: r`\hl{-2v}=-2u^2`, label: 'מתיחה פי 2 והיפוך' },
    { at: r`\ans{(u,u^2)\longmapsto`, label: 'הזזה למעלה ב־1' },
  ],
  'u07-e9': [{ at: r`\ans{x_1<x_2\quad`, label: 'מסקנה' }],
  'u07-e10': [{ at: r`b<2\quad\Longrightarrow\quad x_1=`, label: 'הנחה בשלילה: b<2' }],

  // ---------- יחידה 08 ----------
  'u08-e6': [{ at: r`=\frac{6x}{\sqrt{x^2+6x}+x}`, label: 'הצבת המונה' }],
  'u08-e7': [{ at: r`\ans{\lim_{x\to0}x^2\cos`, label: 'משפט הסנדוויץ׳' }],
  'u08-e8': [{ at: r`=8\left(\frac{\sin2x}{2x}\right)^2`, label: 'כתיבה דרך sin u/u' }],

  // ---------- יחידה 09 ----------
  'u09-e2': [{ at: r`\ans{f(2)=4}`, label: 'הגדרת הערך החסר' }],
  'u09-e5': [
    { at: r`x_n=\frac1{`, label: 'סדרת היינה ראשונה' },
    { at: r`y_n=\frac1{`, label: 'סדרת היינה שנייה' },
    { at: r`\sin\frac1x\ \nexists}`, label: 'מסקנה לפי היינה' },
  ],
  'u09-e8': [
    { at: r`f(0)=-1<0,\qquad f(1)=1>0`, label: 'סימני הקצוות' },
    { at: r`\exists c\in(0,1):`, label: 'משפט בולצאנו', before: [['f פולינום, ולכן רציפה', r`f\in C[0,1]`]] },
  ],
  'u09-e9': [{ at: r`\min_{[1,3]}f=f(1)=2`, label: 'מסקנה מהעלייה' }],

  // ---------- יחידה 10 ----------
  'u10-e3': [{ at: r`(x^2e^x)'=(x^2)'e^x`, label: 'כלל המכפלה' }],
  'u10-e5': [
    { at: r`f=w^2,\qquad w=\sin v`, label: 'פירוק לשכבות' },
    { at: r`f'(x)=2\sin3x\cdot\cos3x\cdot3`, label: 'כלל השרשרת' },
    { at: r`=6\sin3x\cos3x}`, label: 'כינוס מקדמים' },
  ],
  'u10-e6': [
    { at: r`f'(x)=3\ln^2(1+x^2)\cdot`, label: 'כלל השרשרת' },
    { at: r`\ans{3\ln^2`, label: 'כינוס מקדמים' },
  ],
  'u10-e7': [{ at: r`2x+(y+xy')+2yy'=0`, label: 'גזירה סתומה' }],
  'u10-e8': [
    { at: r`\ln f(x)=x\ln x`, label: 'לוגריתם של שני האגפים' },
    { at: r`\frac{f'(x)}{f(x)}=\ln x+1`, label: 'גזירת שני האגפים' },
  ],
  'u10-e9': [
    { at: r`f'(x)=\frac1{2\sqrt x}\ \Longrightarrow`, label: 'גזירה' },
    { at: r`y=2+\frac14(x-4)`, label: 'משוואת המשיק' },
    { at: r`y=2-4(x-4)`, label: 'משוואת הנורמל' },
    { at: r`\sqrt{4.08}\approx`, label: 'קירוב ליניארי' },
  ],
  'u10-e10': [{ at: r`(f^{-1})'(2)=`, label: 'נגזרת הפונקציה ההופכית' }],

  // ---------- יחידה 11 ----------
  'u11-e1': [{ at: r`\ans{2c-4=0\iff c=2}`, tex: r`\ans{2c-4=0\iff c=2\in(1,3)}`, label: 'פתרון המשוואה' }],
  'u11-e5': [{ at: r`\frac{f'(c)}{g'(c)}=\frac{2c}{3c^2}`, label: 'צמצום' }],
  'u11-e6': [
    { at: r`x_1<x_2\in I`, tex: r`x_1,x_2\in I,\quad x_1<x_2` },
    { at: r`f(x_2)-f(x_1)=f'(c)(x_2-x_1)`, label: 'משפט לגראנז׳' },
  ],
  'u11-e7': [
    { at: r`=0=\lim_{x\to0}x^2`, label: 'בדיקת 0/0' },
    { at: r`=\lim_{x\to0}\frac{2e^{2x}-2}{2x}`, label: 'לופיטל', after: [['בדיקת 0/0 שוב', r`2e^{0}-2=0,\qquad2\cdot0=0\quad\left[\tfrac00\right]`]] },
    { at: r`\frac{2e^{2x}-\ans{2}}{2x}`, label: 'לופיטל שוב', tex: r`\lim_{x\to0}\frac{2e^{2x}-2}{2x}=\lim_{x\to0}\frac{4e^{2x}}{2}=\ans{2}` },
  ],
  'u11-e8': [
    { at: r`\ln x\to\infty,\qquad\sqrt x\to\infty`, label: 'בדיקת ∞/∞' },
    { at: r`=\lim_{x\to\infty}\frac{\dfrac1x}{\dfrac1{2\sqrt x}}`, label: 'לופיטל' },
    { at: r`\frac{\dfrac1x}{\dfrac1{2\sqrt x}}=\frac2{\sqrt x}`, label: 'שבר מקונן' },
  ],
  'u11-e9': [
    { at: r`x\ln x=\frac{\ln x}{\dfrac1x}`, label: 'כתיבה כמנה' },
    { at: r`=\lim_{x\to0^+}\frac{\dfrac1x}{-\dfrac1{x^2}}`, label: 'לופיטל' },
    { at: r`\frac{\dfrac1x}{-\dfrac1{x^2}}=-x`, label: 'שבר מקונן' },
  ],

  // ---------- יחידה 12 ----------
  'u12-e4': [{ at: r`\ans{(2,f(2))=(2,-16)}`, label: 'נקודת פיתול' }],
  'u12-e8': [{ at: r`2x+2y=24\iff y=12-x`, label: 'בידוד y' }],

  // ---------- יחידה 03 ----------
  'lead-4n3': [
    { at: r`\frac{\dfrac{4n^3}{n^3}-\dfrac{2n}{n^3}`, label: 'חילוק כל מחובר' },
    { at: r`\dfrac{4\xo{n^3}}`, label: 'צמצום חזקות' },
  ],
  'conj-10n': [{ at: r`\hl{\left(\sqrt{n^2+10n}+n\right)}`, label: 'כפל בצמוד' }],
  'euler-10': [{ at: r`n+2=\hl{(n-3)+5}`, label: 'כתיבה מחדש של המונה' }],
  'ratio-growth': [
    { at: r`\frac{3\cdot\xo{3^n}`, label: 'ביטול וצמצום', before: [['חיוביות', r`a_n=\frac{3^n\,n!}{n^n}>0`], ['מנת שכנים', r`\frac{a_{n+1}}{a_n}=\frac{3^{n+1}(n+1)!}{(n+1)^{n+1}}\cdot\frac{n^n}{3^n\,n!}`]] },
    { at: r`=3\left(\frac n{n+1}\right)^n`, label: 'קיבוץ חזקות', tex: r`\frac{a_{n+1}}{a_n}=3\left(\frac n{n+1}\right)^n` },
    { at: r`\hl{\frac3e}>1`, label: 'מבחן המנה' },
  ],
  'conj-two-roots': [{ at: r`\left(\hl{\sqrt{n^2+3n}+\sqrt{n^2-n}}\right)}`, label: 'כפל בצמוד' }],
  'nested-root': [{ at: r`\left(\hl{\sqrt{n+\sqrt n}+\sqrt n}\right)}`, label: 'כפל בצמוד' }],
  'cube-root-diff': [
    { at: r`+\hl{0}+\hl{0}`, label: 'האיברים הנגדיים מתבטלים' },
    { at: r`=\frac{\left(\sqrt[3]{n+1}\right)^3-\left(\sqrt[3]{n}\right)^3}{C_n}`, label: 'מה שנשאר במונה' },
    { at: r`&=\frac{\sqrt[3]{n^2}}{C_n}`, label: 'כפל בגורם החיצוני' },
  ],
  'euler-hard': [
    { at: r`\hl{u_nv_n}`, label: 'מכפלת התוספת במעריך', tex: r`u_n=\frac{2n-2}{n^2-n+3}\ \Rightarrow\ \hl{u_n\cdot n}=\frac{2n^2-2n}{n^2-n+3}=\frac{2-\dfrac2n}{1-\dfrac1n+\dfrac3{n^2}}\longrightarrow2` },
    { at: r`\left[\left(1+u_n\right)^{1/u_n}\right]`, label: 'גבול אוילר' },
  ],
};
