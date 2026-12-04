/* יחידה 04 · עזרים ללוחות הוכחה: צעד כטענה בפני עצמה (כמו ביחידה 02), ורשתות ערכים לבדיקת ε ורף M. */
import { eq, step } from './sequence-helpers.js';
const r = String.raw;
export { eq, step };
export const EPS = [0.9, 0.5, 0.2, 0.1, 0.03, 0.01, 0.002];
export const BIG = [0.5, 1, 3, 10, 50, 120.5];
export const forEps = f => EPS.every(f);
export const forBig = f => BIG.every(f);
// סדרה רקורסיבית: a[1]=first, a[n+1]=next(a[n], n). הערכים נשמרים בטבלה כדי שהבדיקה תהיה מהירה.
export const seq = (len, first, next) => { const a = [0, first]; for (let n = 1; n < len; n++) a.push(next(a[n], n)); return n => a[n]; };

const DOMAIN = r`האינדקס \(n\) טבעי חיובי. \(\varepsilon>0\) הוא מספר שרירותי, ו־ \(N\) הוא מספר טבעי שבוחרים אחרי שקיבלנו את \(\varepsilon\).`;
export const board = (n, level, title, task, start, identify, tool, steps, takeaway, extra = {}) => ({
  id: 'u04-e' + n, level, title, task, start, identify, tool, domain: DOMAIN, v: { name: 'n', type: 'n' },
  steps: steps.map((s, i) => (level + i) % 2 ? { ...s, choice: { ...s.choice, opts: [...s.choice.opts].reverse() } } : s),
  takeaway, ...extra,
});
