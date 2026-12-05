/* עזרים משותפים ללוחות יחידה 02: סכום, השוואה מספרית, צעד ולוח. */
const r = String.raw;
export const sum = (n, term) => Array.from({ length: n }, (_, i) => term(i)).reduce((a, b) => a + b, 0);
export const eq = (a, b) => Math.abs(a - b) <= 1e-10 * Math.max(1, Math.abs(a), Math.abs(b));
export const step = (kind, tex, what, why, rule, goal, holds, expand, [q, right, wrong, fb]) => ({
  kind, tex, what, why, rule, goal, holds, rel: '',
  expand: expand.map(([tex, rule, warn, more]) => ({ tex, rule, warn, ...more })), // more: {what, why, cond, gain}
  choice: { q, opts: [{ t: wrong, fb }, { t: right, ok: true }] },
});
export const board = (n, level, title, task, start, identify, tool, steps, takeaway) => ({
  id: 'u02-e' + n, level, title, task, start, identify, tool,
  domain: r`היחידה משתמשת באינדקסים טבעיים חיוביים. בודקים את האינדקס הראשון בכל נוסחה ואת סימן המכנה לפני השוואת שברים.`,
  v: { name: 'n', type: 'n' }, steps, takeaway,
});
