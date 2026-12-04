// אימות מתמטי של נתוני הלוח החי. שימוש: node tools/verify.mjs
// בודק: כל שורה שווה לקודמת (Compute Engine, בדגימה), ערך הגבול, שכל "טעות צפויה" אכן שגויה,
// שרשראות שוויון בפירוק האלגברה, שכל נוסחה עוברת KaTeX, ושבודק הצעדים מסווג נכון קלטים לדוגמה.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { ComputeEngine } from '../vendor/compute-engine/compute-engine.js';
import { setEngine, equal, strip, checkStep } from '../js/checker.js';
import { conjugate, BOARDS } from '../js/data/seq-limits.js';
import { FRACTIONS } from '../js/data/fractions.js';
import { TOOL_ITEMS, EPS_SEQS } from '../js/data/seq-trainer.js';

const ce = new ComputeEngine();
setEngine(Promise.resolve(ce));
const katex = createRequire(import.meta.url)('../vendor/katex/katex.min.js');
const KOPT = { throwOnError: true, strict: 'ignore', trust: true, macros: { '\\k': '\\htmlData{k=#1}{#2}', '\\op': '\\htmlClass{op-#1}{#2}' } };

let fail = 0, ok = 0;
const bad = (m) => { fail++; console.log('FAIL', m); };
const good = () => { ok++; };
function kx(t, where) { try { katex.renderToString(t, KOPT); good(); } catch (e) { bad(`${where}: KaTeX ${e.message}`); } }
const texIn = str => [...String(str).matchAll(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g)].map(m => m[1] || m[2]);

// שרשרת a=b=c עם כמה משתנים: הצבה אקראית חיובית
const VARS = { n: [3, 7, 12.5], x: [2.3, 5.1, 9.7], a: [1.7, 4.2, 6.6], b: [0.9, 2.2, 3.1], c: [1.3, 2.9, 5.4] };
function chainOk(t) {
  if (/\\to|\\sim|\\quad|\\text|\\gcd|\\operatorname|\\neq|\\ge|\\le|\\approx|,/.test(t)) return null;
  const parts = strip(t).split('=').filter(Boolean);
  if (parts.length < 2) return null;
  for (let i = 0; i < 3; i++) {
    const sub = Object.fromEntries(Object.entries(VARS).map(([k, v]) => [k, v[i]]));
    const vals = parts.map(p => ce.parse(p).subs(sub).N().re);
    if (vals.some(v => !Number.isFinite(v))) return `לא מספרי: ${parts.join(' | ')}`;
    if (vals.some(v => Math.abs(v - vals[0]) > 1e-8 * Math.max(1, Math.abs(v)))) return `לא שווה: ${parts.join(' = ')} → ${vals.join(', ')}`;
  }
  return true;
}

async function checkExample(ex) {
  const w = ex.title;
  kx((ex.pre || '') + ex.start, `${w} start`);
  for (const t of [ex.task, ex.identify, ex.tool, ex.domain, ex.takeaway]) texIn(t).forEach(x => kx(x, `${w} text`));
  let prev = ex.start;
  for (const [i, st] of ex.steps.entries()) {
    const where = `${w} step ${i + 1}`;
    kx('=' + st.tex, where);
    for (const t of [st.what, st.why, st.rule, st.goal]) texIn(t).forEach(x => kx(x, where + ' text'));
    if (st.holds) {   // שורת טענה (אי־שוויון): בדיקה מספרית ל־n=1..300
      let okH = true;
      for (let n = 1; n <= 300; n++) if (!st.holds(n)) { okH = false; bad(`${where}: הטענה לא מתקיימת ב־n=${n}`); break; }
      if (okH) good();
    }
    if (st.ask) {
      kx(st.ask.ans, where + ' ask');
      texIn(st.ask.q).forEach(x => kx(x, where + ' ask text'));
      for (const m of st.mistakes || []) (await equal(m.tex, st.ask.ans, ex.v)).same ? bad(`${where}: "טעות" שווה לתשובה`) : good();
      const r = await checkStep(st.ask.ans, prev, st, ex.v);
      r.status === 'exact' ? good() : bad(`${where}: התשובה לשאלה לא מתקבלת (${r.status})`);
    }
    if (st.limit != null) {
      for (const of of st.of || [prev]) {
        const big = ce.parse(strip(of)).subs({ n: 1e7 }).N().re;
        Math.abs(big - st.limit) < 1e-5 ? good() : bad(`${where}: גבול ${big} ≠ ${st.limit}`);
      }
      if (!st.of) {
        const tail = strip(st.tex).split('=').pop();
        Math.abs(ce.parse(tail).N().re - st.limit) < 1e-12 ? good() : bad(`${where}: הערך המוצג אינו ${st.limit}`);
      }
      for (const m of st.mistakes || []) Math.abs(ce.parse(m.tex).N().re - st.limit) > 1e-9 ? good() : bad(`${where}: טעות צפויה שווה לגבול`);
    } else if (st.rel === '' || st.ask) {
      if (!st.holds && !st.ask) bad(`${where}: שורת טענה בלי holds או ask`);
    } else {
      const r = await equal(st.tex, prev, ex.v);
      r.same ? good() : bad(`${where}: לא שווה לשורה הקודמת (בהצבה ${r.at}: ${r.b} מול ${r.a})`);
      for (const m of st.mistakes || []) {
        kx(m.tex, where + ' mistake');
        (await equal(m.tex, prev, ex.v)).same ? bad(`${where}: "טעות" ${m.tex} דווקא נכונה`) : good();
      }
      prev = st.tex;
    }
    for (const x of st.expand || []) {
      kx(x.tex, where + ' expand');
      const c = chainOk(x.tex);
      if (c === true) good(); else if (c) bad(`${where} expand: ${c}`);
      for (const t of [x.rule, x.warn]) texIn(t).forEach(y => kx(y, where + ' expand text'));
    }
  }
}

for (const b of BOARDS) await checkExample(b);
BOARDS.map(b => b.level).join() === '1,2,4' ? good() : bad('לוחות יחידה 03: צפויות רמות 1, 2, 4');
for (const f of FRACTIONS) await checkExample(f);
FRACTIONS.length === 10 ? good() : bad('צריך 10 תרגילי שברים');

// כיווניות: תחילית עברית לא צמודה לנוסחה, ואין רשימת נוסחאות מופרדות בפסיק (מתהפכת בטקסט RTL)
{
  const dir = new URL('../js/', import.meta.url);
  const files = [];
  (function walk(d) { for (const f of readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(new URL(f.name + '/', d)) : f.name.endsWith('.js') && files.push(new URL(f.name, d)); })(dir);
  for (const f of files) {
    const t = readFileSync(f, 'utf8'), name = f.pathname.split('/').slice(-2).join('/');
    const glued = t.match(/[א-ת]־?\\{1,2}\(/g), joined = t.match(/\\{1,2}\),\s*\\{1,2}\(/g);
    glued ? bad(`${name}: תחילית צמודה לנוסחה ×${glued.length}`) : good();
    joined ? bad(`${name}: נוסחאות מופרדות בפסיק ×${joined.length}`) : good();
  }
}

// מאמן "איזה כלי?": נוסחאות וערכי גבול
for (const it of TOOL_ITEMS) {
  kx(it.tex, it.id);
  const v = it.num(it.atN);
  Math.abs(v - it.value) < (it.tol || 1e-3) ? good() : bad(`${it.id}: מספרית ${v} ≠ ${it.value}`);
  it.qs.length === 3 && it.qs.every(q => q.opts.some(o => o.ok)) ? good() : bad(`${it.id}: חסרה תשובה נכונה`);
  for (const q of it.qs) for (const o of q.opts) texIn(o.t).forEach(x => kx(x, it.id + ' opt'));
  texIn(it.explain).forEach(x => kx(x, it.id + ' explain'));
}
// מעבדת ε–N: נוסחת N שמוצגת אכן מספיקה, והשגיאה יורדת (כדי שחיפוש N יהיה נכון)
for (const sq of EPS_SEQS) {
  kx(sq.tex, sq.id);
  for (const eps of [0.5, 0.1, 0.03, 0.007]) {
    const N = sq.formulaN ? sq.formulaN(eps) : null;
    if (N != null) {
      let okN = true;
      for (let n = Math.floor(N) + 1; n < Math.floor(N) + 5000; n++) if (Math.abs(sq.a(n) - sq.L) >= eps) { okN = false; break; }
      okN ? good() : bad(`${sq.id}: N=${N} לא מספיק ל־ε=${eps}`);
    }
  }
  let mono = true;
  for (let n = 1; n < 20000; n++) if (Math.abs(sq.a(n + 1) - sq.L) > Math.abs(sq.a(n) - sq.L) + 1e-15) { mono = false; break; }
  mono ? good() : bad(`${sq.id}: השגיאה אינה יורדת`);
}

// בודק הצעדים: סיווג קלטים לדוגמה
const s1 = conjugate.steps[2];
const cases = [
  [String.raw`\frac{8n+3}{\sqrt{n^2+8n+3}+n}`, conjugate.steps[1].tex, s1, 'exact'],
  [String.raw`\frac{2n^2+8n+3}{\sqrt{n^2+8n+3}+n}`, conjugate.steps[1].tex, s1, 'mistake'],
  [String.raw`\frac{8n+3}{\sqrt{n^2+8n+3}+n}+1`, conjugate.steps[1].tex, s1, 'wrong'],
  [String.raw`\frac{8+\frac{3}{n}}{\sqrt{1+\frac{8}{n}+\frac{3}{n^2}}+1}`, conjugate.steps[1].tex, s1, 'alt'],
  ['4', conjugate.steps[4].tex, conjugate.steps[5], 'exact'],
  ['8', conjugate.steps[4].tex, conjugate.steps[5], 'mistake'],
  [String.raw`\frac{3}{4}`, FRACTIONS[0].steps[0].tex, FRACTIONS[0].steps[1], 'exact'],
  [String.raw`\frac{18}{12}`, FRACTIONS[0].steps[0].tex, FRACTIONS[0].steps[1], 'mistake'],
  [String.raw`\frac{x}{x+4}`, FRACTIONS[1].start, FRACTIONS[1].steps[0], 'alt'],
];
for (const [inp, cur, st, want] of cases) {
  const v = cases.indexOf(cases.find(c => c[0] === inp)) >= 6 ? (inp.includes('x') ? FRACTIONS[1].v : undefined) : conjugate.v;
  const r = await checkStep(inp, cur, st, v);
  r.status === want ? good() : bad(`checkStep(${inp}) = ${r.status}, ציפיתי ${want}`);
}

console.log(`\n${ok} בדיקות עברו, ${fail} נכשלו`);
process.exit(fail ? 1 : 0);
