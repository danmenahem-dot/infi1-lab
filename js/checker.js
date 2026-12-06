/* בודק צעדים: שקילות מספרית בעזרת Compute Engine (נטען רק כשצריך), ואבחון טעויות לפי נתוני התרגיל.
   משמש גם בדפדפן וגם בסקריפט האימות (tools/verify.mjs). */
let cePromise = null;
export function setEngine(p) { cePromise = p; }
function engine() {
  if (!cePromise) cePromise = import('../vendor/compute-engine/compute-engine.js').then(m => new m.ComputeEngine());
  return cePromise;
}

// מסיר את פקודות הסימון של הלוח (\k, \op) ואת הקידומת \lim
export function strip(t) {
  return String(t)
    .replace(/\\(?:k|op)\{[^}]*\}/g, '')
    .replace(/\{([+\-−])\}/g, '$1')   // עוגן סביב סימן בודד (חצי פילוג של מינוס)
    .replace(/\\lim_\{[^}]*\}/g, '')
    .replace(/\\(?:left|right)(?=[()[\]|.])/g, '')
    .replace(/\\[,;!]/g, ' ')
    .replace(/^\s*=/, '')
    .trim();
}

// ערכי דגימה לפי סוג המשתנה, בלי הנקודות שהוצאו מהתחום
function samples(v) {
  if (v.type === 'n') return [0, 1, 3, 6, 11, 38, 99].map(offset => (v.min ?? 2) + offset);
  const bad = v.exclude || [];
  return [-3.7, -1.3, 0.6, 1.7, 2.45, 3.3, 5.9, 11.2].filter(x => bad.every(b => Math.abs(x - b) > 1e-6) && (v.min == null || x > v.min));
}

function valueAt(ce, latex, name, x) {
  const e = ce.parse(strip(latex));
  const r = name ? e.subs({ [name]: x }).N() : e.N();
  const re = r.re, im = r.im;
  if (typeof re !== 'number' || !Number.isFinite(re) || (im && Math.abs(im) > 1e-9)) return NaN;
  return re;
}
const close = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));

/* האם שני ביטויים שווים בכל נקודות הדגימה. מחזיר {same, at, a, b} עם נקודה שבה שונים */
export async function equal(a, b, v) {
  const ce = await engine();
  const name = v && v.name;
  const xs = name ? samples(v) : [0];
  for (const x of xs) {
    const va = valueAt(ce, a, name, x), vb = valueAt(ce, b, name, x);
    if (!close(va, vb)) return { same: false, at: x, a: va, b: vb };
  }
  return { same: true };
}
export async function numeric(latex) { const ce = await engine(); return valueAt(ce, latex, null, 0); }
export async function valueAtN(latex, name, x) { const ce = await engine(); return valueAt(ce, latex, name, x); }

// השוואה מבנית גסה: אותו ביטוי אחרי ניקוי רווחים וסוגריים מסולסלים כפולים
const norm = t => strip(t).replace(/\s+/g, '').replace(/\\cdot/g, '*').replace(/\\dfrac/g, '\\frac');
async function sameForm(a, b) {
  if (norm(a) === norm(b)) return true;
  const ce = await engine();
  try { return ce.parse(strip(a)).isSame(ce.parse(strip(b))); } catch { return false; }
}

const fmt = x => Number.isFinite(x) ? String(+x.toFixed(6)) : 'לא מוגדר';

/* בדיקת הצעד הבא בלוח.
   cur: השורה הנוכחית, step: הצעד הצפוי (tex, limit?, mistakes?), v: המשתנה.
   מחזיר {status: 'exact'|'alt'|'same'|'wrong'|'mistake'|'empty', msg} */
export async function checkStep(input, cur, step, v) {
  const s = strip(input);
  if (!s) return { status: 'empty', msg: 'כתבו את השורה הבאה בשדה.' };
  if (step.ask) {   // שאלה ממוקדת על חלק מהצעד (למשל חסם תחתון): משווים לתשובה, לא לשורה הקודמת
    let r;
    try { r = await equal(s, step.ask.ans, v); } catch { return { status: 'wrong', msg: 'לא הצלחתי לקרוא את הביטוי. בדקו סוגריים ושברים.' }; }
    if (r.same) return { status: 'exact', msg: 'נכון.' };
    for (const m of step.mistakes || []) if ((await equal(s, m.tex, v)).same) return { status: 'mistake', msg: m.msg };
    return { status: 'wrong', msg: step.ask.hint || 'עדיין לא. פתחו רמז או "הראה את הצעד".' };
  }
  if (step.limit != null) {
    const val = await numeric(s).catch(() => NaN);
    if (close(val, step.limit)) return { status: 'exact', msg: 'נכון. זה ערך הגבול.' };
    for (const m of step.mistakes || []) if (close(val, await numeric(m.tex))) return { status: 'mistake', msg: m.msg };
    return { status: 'wrong', msg: `הערך שכתבתם הוא \\(${fmt(val)}\\). בדקו לאן שואף כל חלק בנפרד: מה שואף ל־0 ומה נשאר.` };
  }
  let eq;
  try { eq = await equal(s, cur, v); } catch { return { status: 'wrong', msg: 'לא הצלחתי לקרוא את הביטוי. בדקו סוגריים ושברים.' }; }
  if (!eq.same) {
    for (const m of step.mistakes || []) if ((await equal(s, m.tex, v)).same) return { status: 'mistake', msg: m.msg };
    const at = v && v.name ? `בהצבה \\(${v.name}=${eq.at}\\) ` : '';
    return { status: 'wrong', msg: `${at}השורה הקודמת שווה \\(${fmt(eq.b)}\\), והשורה שכתבתם שווה \\(${fmt(eq.a)}\\). ביטוי שווה חייב לתת אותו ערך בכל הצבה, אז יש טעות אלגברית. נסו שוב או פתחו רמז.` };
  }
  if (await sameForm(s, step.tex)) return { status: 'exact', msg: 'מצוין, זה בדיוק הצעד.' };
  if (await sameForm(s, cur)) return { status: 'same', msg: 'זה אותו ביטוי כמו בשורה הקודמת. השוויון נכון, אבל עוד לא ביצעתם פעולה שמקדמת.' };
  return { status: 'alt', msg: 'הביטוי שלכם שווה לשורה הקודמת, כלומר הצעד נכון. הוא שונה מהצעד שבחרנו כאן, וזה בסדר: יש יותר מדרך אחת. הלוח ימשיך מהצעד שלנו כדי שתוכלו להשוות.' };
}
