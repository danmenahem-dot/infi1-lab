/* תרגילי גיר שנכתבו ישירות, ברמה שחסרה בבנק של היחידה (כאן רמה 5 ביחידות 08, 09, 11).
   rows: [הערת גיר קצרה, שורת LaTeX]. \xo מחיקה, \hl הדגשה, \tz שואף ל־0, \tend{…}{L} שואף ל־L, \ans הקפת תשובה.
   רמה 5 חייבת להיות קשה מרמה 4 של אותה יחידה: שני כלים משולבים או תנאי שצריך לבדוק פעמיים (ביקורת דן, 2026-12-10).
   הבדיקה המספרית ב־tools/verify.mjs (CHALK_CHECKS). העשרה, לא מפרנק. */
const r = String.raw;

export const CHALK_EXTRA = {
  '#/u08/board': [
    { id: 'chalk-u08-5', level: 5, title: 'שורש ריבועי מול שורש שלישי', task: r`חשבו \(\displaystyle\lim_{x\to0}\frac{\sqrt{1+x}-\sqrt[3]{1+x}}{x}\).`, rows: [
      ['', r`\lim_{x\to0}\frac{\sqrt{1+x}-\sqrt[3]{1+x}}{x}\quad\left[\tfrac00\right]`],
      ['הוספה וחיסור של 1', r`=\lim_{x\to0}\left(\frac{\sqrt{1+x}\hl{-1}}{x}-\frac{\sqrt[3]{1+x}\hl{-1}}{x}\right)`],
      ['כפל בצמוד', r`\frac{\sqrt{1+x}-1}{x}\cdot\hl{\frac{\sqrt{1+x}+1}{\sqrt{1+x}+1}}=\frac{\xo{1}+x\xo{-1}}{x\left(\sqrt{1+x}+1\right)}=\frac1{\sqrt{1+x}+1}`],
      ['הגדרת משתנה', r`b=\sqrt[3]{1+x},\qquad b^3-1=x`],
      ['כפל בצמוד של שורש שלישי', r`\frac{b-1}{x}\cdot\hl{\frac{b^2+b+1}{b^2+b+1}}=\frac{b^3-1}{x\left(b^2+b+1\right)}=\frac{\xo{x}}{\xo{x}\left(b^2+b+1\right)}=\frac1{b^2+b+1}`],
      ['מעבר לגבול', r`\frac1{\sqrt{1+x}+1}\to\frac12,\qquad b\to1\ \Rightarrow\ \frac1{b^2+b+1}\to\frac13`],
      ['חיסור הגבולות', r`\frac12-\frac13=\ans{\frac16}`]] },
  ],
  '#/u09/board': [
    { id: 'chalk-u09-5', level: 5, title: 'שני פרמטרים ושני צדדים', task: r`מצאו \(a\) ו־ \(c\) כך ש־ \(f\) רציפה ב־0: \(f(x)=\dfrac{\sin(ax)}{x}\) עבור \(x<0\) ו־ \(f(x)=\dfrac{\sqrt{x+4}-2}{x}\) עבור \(x>0\), וגם \(f(0)=c\).`, rows: [
      ['', r`f(x)=\begin{cases}\dfrac{\sin(ax)}{x},&x<0\\c,&x=0\\\dfrac{\sqrt{x+4}-2}{x},&x>0\end{cases}`],
      ['צריך ש־ (רציפות ב־0)', r`\lim_{x\to0^-}f(x)=\lim_{x\to0^+}f(x)=f(0)=c`],
      ['גבול משמאל', r`\lim_{x\to0^-}\frac{\sin(ax)}{x}=\lim_{x\to0^-}a\cdot\hl{\frac{\sin(ax)}{ax}}=a\cdot1=a\quad(a\ne0)`],
      ['כפל בצמוד', r`\frac{\sqrt{x+4}-2}{x}\cdot\hl{\frac{\sqrt{x+4}+2}{\sqrt{x+4}+2}}=\frac{x+\xo{4}-\xo{4}}{x\left(\sqrt{x+4}+2\right)}=\frac1{\sqrt{x+4}+2}`],
      ['גבול מימין', r`\lim_{x\to0^+}\frac1{\sqrt{x+4}+2}=\frac1{2+2}=\frac14`],
      ['השוואת שלושת הערכים', r`a=\frac14,\qquad c=\frac14`],
      ['מסקנה', r`\ans{a=c=\frac14}`]] },
  ],
  '#/u11/board': [
    { id: 'chalk-u11-5', level: 5, title: 'אינסוף פחות אינסוף ולופיטל פעמיים', task: r`חשבו \(\displaystyle\lim_{x\to0}\left(\frac1x-\frac1{\sin x}\right)\).`, rows: [
      ['', r`\lim_{x\to0}\left(\frac1x-\frac1{\sin x}\right)\quad\left[\infty-\infty\right]`],
      ['מכנה משותף', r`=\lim_{x\to0}\frac{\sin x-x}{x\sin x}`],
      ['בדיקת 0/0', r`\sin0-0=0,\qquad0\cdot\sin0=0\quad\left[\tfrac00\right]`],
      ['לופיטל', r`=\lim_{x\to0}\frac{\hl{\cos x-1}}{\hl{\sin x+x\cos x}}`],
      ['בדיקת 0/0 שוב', r`\cos0-1=0,\qquad\sin0+0\cdot\cos0=0\quad\left[\tfrac00\right]`],
      ['לופיטל שוב', r`=\lim_{x\to0}\frac{-\sin x}{\cos x+\cos x-x\sin x}=\lim_{x\to0}\frac{-\sin x}{2\cos x-x\sin x}`],
      ['הצבה', r`=\frac{-0}{2-0}=\ans{0}`]] },
  ],
};

// בדיקה מספרית: הביטוי ליד הנקודה מול התשובה (משמש את verify)
export const CHALK_CHECKS = [
  ['chalk-u08-5', x => (Math.sqrt(1 + x) - Math.cbrt(1 + x)) / x, 0, 1 / 6],
  ['chalk-u09-5', x => x < 0 ? Math.sin(x / 4) / x : (Math.sqrt(x + 4) - 2) / x, 0, 0.25],
  ['chalk-u11-5', x => 1 / x - 1 / Math.sin(x), 0, 0],
];
