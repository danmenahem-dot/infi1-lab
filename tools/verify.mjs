// אימות מתמטי של נתוני הלוח החי. שימוש: node tools/verify.mjs
// בודק: כל שורה שווה לקודמת (Compute Engine, בדגימה), ערך הגבול, שכל "טעות צפויה" אכן שגויה,
// שרשראות שוויון בפירוק האלגברה, שכל נוסחה עוברת KaTeX, ושבודק הצעדים מסווג נכון קלטים לדוגמה.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { ComputeEngine } from '../vendor/compute-engine/compute-engine.js';
import { setEngine, equal, strip, checkStep } from '../js/checker.js';
import { conjugate, BOARDS, LIMIT_BANK } from '../js/data/seq-limits.js';
import { sandwichPoints, eulerPoint } from '../js/data/seq-limit-labs.js';
import { FRACTIONS } from '../js/data/fractions.js';
import { FOUNDATIONS, GRID } from '../js/data/found-boards.js';
import { INDUCTION_BOARDS } from '../js/data/induction-boards.js';
import { SEQUENCE_BOARDS } from '../js/data/sequence-boards.js';
import { SEQUENCE_MODELS, sequenceWindow, geometricWindow } from '../js/data/sequence-model.js';
import { FOUND_ITEMS, inI, interOf, unionOf, fmtI, fmtU, signSolve, fallCount } from '../js/data/found-trainer.js';
import { TOOL_ITEMS, EPS_SEQS } from '../js/data/seq-trainer.js';
import { DEF_BOARDS } from '../js/data/def-boards.js';
import { DEF_ITEMS } from '../js/data/def-trainer.js';
import { KINDS } from '../js/kinds.js';
import { boardFrames, inkPlan, nestFrac } from '../js/board-flow.js';
import { auditBoard, INK_BANKS } from './ink-audit.mjs';
import { chalkRows, applyChalk, CHALK_MACROS, CHALK_FIX_MISSES } from '../js/chalk-rows.js';
import { CHALK_EXTRA, CHALK_CHECKS } from '../js/data/chalk-extra.js';
import { NEEDS } from '../js/kinds-needs.js';
import { FN_DOMAIN } from '../js/data/fn-domain-boards.js';
import { FN_IMAGE } from '../js/data/fn-image-boards.js';
import { FN_INJECTIVE } from '../js/data/fn-injective.js';
import { FN_EXTENSIONS } from '../js/data/fn-mappings-boards.js';
import { DOMAIN_TOOLS, MAPPING_TOOLS } from '../js/data/fn-trainer.js';
import { DOMAINS, SNAKES, RELATIONS, matchesDomain, snakeState, quadraticImage, numberLine } from '../js/data/fn-labs.js';
import { PERSONAL, LOWER_BOUNDS, BOUND_SIGNS } from '../js/data/fn-personal.js';
import { EPS, BIG } from '../js/data/def-helpers.js';
import { STRIP_SEQS, stripState, stripPoints, COBWEB_SEQS, orbit, fixedPoints } from '../js/data/def-lab.js';

const ce = new ComputeEngine();
setEngine(Promise.resolve(ce));
const katex = createRequire(import.meta.url)('../vendor/katex/katex.min.js');
const KOPT = { throwOnError: true, strict: 'ignore', trust: true, macros: { '\\k': '\\htmlData{k=#1}{#2}', '\\op': '\\htmlClass{op-#1}{#2}' } };

let fail = 0, ok = 0;
const bad = (m) => { fail++; console.log('FAIL', m); };
const good = () => { ok++; };
{
  const mark = { t: 'circle', k: 'factor' };
  const example = {start:'2x+2',steps:[{kind:'factor',tex:'2(x+1)',marks:[mark],trap:{tex:'x+1'},
    expand:[{tex:'2x+2\\cdot1',onBoard:true},{tex:'x+1'}]}]};
  const order = level => boardFrames(example,level).map(row=>row.type).join();
  order('learn')==='start,trap,detail,main' && order('detail')==='start,trap,detail,detail,main' &&
    order('exam')==='start,main' && boardFrames(example,'learn').every(frame=>inkPlan(frame).length===0) &&
    inkPlan(boardFrames({...example,pen:true},'learn').at(-1))[0]===mark
    ? good() : bad('הלוח החי: סדר שורות ביניים ומלכודת או הסימון שלהן שגוי');
}
function kx(t, where) { try { katex.renderToString(t, KOPT); good(); } catch (e) { bad(`${where}: KaTeX ${e.message}`); } }
const texIn = str => [...String(str).matchAll(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g)].map(m => m[1] || m[2]);
const spokenN = /(?<![\p{L}\p{M}])אן(?![\p{L}\p{M}])/u;
function checkDisplayedText(value, where) {
  if (typeof value === 'string') {
    const text = value.normalize('NFD').replace(/\p{M}/gu, '');
    spokenN.test(text) ? bad(where + ': כתיב קריינות של המשתנה בטקסט לתצוגה') : good();
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (key !== 'say') checkDisplayedText(child, where + '.' + key);
    }
  }
}

// שרשרת a=b=c עם כמה משתנים: הצבה אקראית חיובית
const VARS = { n: [3, 7, 12.5], x: [2.3, 5.1, 9.7], a: [1.7, 4.2, 6.6], b: [0.9, 2.2, 3.1], c: [1.3, 2.9, 5.4], k: [2, 3, 5], m: [3, 7, 11], u: [1.4, 3.3, 6.2], L: [1.6, 2.7, 4.1],
  A:[2,5,8], B:[3,7,9], C:[1,4,6], D:[4,6,10], x_1:[-2,0,2], x_2:[1,3,5], u_1:[1,3,5], u_2:[0,1,2], y:[0.3,2,5] };
function chainOk(t) {
  if (/\\iff|\\(?:Rightarrow|Longrightarrow)|\\lor|\\land|\\to|\\sim|\\quad|\\text|\\gcd|\\operatorname|\\neq|\\ge|\\le|\\approx|,/.test(t)) return null;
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
  for (const t of [ex.task, ex.identify, ex.tool, ex.domain, ex.takeaway, ex.alternative, ex.formal]) texIn(t).forEach(x => kx(x, `${w} text`));
  checkDisplayedText(ex, ex.id);
  const audit = auditBoard(ex);
  if (audit.errors.length) audit.errors.forEach(issue => bad(`${ex.id}: ${issue}`)); else good();
  let prev = ex.start;
  for (const [i, st] of ex.steps.entries()) {
    const where = `${w} step ${i + 1}`;
    KINDS[st.kind] ? good() : bad(`${where}: לסוג הצעד "${st.kind}" אין תווית ב־js/kinds.js`);
    if (NEEDS.has(st.kind)) st.expand?.length ? good() : bad(`${where}: צעד אלגברי (${st.kind}) בלי שורות פירוק`);
    kx('=' + st.tex, where);
    if (st.trap) {
      kx(st.trap.tex, where + ' trap');
      st.trap.why ? good() : bad(where + ': חסר הסבר לשורת המלכודת');
      texIn(st.trap.why).forEach(x => kx(x, where + ' trap explanation'));
      if (st.trap.check) st.trap.check(st.trap.at) ? good() : bad(where + ': אין דוגמה שמראה שהשורה השגויה משנה את הערך');
    }
    for (const t of [st.what, st.why, st.rule, st.goal]) texIn(t).forEach(x => kx(x, where + ' text'));
    if (st.holds) {   // שורת טענה: 300 אינדקסים החל מתחום התרגיל, או רשת של x
      const pts = ex.v?.type === 'n' ? Array.from({ length: 300 }, (_, i) => i + (ex.v.min ?? 1)) : GRID;
      const x0 = pts.find(x => !st.holds(x));
      x0 === undefined ? good() : bad(`${where}: הטענה לא מתקיימת ב־${ex.v && ex.v.name || 'x'}=${x0}`);
    }
    if (st.irrev) GRID.some(st.witness) ? good() : bad(`${where}: סומן כגרירה בלבד, אבל אין פתרון זר שמוכיח זאת`);
    if (st.truth) for (const m of st.mistakes || []) if (m.truth) GRID.some(x => m.truth(x) !== st.truth(x)) ? good() : bad(`${where}: "טעות" שקולה לשורה הנכונה`);
    if (st.choice) {
      const c = st.choice;
      texIn(c.q).forEach(x => kx(x, where + ' choice q'));
      c.opts.some(o => o.ok) && c.opts.some(o => !o.ok) ? good() : bad(`${where}: בשאלת בחירה צריכה להיות תשובה נכונה ושגויה`);
      for (const o of c.opts) {
        texIn(o.t).forEach(x => kx(x, where + ' choice opt'));
        if (!o.ok) { o.fb ? texIn(o.fb).forEach(x => kx(x, where + ' choice fb')) : bad(`${where}: תשובה שגויה בלי הסבר`); }
        if (o.truth && st.truth) (GRID.every(x => o.truth(x) === st.truth(x)) === !!o.ok) ? good() : bad(`${where}: אפשרות "${o.t}" מסומנת ${o.ok ? 'נכונה' : 'שגויה'} בניגוד לבדיקה`);
      }
    }
    if (st.ask && st.ask.hint) texIn(st.ask.hint).forEach(x => kx(x, where + ' ask hint'));
    if (st.ask) {
      kx(st.ask.ans, where + ' ask');
      texIn(st.ask.q).forEach(x => kx(x, where + ' ask text'));
      for (const m of st.mistakes || []) (await equal(m.tex, st.ask.ans, ex.v)).same ? bad(`${where}: "טעות" שווה לתשובה`) : good();
      const r = await checkStep(st.ask.ans, prev, st, ex.v);
      r.status === 'exact' ? good() : bad(`${where}: התשובה לשאלה לא מתקבלת (${r.status})`);
      if (st.ask.alternate) {
        kx(st.ask.alternate, where + ' alternate');
        const alt = await checkStep(st.ask.alternate, prev, st, ex.v);
        alt.status === 'exact' ? good() : bad(`${where}: תשובה שקולה נדחתה (${alt.status})`);
        for (const m of st.mistakes || []) {
          const wrong = await checkStep(m.tex, prev, st, ex.v);
          wrong.status === 'mistake' ? good() : bad(`${where}: הטעות הצפויה לא זוהתה (${wrong.status})`);
        }
      }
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
    } else if ((st.rel != null && st.rel !== '=') || st.ask) {
      if (!st.holds && !st.ask) bad(`${where}: שורת טענה בלי holds או ask`);
      if (st.expr) prev = st.expr;
    } else {
      const r = await equal(st.tex, prev, ex.v);
      r.same ? good() : bad(`${where}: לא שווה לשורה הקודמת (בהצבה ${r.at}: ${r.b} מול ${r.a})`);
      for (const m of st.mistakes || []) {
        kx(m.tex, where + ' mistake');
        (await equal(m.tex, prev, ex.v)).same ? bad(`${where}: "טעות" ${m.tex} דווקא נכונה`) : good();
      }
      prev = st.expr ?? st.tex;
    }
    for (const x of st.expand || []) {
      kx(x.tex, where + ' expand');
      const c = chainOk(x.tex);
      if (c === true) good(); else if (c) bad(`${where} expand: ${c}`);
      for (const t of [x.rule, x.warn, x.what, x.why, x.cond, x.gain]) texIn(t).forEach(y => kx(y, where + ' expand text'));
    }
  }
}

for (const b of BOARDS) await checkExample(b);
{
  const reference = BOARDS.find(ex => ex.id === 'lead-n4');
  const frames = boardFrames(reference, 'learn');
  const ink = frames.flatMap(frame => inkPlan(frame).map(mark => `${frame.step}:${mark.t}:${mark.k}`));
  const normalized = String.raw`\frac{\frac{3n^2+1}{n^4}}{\frac{n^4+2n}{n^4}}`;
  ink.join(',') === '0:circle:dominant,4:strike:leading-ratio,5:under:factor-top,5:under:factor-bottom,7:circle:vanish-a,7:circle:vanish-b,8:circle:vanish-c,9:frame:final-answer' &&
    reference.steps[0].tex === normalized && frames.every(frame => inkPlan(frame).length <= 2)
    ? good() : bad('לוח הייחוס: חסרה שורת החלוקה המלאה או שסימוני העט חורגים מן הסימונים הידניים שנבחרו');
}
{
  const ids = Object.values(INK_BANKS).flat().filter(board => board.inkStandard >= 1).map(board => board.id);
  const expected = ['u01-e9','u02-e5','lead-4n3','lead-n4','conj-10n','ratio-n2-fact','euler-10','cube-root-diff',
    'u04-e6','u05-d14','u05-i6','u06-i3','u06-i8'];
  expected.every(id => ids.includes(id)) ? good() : bad('חסרים לוחות ייחוס בבנקים');
}
const limitIds = ['lead-4n3','lead-n4','conj-10n','dominant-alt','bounded-trig','ratio-n2-fact','euler-10','sand-sum','binomial-root','ratio-growth',
  'conj-two-roots','exp-hierarchy','root-of-sum','nested-root','cube-root-diff','euler-hard','factorial-ratio','telescoping'];
LIMIT_BANK.map(b => b.id).join() === limitIds.join() && LIMIT_BANK.map(b => b.level).join() === '1,1,2,2,2,3,3,4,4,5,4,4,4,5,5,5,5,5'
  ? good() : bad('יחידה 03: בנק התרגילים אינו תואם למפרט');
for (const b of LIMIT_BANK) {
  b.steps.every(st => st.expand?.length) ? good() : bad(b.id + ': חסר פירוק אלגברה');
  if (!b.sample) continue;
  kx(b.answer, b.id + ': תשובה');
  const [n, sample, tol] = b.sample, value = sample(n);
  const expected = b.answer === '+\\infty' ? Infinity : ce.parse(b.answer).N().re;
  (expected === Infinity ? Number.isFinite(value) && value > tol : Math.abs(value-expected) < tol)
    ? good() : bad(b.id + ': ההצבה הגדולה אינה תואמת לגבול. התקבל ' + value);
}
// שתי הצבות החוק הכללי של אוילר: אותה חזקה, בסיס חיובי ומכפלה עם הגבול הנכון.
for (const n of [4, 10, 1000, 1000000]) {
  const [u, v] = [5 / (n - 3), 2 * n];
  const [w, z] = [-1 / (n + 1), n];
  const matches = (a, b) => Math.abs(a - b) < 1e-12 * Math.max(1, Math.abs(b));
  [1 + u, 1 + w].every(b => b > 0) &&
    matches(1 + u, (n + 2) / (n - 3)) && matches(u * v, 10 / (1 - 3 / n)) &&
    matches(1 + w, n / (n + 1)) && matches(w * z, -1 + 1 / (n + 1))
    ? good() : bad('דרך חלופית לאוילר: בסיס או מכפלה שגויים באינדקס ' + n);
}
for (const center of [-3,0,3]) for (const amplitude of [0.5,2,4]) for (const shrinking of [true,false]) {
  const points = sandwichPoints(60,center,amplitude,shrinking);
  points.every(p => p.low<=p.value && p.value<=p.high && Math.abs((p.high-p.low)-2*amplitude/(shrinking?p.n:1))<1e-12)
    ? good() : bad('מעבדת סנדוויץ׳: נקודה מחוץ למעטפת או רוחב שגוי');
}
for (const c of [-5,0,5]) for (const d of [-2,0,2]) {
  const p = eulerPoint(10,c,d), far = eulerPoint(100000,c,d);
  (p.base>0 && Math.abs(p.u*p.v-c*d)<1e-12 && Math.abs(p.value-p.base**p.v)<1e-9 &&
    Math.abs(far.value/far.target-1)<0.0003)
    ? good() : bad('מעבדת אוילר: מכפלה או גבול לא תואמים');
}
for (const f of FRACTIONS) await checkExample(f);
FRACTIONS.length === 10 ? good() : bad('צריך 10 תרגילי שברים');
{ const { ALGEBRA_SKILLS } = await import('../js/data/algebra-skills.js');
  ALGEBRA_SKILLS.length === 7 ? good() : bad('צריך 7 לוחות מיומנויות אלגבריות');
  for (const b of ALGEBRA_SKILLS) await checkExample(b); }
for (const f of FOUNDATIONS) await checkExample(f);
FOUNDATIONS.map(b => b.level).join() === '1,1,2,2,3,3,3,4,5,5,4,4,5,5,5,5'
  ? good() : bad('בנק יחידה 01: צפויים 10 לוחות יסוד ו־6 לוחות אינדוקציה נוספים');
for (const [i, b] of INDUCTION_BOARDS.entries()) {
  b.id === 'u01-e' + (i + 11) && b.steps.some(st => st.ask?.alternate) &&
    b.steps.every(st => st.expand.length && st.holds && (st.ask?.alternate || st.choice) && st.why && st.rule)
    ? good() : bad(b.id + ': חסרים פירוק אלגברה, אימות, הסבר או שאלה ב״נסה לבד״');
}
for (const b of SEQUENCE_BOARDS) {
  await checkExample(b);
  b.steps.every(st => st.expand?.length && st.choice && st.holds) ? good() : bad(b.id + ': חסרה בדיקה, שאלה או פירוק');
}
for (const mode of ['learn','detail']) {
  const frames = boardFrames(SEQUENCE_BOARDS[4],mode);
  const indices = ['a_1=', 'a_2=', 'a_3=', 'a_1<a_2'].map(tex => frames.findIndex(frame => frame.type==='main' && frame.tex.startsWith(tex)));
  indices.every((index,i)=>index>=0&&(i===0||indices[i-1]<index)) &&
    frames.flatMap(frame=>inkPlan(frame).map(mark=>mark.k)).join() === 'odd-first,even-first,odd-next,trap5,minimum,maximum,final-answer' &&
    (mode!=='detail'||frames.some(frame=>frame.type==='detail'&&frame.step===3&&frame.tex.includes('(-1)^3')&&frame.data.what))
    ? good() : bad('יחידה 02 לוח 5: סדר איברים, פירוק האיבר השלישי או סימון לא מוזמן');
}
SEQUENCE_BOARDS.map(b => b.level).join() === '1,1,2,2,3,3,3,4,4,4,4,4,5,5,5,5' ? good() : bad('בנק יחידה 02: רמות לפי המפרט, e10 הורד לרמה 4 (ביקורת 2026-12-10)');
for (let start = 0; start <= 8; start++) for (let end = start; end <= 10; end++) {
  const model = geometricWindow(start, end);
  model.count === end - start + 1 && model.sum === 3 ** (end + 1) - 3 ** start
    ? good() : bad('מעבדת ספירת מחוברים: ' + start + ' עד ' + end);
}
for (const model of SEQUENCE_MODELS) kx(model.formula, model.label);
const trend = sequenceWindow(SEQUENCE_MODELS[2], 6, -4, 3);
trend.map(p => p.inside).join() === 'true,true,true,true,false,false'
  ? good() : bad('מעבדת חסמים: סיווג נקודות שגוי');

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
    // מחרוזת רגילה ('...') עם \( בודד: JavaScript בולע את הלוכסן ונשאר "(" בלי נוסחה. צריך r`...` או \\(
    const swallowed = t.split('\n').flatMap(l => [...l.replace(/`[^`]*`/g, '``').matchAll(/(?<![`\w])'((?:[^'\\\n]|\\.)*)'/g)].filter(m => /(?<!\\)\\[(\[]/.test(m[1])));
    swallowed.length ? bad(`${name}: \\( בתוך מחרוזת רגילה ×${swallowed.length}: ${swallowed[0][1].slice(0, 40)}`) : good();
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
// יחידה 01: מאמן "איזה כלי?" ולוגיקת המעבדות
for (const it of FOUND_ITEMS) {
  kx(it.tex, it.id);
  texIn(it.lead).forEach(x => kx(x, it.id + ' lead'));
  GRID.every(x => it.chk(x)) ? good() : bad(`${it.id}: הבדיקה המספרית של התשובה נכשלה`);
  it.qs.length === 3 && it.qs.every(q => q.opts.some(o => o.ok) && q.opts.filter(o => !o.ok).every(o => o.fb)) ? good() : bad(`${it.id}: צריכות להיות 3 שאלות, תשובה נכונה, והסבר לכל שגויה`);
  for (const q of it.qs) { texIn(q.q).forEach(x => kx(x, it.id + ' q')); for (const o of q.opts) { texIn(o.t).forEach(x => kx(x, it.id + ' opt')); texIn(o.fb || '').forEach(x => kx(x, it.id + ' fb')); } }
  texIn(it.explain).forEach(x => kx(x, it.id + ' explain'));
}
FOUND_ITEMS.length === 8 ? good() : bad('צריכים 8 תרגילי "איזה כלי?" ליחידה 01');
// יחידה 04: מאמן "איזה כלי?"
for (const it of DEF_ITEMS) {
  kx(it.tex, it.id);
  texIn(it.lead).forEach(x => kx(x, it.id + ' lead'));
  it.chk() ? good() : bad(`${it.id}: הבדיקה המספרית של התשובה נכשלה`);
  it.qs.length === 3 && it.qs.every(q => q.opts.some(o => o.ok) && q.opts.filter(o => !o.ok).every(o => o.fb)) ? good() : bad(`${it.id}: צריכות להיות 3 שאלות, תשובה נכונה, והסבר לכל שגויה`);
  for (const q of it.qs) { texIn(q.q).forEach(x => kx(x, it.id + ' q')); for (const o of q.opts) { texIn(o.t).forEach(x => kx(x, it.id + ' opt')); texIn(o.fb || '').forEach(x => kx(x, it.id + ' fb')); } }
  texIn(it.explain).forEach(x => kx(x, it.id + ' explain'));
}
DEF_ITEMS.length === 7 ? good() : bad('יחידה 04: צריכים 7 תרגילי "איזה כלי?"');
{
  // חיתוך ואיחוד: השוואה לבדיקת שייכות נקודה־נקודה, על כל זוגות הקטעים עם קצוות מ־{0..4} וקצוות פתוחים וסגורים
  const ends = [0, 1, 2, 3, 4], mk = [];
  for (const lo of ends) for (const hi of ends) if (lo < hi) for (const lo_o of [0, 1]) for (const hi_o of [0, 1]) mk.push({ lo, hi, loOpen: !!lo_o, hiOpen: !!hi_o });
  const pts = []; for (let x = -1; x <= 5; x += 0.5) pts.push(x);
  let okSets = true;
  for (const A of mk) for (const B of mk) {
    const I = interOf(A, B), U = unionOf(A, B);
    for (const x of pts) {
      if ((inI(A, x) && inI(B, x)) !== (I ? inI(I, x) : false)) okSets = false;
      if ((inI(A, x) || inI(B, x)) !== U.some(J => inI(J, x))) okSets = false;
    }
    for (let i = 1; i < U.length; i++) if (!(U[i - 1].hi < U[i].lo || (U[i - 1].hi === U[i].lo && U[i - 1].hiOpen && U[i].loOpen))) okSets = false;   // האיחוד זר וממוין
  }
  okSets ? good() : bad('interOf/unionOf לא מתאימים לבדיקת שייכות נקודתית');
  fmtU(unionOf({ lo: -2, hi: 4, loOpen: true, hiOpen: false }, { lo: 1, hi: 5, loOpen: false, hiOpen: true })) === '(-2,5)' ? good() : bad('האיחוד של (−2,4] ושל [1,5) צריך להיות (−2,5)');
  fmtI(interOf({ lo: -2, hi: 4, loOpen: true, hiOpen: false }, { lo: 1, hi: 5, loOpen: false, hiOpen: true })) === '[1,4]' ? good() : bad('החיתוך של (−2,4] ושל [1,5) צריך להיות [1,4]');
  // טבלת סימנים: הפתרון שמחושב מול בדיקה ישירה של (x−a)/(x−b) בכל נקודה
  let okSign = true;
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (const op of ['>=', '>', '<=', '<']) {
    const { sol } = signSolve(a, b, op);
    for (let x = -7; x <= 7; x += 0.5) {
      const v = (x - a) / (x - b), truth = x !== b && (op === '>=' ? v >= 0 : op === '>' ? v > 0 : op === '<=' ? v <= 0 : v < 0);
      if (truth !== sol.some(J => inI(J, x))) okSign = false;
    }
  }
  okSign ? good() : bad('signSolve לא מתאים לבדיקה ישירה');
  fmtU(signSolve(2, -1, '>=').sol) === '(-∞,-1) ∪ [2,∞)' ? good() : bad('הפתרון של (x−2)/(x+1) ≥ 0 צריך להיות (−∞,−1) ∪ [2,∞)');
  fallCount(12, true, null) === 12 && fallCount(12, false, null) === 0 && fallCount(12, true, 5) === 5 ? good() : bad('fallCount');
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

// יחידה 04: לוחות ההוכחה. לכל צעד פירוק, שאלה, הסבר וכלל; ה־N שבהוכחה באמת מספיק (ε או רף M); הנוסחה בנוסח להגשה עוברת KaTeX
const U04_LEVELS = '1,2,2,3,3,3,4,4,5,5,4,4,5,5,5,5';
DEF_BOARDS.every((b, i) => i === 0 || +b.id.slice(5) > +DEF_BOARDS[i - 1].id.slice(5)) &&
  DEF_BOARDS.every(b => b.id.startsWith('u04-e') && b.level === +U04_LEVELS.split(',')[+b.id.slice(5) - 1])
  ? good() : bad('יחידה 04: סדר או רמות הלוחות אינם לפי המפרט');
for (const b of DEF_BOARDS) {
  await checkExample(b);
  b.steps.every(st => st.expand?.length && st.choice && st.holds && st.why && st.rule && st.goal) ? good() : bad(b.id + ': חסרים פירוק, שאלה, אימות, הסבר, כלל או מה הרווחנו');
  b.formal ? texIn(b.formal).forEach(x => kx(x, b.id + ' formal')) : (b.id === 'u04-e5' || bad(b.id + ': חסרה הוכחה בנוסח להגשה'));
  const p = b.proof;
  if (!p) continue;
  for (const e of p.inf ? BIG : EPS) {
    const N = p.N(e);
    if (!(Number.isInteger(N) && N >= 1)) { bad(b.id + ': N=' + N + ' אינו טבעי'); continue; }
    let okN = true;
    for (let n = N + 1; n <= N + 5000; n++) {
      const v = p.a(n);
      if (p.inf ? (p.inf > 0 ? !(v > e) : !(v < -e)) : !(Math.abs(v - p.L) < e)) { okN = false; break; }
    }
    okN ? good() : bad(`${b.id}: N=${N} לא מספיק עבור ${p.inf ? 'M' : 'ε'}=${e}`);
  }
}

// יחידה 04: מעבדת רצועת ε (הנוסחה ל־N מספיקה; מועמד שגוי נכשל) וקורי עכביש (נקודות שבת צפויות)
for (const sq of STRIP_SEQS) {
  kx(sq.tex, sq.id);
  for (const eps of [0.9, 0.5, 0.2, 0.1, 0.05]) {
    if (sq.converges) { const N = Math.floor(sq.formulaN(eps)) + 1; stripState(sq, eps, N).ok ? good() : bad(`${sq.id}: N=${N} לא מספיק ל־ε=${eps}`); }
    else !stripState(sq, eps, 300).ok ? good() : bad(`${sq.id}: מועמד שגוי התקבל כגבול`);
  }
  stripPoints(sq, 0.5, 10, 80).length === 80 ? good() : bad(sq.id + ': מספר נקודות');
}
for (const sq of COBWEB_SEQS) {
  kx(sq.tex, sq.id);
  const fp = fixedPoints(sq.f, sq.lo, sq.hi);
  fp.length === sq.fixed.length && fp.every((x, i) => Math.abs(x - sq.fixed[i]) < 1e-4) ? good() : bad(`${sq.id}: נקודות שבת ${fp} ≠ ${sq.fixed}`);
  orbit(sq.f, sq.start, 8).every(Number.isFinite) && sq.start >= sq.lo && sq.start <= sq.hi ? good() : bad(sq.id + ': מסלול לא סופי');
}

// יחידות 05–06: לוחות פונקציות. אותן דרישות כמו ביחידה 04, ו־id ייחודי ורמה 1–5
const seenFn = new Set();
async function checkFnList(list, count, label) {
  list.length === count ? good() : bad(`${label}: צריכים ${count} לוחות, יש ${list.length}`);
  for (const b of list) {
    seenFn.has(b.id) ? bad('id כפול ' + b.id) : (seenFn.add(b.id), good());
    b.level >= 1 && b.level <= 5 ? good() : bad(b.id + ': רמה לא תקינה');
    await checkExample(b);
    b.steps.length >= 2 && b.steps.every(st => st.expand?.length && st.choice && st.holds && st.why && st.rule && st.goal) ? good() : bad(b.id + ': חסרים פירוק, שאלה, אימות, הסבר, כלל או מה הרווחנו');
    b.formal && texIn(b.formal).forEach(x => kx(x, b.id + ' formal'));
  }
}
await checkFnList(FN_DOMAIN, 17, 'יחידה 05 תחום');
await checkFnList(FN_IMAGE, 20, 'יחידה 05 תמונה');
await checkFnList(FN_INJECTIVE, 23, 'יחידה 06 חד־חד־ערכיות');
await checkFnList(FN_EXTENSIONS, 10, 'יחידה 06 זוגיות, הרכבה והופכית');
const { FN_COMPOSITION } = await import('../js/data/composition-boards.js');
await checkFnList(FN_COMPOSITION, 4, 'יחידה 06 הרכבת פונקציות');
const { FN_INVERSE } = await import('../js/data/inverse-boards.js');
await checkFnList(FN_INVERSE, 4, 'יחידה 06 פונקציה הפוכה');
{ const { PAIRS, runPair } = await import('../js/pages/composition.js').catch(() => ({}));
  if (PAIRS) { runPair(PAIRS[1], 2).y === 1/3 && runPair(PAIRS[1], 1).stop === 'outer' && runPair(PAIRS[4], 10).stop === 'outer' && Math.abs(runPair(PAIRS[4], 3).y - 1/(Math.SQRT2-3)) < 1e-12 && runPair(PAIRS[4], 0).stop === 'inner' ? good() : bad('מעבדת ההרכבה: מצב שגוי'); } }
const { BEHAVIOR_TOOLS, FUNCTION_BEHAVIOR } = await import('../js/data/function-behavior-boards.js');
await checkFnList(FUNCTION_BEHAVIOR, 13, 'יחידה 07 חסמים ומונוטוניות');
const { FUNCTION_LIMITS } = await import('../js/data/function-limit-boards.js');
await checkFnList(FUNCTION_LIMITS, 9, 'יחידה 08 גבולות של פונקציות');
for (const board of FUNCTION_LIMITS.filter(b=>b.level>=3))
  board.steps.some(step=>step.trap?.check?.() && step.trap?.marks?.length) ? good() : bad(board.id + ': חסרה מלכודת מסומנת ומאומתת');
const { CONTINUITY } = await import('../js/data/continuity-boards.js');
await checkFnList(CONTINUITY, 9, 'יחידה 09 רציפות');
for (const board of CONTINUITY.filter(b=>b.level>=3))
  board.steps.some(step=>step.trap?.check?.() && step.trap?.marks?.length) ? good() : bad(board.id + ': חסרה מלכודת מסומנת ומאומתת');
{ const { bisect } = await import('../js/pages/continuity.js').catch(() => ({}));
  if (bisect) { const rows = bisect(x => x**3 + x - 1, 0, 1, 30), last = rows.at(-1);
    last.hi - last.lo < 1e-8 && Math.abs(last.m - 0.6823278038) < 1e-7 ? good() : bad('מעבדת החצייה: שורש שגוי'); } }
const { DERIVATIVES } = await import('../js/data/derivative-boards.js');
await checkFnList(DERIVATIVES, 10, 'יחידה 10 נגזרות');
for (const board of DERIVATIVES.filter(b=>b.level>=3))
  board.steps.some(step=>step.trap?.check?.() && step.trap?.marks?.length) ? good() : bad(board.id + ': חסרה מלכודת מסומנת ומאומתת');
{ const { chainRates } = await import('../js/pages/derivatives.js').catch(() => ({}));
  if (chainRates) { const c = chainRates(0.3, 1e-5); Math.abs(c.dy - c.predicted) < 1e-8 && Math.abs(c.du - 3e-5) < 1e-12 ? good() : bad('מעבדת השרשרת: חיזוי שגוי'); } }
const { THEOREMS } = await import('../js/data/theorem-boards.js');
await checkFnList(THEOREMS, 10, 'יחידה 11 משפטים ולופיטל');
for (const board of THEOREMS.filter(b=>b.level>=3))
  board.steps.some(step=>step.trap?.check?.() && step.trap?.marks?.length) ? good() : bad(board.id + ': חסרה מלכודת מסומנת ומאומתת');
const { INVESTIGATION } = await import('../js/data/investigation-boards.js');
await checkFnList(INVESTIGATION, 10, 'יחידה 12 חקירת פונקציות');
for (const board of INVESTIGATION.filter(b=>b.level>=3))
  board.steps.some(step=>step.trap?.check?.() && step.trap?.marks?.length) ? good() : bad(board.id + ': חסרה מלכודת מסומנת ומאומתת');
{ const { STUDIES, STAGES } = await import('../js/pages/investigation.js').catch(() => ({}));
  if (STUDIES) for (const s of STUDIES) {
    const h = 1e-5, d = (fn, x) => (fn(x + h) - fn(x - h))/(2*h);
    s.text.length === STAGES.length ? good() : bad(s.tex + ': מספר שלבים שגוי');
    [-2.7, -1.3, 0.4, 1.7, 2.9].every(x => Math.abs(d(s.f, x) - s.df(x)) < 1e-4 && Math.abs(d(s.df, x) - s.d2(x)) < 1e-4) ? good() : bad(s.tex + ': נגזרות שגויות');
    s.zeros.every(z => Math.abs(s.f(z)) < 1e-9) && s.ext.every(([x]) => Math.abs(s.df(x)) < 1e-9) && s.infl.every(x => Math.abs(s.d2(x)) < 1e-9) ? good() : bad(s.tex + ': נקודות מיוחדות שגויות');
  } }
{ const { GROWTH } = await import('../js/pages/theorems.js').catch(() => ({}));
  if (GROWTH) { const at = x => GROWTH.map(g => g.f(x)); [20, 50, 100].every(x => at(x).every((v, i, a) => i === 0 || a[i-1] < v)) ? good() : bad('מעבדת קצבי הגידול: הסדר שגוי'); } }
{ const { deltaWorks } = await import('../js/pages/function-limits.js').catch(() => ({}));
  if (deltaWorks) { const lin = { f: x => 3*x + 1, a: 2, L: 7 };
    deltaWorks(lin, 1, 1/3 - 1e-9).ok && !deltaWorks(lin, 1, 0.5).ok ? good() : bad('מעבדת ε–δ: בדיקת δ שגויה'); } }
for (const board of FUNCTION_BEHAVIOR.filter(b=>b.level>=3))
  board.steps.some(step=>step.trap?.check && step.trap?.marks?.length) ? good() : bad(board.id + ': חסרה מלכודת מסומנת ומאומתת');
{
  const points = [0,1,2], maps = points.flatMap(a=>points.flatMap(b=>points.map(c=>[a,b,c])));
  const bijective = f => new Set(f).size === points.length;
  let failsInjectiveConverse = false, failsOntoConverse = false;
  for (const f of maps) for (const g of maps) {
    const composition = f.map(y=>g[y]);
    !bijective(composition) || (bijective(f) && bijective(g)) ? good() : bad('הרכבה: כשל בגרירה על מרחב סופי');
    failsInjectiveConverse ||= bijective(f) && !bijective(composition);
    failsOntoConverse ||= bijective(g) && !bijective(composition);
  }
  failsInjectiveConverse && failsOntoConverse ? good() : bad('הרכבה: חסרות דוגמאות נגדיות');
}
for (const it of [...DOMAIN_TOOLS, ...MAPPING_TOOLS, ...BEHAVIOR_TOOLS]) {
  kx(it.tex, it.lead);
  texIn(it.explain).forEach(t => kx(t, it.lead));
  for (const q of it.qs) {
    q.opts.some(o => o.ok) && q.opts.some(o => !o.ok) && q.opts.every(o => o.fb)
      ? good() : bad(it.lead + ': חסרה בחירה או הנמקה');
    for (const o of q.opts) for (const value of [o.t, o.fb]) texIn(value).forEach(t => kx(t, it.lead));
  }
}
for (const ex of DOMAINS) {
  kx(ex.tex, 'מעבדת תחום');
  kx(ex.answer, 'מעבדת תחום תשובה');
  const pts = [...GRID,...ex.roots,...numberLine(ex.roots).map(x=>x.probe)];
  pts.every(x=>Number.isFinite(ex.value(x))===ex.conditions.every(c=>c.test(x))) ? good() : bad('מעבדת תחום: התנאים אינם תואמים לנוסחה');
}
for (const [i, answer] of ['[2,∞)','(-∞,4)','[3,5) ∪ (-∞,-3]'].entries())
  matchesDomain(answer,DOMAINS[i]) ? good() : bad('מעבדת תחום: תשובה נכונה נדחתה');
for (const invalid of ['[3,5)','(-∞,-3) ∪ [3,5)','(-∞,-3] ∪ [3,5]','[-∞,-3] ∪ [3,5)'])
  !matchesDomain(invalid,DOMAINS[2]) ? good() : bad('מעבדת תחום: התקבל קצה או ענף שגוי');
for (const [i, ex] of SNAKES.entries()) {
  kx(ex.tex, 'שיטת הנחש');
  kx(ex.answer, 'שיטת הנחש תשובה');
  const {intervals,points}=snakeState(ex);
  const wanted=[[2],[2],[2],[1,3],[2],[2,3],[2]][i];
  intervals.every((p,j)=>p.included===wanted.includes(j+1)) && points.every(p=>Boolean(p.den) === (ex.denominator(p.at)===0))
    ? good() : bad('שיטת הנחש: סימנים או נקודת איפוס שגויים');
}
for(const [a,b,openA,openB,lo,hi,openLo,openHi] of [[-2,3,false,true,-4,5,false,true],[-3,-1,true,false,-3,5,false,true],[-2,2,true,false,-4,0,false,false],[0,3,true,false,-4,5,true,false]]) {
  const p=quadraticImage(a,b,openA,openB);
  [p.lo,p.hi,p.openLo,p.openHi].every((v,i)=>v===[lo,hi,openLo,openHi][i]) && p.attained((lo+hi)/2)
    ? good() : bad('מעבדת תמונה: נקודות קצה או ערך ביניים שגויים');
}
RELATIONS[1].atX(0).length===2 && RELATIONS[1].atX(2).length===1 && RELATIONS[1].atX(3).length===0
  ? good() : bad('מעבדת קו אנכי: מספר נקודות החיתוך שגוי');
for(const ex of PERSONAL) for (const [formula] of ex.steps) kx(formula,'מעבדת אלגברה אישית');
for(const exercise of LOWER_BOUNDS) {
  kx(exercise.tex,'חסם תחתון מיטבי');kx(exercise.proof,'חסם תחתון מיטבי');
  const witnesses=exercise.eval(exercise.a,exercise.b)===exercise.min;
  const ref=ce.parse(exercise.proof);
  const consistent=GRID.every(a=>[-5,-1,0,1,4].every(b=>{
    const value=exercise.eval(a,b),fromProof=ref.subs({a,b}).N().re;
    return value>=exercise.min && Math.abs(value-fromProof)<1e-9;
  }));
  witnesses&&consistent ? good() : bad('מעבדת אלגברה: חסם שגוי או חסרה נקודת שוויון');
}
BOUND_SIGNS[2].ok(-1)&&BOUND_SIGNS[2].ok(0)&&BOUND_SIGNS[2].ok(1)&&!BOUND_SIGNS[3].ok(0)
  ? good() : bad('מעבדת סימנים: משמעות החסמים אינה תואמת לאי־השוויונות');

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

// פתרון חי (לוח גיר): כל שורה בכל יחידה עוברת KaTeX עם מאקרו הגיר, יש לפחות שורה אחת אחרי ההתחלה,
// ותרגילי הגיר הישירים נבדקים מספרית ליד הנקודה
{
  const KC = { throwOnError: true, strict: 'ignore', trust: true, macros: CHALK_MACROS };
  for (const [unit, bank] of Object.entries(INK_BANKS)) for (const ex of bank) {
    const rows = chalkRows(ex);
    rows.length > 1 ? good() : bad(`פתרון חי ${unit}/${ex.id}: אין שורות`);
    for (const [, t] of rows) { try { katex.renderToString('\\displaystyle ' + t, { ...KC, macros: { ...CHALK_MACROS } }); good(); } catch (e) { bad(`פתרון חי ${unit}/${ex.id}: ${e.message.slice(0, 80)}`); } }
  }
  for (const list of Object.values(CHALK_EXTRA)) for (const ex of list) for (const [, t] of chalkRows(ex)) {
    try { katex.renderToString('\\displaystyle ' + t, { ...KC, macros: { ...CHALK_MACROS } }); good(); } catch (e) { bad(`פתרון חי ${ex.id}: ${e.message.slice(0, 80)}`); }
  }
  // מבנה הוכחה (ביקורת דן 2026-12-10): צעד אינדוקציה אחרי בסיס מוצג; הוכחה מההגדרה נפתחת בכמת ונסגרת בגרירה n>N ⇒
  const all = [...Object.values(INK_BANKS).flat(), ...Object.values(CHALK_EXTRA).flat()];
  for (const ex of all) {
    const rows = chalkRows(ex), at = rows.findIndex(r => /אינדוקציה/.test(r[0]) && r[0] !== 'בסיס האינדוקציה');
    at < 0 || rows.slice(0, at).some(r => r[0] === 'בסיס האינדוקציה') ? good() : bad(`פתרון חי ${ex.id}: אינדוקציה בלי בסיס`);
    if (/יהי \\\((\\varepsilon|M)>0\\\)/.test(ex.formal || '')) {
      rows[1]?.[0] === 'פתיחה: יהי' ? good() : bad(`פתרון חי ${ex.id}: חסר כמת בפתיחה`);
      /n>N\\ \\Rightarrow/.test(rows.at(-1)[1]) ? good() : bad(`פתרון חי ${ex.id}: חסרה גרירה n>N ⇒ בסיום`);
    }
  }
  CHALK_FIX_MISSES.length ? CHALK_FIX_MISSES.forEach(m => bad(`תיקון גיר: ${m}`)) : good();
  for (const [id, f, a, want] of CHALK_CHECKS)
    [1e-3, -1e-3, 1e-4].every(dx => Math.abs(f(a + dx) - want) < 1e-2) ? good() : bad(`פתרון חי ${id}: הגבול אינו ${want}`);
  applyChalk(String.raw`\frac{\k{a}{n^2}}{\k{b}{\op{x}{n^2}}}`, { a: 'xo', b: 'xo' }) === String.raw`\frac{\xo{n^2}}{\xo{{n^2}}}` ? good() : bad('applyChalk');
}

// שבר מקונן בלוח, וגם שבר במעריך: \dfrac
for (const [inp, want] of [[String.raw`\frac{\frac{4n^3}{n^3}+1}{8}`, String.raw`\frac{\dfrac{4n^3}{n^3}+1}{8}`],
  [String.raw`e^{\frac1n}\cdot\frac{a}{b}`, String.raw`e^{\dfrac1n}\cdot\frac{a}{b}`], [String.raw`\frac1{\k{x}{\frac{2}{3}}}`, String.raw`\frac1{\k{x}{\dfrac{2}{3}}}`],
  [String.raw`\frac{2^{\frac{1}{2}}}{3}`, String.raw`\frac{2^{\dfrac{1}{2}}}{3}`]])
  nestFrac(inp) === want ? good() : bad(`nestFrac(${inp}) = ${nestFrac(inp)}`);

console.log(`\n${ok} בדיקות עברו, ${fail} נכשלו`);
process.exit(fail ? 1 : 0);
