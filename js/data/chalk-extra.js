/* תרגילי גיר שנכתבו ישירות, ברמה שחסרה בבנק של היחידה (כאן רמה 5 ביחידות 08, 09, 11).
   rows: [הערת גיר קצרה, שורת LaTeX]. \xo מחיקה, \hl הדגשה, \tz שואף ל־0, \tend{…}{L} שואף ל־L, \ans הקפת תשובה.
   הבדיקה המספרית ב־tools/verify.mjs (CHALK_CHECKS). העשרה, לא מפרנק. */
const r = String.raw;

export const CHALK_EXTRA = {
  '#/u08/board': [
    { id: 'chalk-u08-5', level: 5, title: 'צמוד עם שני שורשים', task: r`חשבו \(\displaystyle\lim_{x\to0}\frac{\sqrt{1+x}-\sqrt{1-x}}{x}\).`, rows: [
      ['', r`\lim_{x\to0}\frac{\sqrt{1+x}-\sqrt{1-x}}{x}`],
      ['כופלים בצמוד', r`=\lim_{x\to0}\frac{\sqrt{1+x}-\sqrt{1-x}}{x}\cdot\hl{\frac{\sqrt{1+x}+\sqrt{1-x}}{\sqrt{1+x}+\sqrt{1-x}}}`],
      ['a²−b²', r`=\lim_{x\to0}\frac{\xo{1}+x-\xo{1}+x}{x\left(\sqrt{1+x}+\sqrt{1-x}\right)}`],
      ['מצמצמים ב-x', r`=\lim_{x\to0}\frac{2\xo{x}}{\xo{x}\left(\sqrt{1+x}+\sqrt{1-x}\right)}`],
      ['מציבים', r`=\frac{2}{\sqrt1+\sqrt1}=\ans{1}`]] },
  ],
  '#/u09/board': [
    { id: 'chalk-u09-5', level: 5, title: 'ערך שעושה את הפונקציה רציפה', task: r`מצאו \(a\) כך ש־ \(f(x)=\dfrac{\sqrt{x+4}-2}{x}\) עבור \(x\ne0\) ו־ \(f(0)=a\) רציפה ב־0.`, rows: [
      ['', r`\lim_{x\to0}\frac{\sqrt{x+4}-2}{x}=f(0)=a`],
      ['כופלים בצמוד', r`\frac{\sqrt{x+4}-2}{x}\cdot\hl{\frac{\sqrt{x+4}+2}{\sqrt{x+4}+2}}=\frac{x+\xo{4}-\xo{4}}{x\left(\sqrt{x+4}+2\right)}`],
      ['מצמצמים ב-x', r`=\frac{\xo{x}}{\xo{x}\left(\sqrt{x+4}+2\right)}=\frac{1}{\sqrt{x+4}+2}`],
      ['מעבר לגבול', r`\lim_{x\to0}\frac{1}{\sqrt{x+4}+2}=\frac1{2+2}=\frac14`],
      ['רציפות', r`a=\ans{\frac14}`]] },
  ],
  '#/u11/board': [
    { id: 'chalk-u11-5', level: 5, title: 'לופיטל פעמיים', task: r`חשבו \(\displaystyle\lim_{x\to0}\frac{e^x-1-x}{x^2}\).`, rows: [
      ['', r`\lim_{x\to0}\frac{e^x-1-x}{x^2}\quad\left[\tfrac00\right]`],
      ['לופיטל', r`=\lim_{x\to0}\frac{\hl{e^x-1}}{\hl{2x}}\quad\left[\tfrac00\right]`],
      ['לופיטל שוב', r`=\lim_{x\to0}\frac{\tend{e^x}{1}}{2}`],
      ['מציבים', r`=\ans{\frac12}`]] },
  ],
};

// בדיקה מספרית: הביטוי ליד הנקודה מול התשובה (משמש את verify)
export const CHALK_CHECKS = [
  ['chalk-u08-5', x => (Math.sqrt(1 + x) - Math.sqrt(1 - x)) / x, 0, 1],
  ['chalk-u09-5', x => (Math.sqrt(x + 4) - 2) / x, 0, 0.25],
  ['chalk-u11-5', x => (Math.exp(x) - 1 - x) / (x * x), 0, 0.5],
];
