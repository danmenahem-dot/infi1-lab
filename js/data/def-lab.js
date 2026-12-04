/* יחידה 04 · לוגיקת המעבדות: רצועת ε ובחירת N, וקורי עכביש לסדרות רקורסיביות. */
const r = String.raw;

// converges=false: L הוא מועמד שגוי, והמעבדה מראה שאף N לא עובד
export const STRIP_SEQS = [
  { id: 'inv', label: 'אחד חלקי n', tex: r`a_n=\frac1n,\quad L=0`, a: n => 1 / n, L: 0, converges: true, formulaN: e => 1 / e, formulaTex: r`N>\frac1\varepsilon` },
  { id: 'rat', label: 'רציונלית: מעלה אחת במונה ובמכנה', tex: r`a_n=\frac{4n+1}{2n+3},\quad L=2`, a: n => (4 * n + 1) / (2 * n + 3), L: 2, converges: true, formulaN: e => 5 / (2 * e), formulaTex: r`N>\frac5{2\varepsilon}` },
  { id: 'quad', label: 'רציונלית: מעלה שנייה', tex: r`a_n=\frac{2n^2+1}{n^2+n+1},\quad L=2`, a: n => (2 * n * n + 1) / (n * n + n + 1), L: 2, converges: true, formulaN: e => 2 / e, formulaTex: r`N>\frac2\varepsilon` },
  { id: 'root', label: 'הפרש שני שורשים', tex: r`a_n=\sqrt{n+1}-\sqrt n,\quad L=0`, a: n => 1 / (Math.sqrt(n + 1) + Math.sqrt(n)), L: 0, converges: true, formulaN: e => 1 / (e * e), formulaTex: r`N>\frac1{\varepsilon^2}` },
  { id: 'half', label: 'שורש פחות n', tex: r`a_n=\sqrt{n^2+n}-n,\quad L=\frac12`, a: n => n / (Math.sqrt(n * n + n) + n), L: 0.5, converges: true, formulaN: e => 1 / (8 * e), formulaTex: r`N>\frac1{8\varepsilon}` },
  { id: 'osc', label: 'סדרה מתנדנדת עם מועמד שגוי', tex: r`a_n=\sin\frac{n\pi}2+\frac1n,\quad L=1`, a: n => [1, 0, -1, 0][(n - 1) % 4] * 1 + 1 / n, L: 1, converges: false, formulaN: null, formulaTex: '' },
];
// החל מאיזה אינדקס כל האיברים עד horizon בתוך הרצועה: מחזיר { ok, bad } כש־bad הוא האינדקס הראשון שמחוץ לרצועה אחרי N
export function stripState(seq, eps, N, horizon = 600) {
  for (let n = N + 1; n <= horizon; n++) if (!(Math.abs(seq.a(n) - seq.L) < eps)) return { ok: false, bad: n };
  return { ok: true, bad: null };
}
export function stripPoints(seq, eps, N, count) {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1, value = seq.a(n);
    return { n, value, inside: Math.abs(value - seq.L) < eps, after: n > N };
  });
}

// סדרות רקורסיביות לקורי עכביש: f, תחום x להצגה, ערך התחלה ברירת מחדל ושמות נקודות שבת צפויות
export const COBWEB_SEQS = [
  { id: 'lin', label: 'קו ישר: עולה לנקודת שבת', tex: r`a_{n+1}=\frac{a_n+8}3`, f: x => (x + 8) / 3, lo: 0, hi: 7, start: 2, fixed: [4] },
  { id: 'root', label: 'שורש: יורדת לנקודת שבת', tex: r`a_{n+1}=\sqrt{12+a_n}`, f: x => Math.sqrt(12 + x), lo: 0, hi: 8, start: 6, fixed: [4] },
  { id: 'hyp', label: 'הופכי: שתי נקודות שבת', tex: r`a_{n+1}=\frac{4a_n-3}{a_n}`, f: x => 4 - 3 / x, lo: 0.5, hi: 5, start: 2, fixed: [1, 3] },
  { id: 'quad', label: 'פרבולה: שתי נקודות שבת', tex: r`a_{n+1}=\frac{a_n^2+6}5`, f: x => (x * x + 6) / 5, lo: 0, hi: 4, start: 1, fixed: [2, 3] },
  { id: 'flip', label: 'היפוך סימן: מתחלפת', tex: r`a_{n+1}=2-a_n`, f: x => 2 - x, lo: -1, hi: 3, start: 0, fixed: [1] },
  { id: 'harm', label: 'הוספת ההופכי: מתבדרת', tex: r`a_{n+1}=a_n+\frac1{a_n}`, f: x => x + 1 / x, lo: 0.5, hi: 6, start: 1, fixed: [] },
];
export const orbit = (f, start, steps) => { const a = [start]; for (let i = 0; i < steps; i++) a.push(f(a[i])); return a; };
// נקודות שבת: שינויי סימן של f(x)−x על רשת עדינה, ואז חצייה
export function fixedPoints(f, lo, hi) {
  const out = [], k = 4000, g = x => f(x) - x;
  for (let i = 0; i < k; i++) {
    let a = lo + (hi - lo) * i / k, b = lo + (hi - lo) * (i + 1) / k;
    const ga = g(a), gb = g(b);
    if (!Number.isFinite(ga) || !Number.isFinite(gb) || ga * gb > 0) continue;
    for (let j = 0; j < 60; j++) { const m = (a + b) / 2; (g(a) * g(m) <= 0) ? b = m : a = m; }
    out.push(+((a + b) / 2).toFixed(6));
  }
  return out.filter((x, i) => i === 0 || Math.abs(x - out[i - 1]) > 1e-4);
}
