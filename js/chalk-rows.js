/* שורות הפתרון החי מתוך נתוני הלוח המלמד. מודול טהור, נבדק ב־tools/verify.mjs. */
import { boardFrames, nestFrac } from "./board-flow.js";
import { KINDS } from "./kinds.js";
import { CHALK_FIX } from "./data/chalk-fix.js";

export const CHALK_MACROS = {
  '\\k': '#2', '\\op': '#2',
  '\\xo': '\\htmlClass{xo}{#1}', '\\hl': '\\htmlClass{hl}{#1}',
  '\\tz': '\\underset{\\htmlClass{tz}{\\to 0}}{#1}', '\\tend': '\\underset{\\htmlClass{tz}{\\to #2}}{#1}',
  '\\ans': '\\htmlClass{ans}{\\boxed{#1}}', '\\Lim': '\\lim_{n\\to\\infty}',
};

// קורא קבוצה {…} שמתחילה ב־s[i]; מחזיר את התוכן ואת האינדקס שאחריה
function group(s, i) {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '\\') { j++; continue; }
    if (s[j] === '{') depth++;
    else if (s[j] === '}' && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  return [s.slice(i + 1), s.length];
}

// מחליף כל \k{key}{body} לפי האפקט של key בשורה, ומסיר \op{kind}{body}. ממשיך פנימה בתוך body.
export function applyChalk(tex, eff = {}) {
  let out = '';
  for (let i = 0; i < tex.length;) {
    const k = tex.startsWith('\\k{', i), op = tex.startsWith('\\op{', i);
    if (k || op) {
      const [key, a] = group(tex, i + (k ? 2 : 3));
      const [body, b] = tex[a] === '{' ? group(tex, a) : ['', a];
      const inner = applyChalk(body, eff), fx = k && eff[key];
      out += fx ? `\\${fx}{${inner}}` : `{${inner}}`;
      i = b;
    } else if (tex[i] === '\\') { out += tex.slice(i, i + 2); i += 2; }
    else out += tex[i++];
  }
  return out;
}

// גוף העוגן key בשורה (לבדיקת איבר שהפך ל־0)
function bodyOf(tex, key) {
  const at = tex.indexOf(`\\k{${key}}{`);
  return at < 0 ? null : group(tex, at + 4 + key.length)[0].trim();
}
const keysOf = tex => [...tex.matchAll(/\\k\{([^}]+)\}\{/g)].map(m => m[1]);
const RANK = { hl: 1, tz: 2, xo: 3, ans: 4 };

// תיקוני גיר שלא נוגעים בלוח המלמד (ראו js/data/chalk-fix.js). תיקון שלא מצא שורה יחידה נרשם כאן, ו־verify נכשל עליו.
export const CHALK_FIX_MISSES = [];

function applyFix(id, rows, ops) {
  rows = rows.slice();
  const row = r => [r[0], nestFrac(r[1])];
  for (const op of ops) {
    if (op.end) { rows.push(...op.end.map(row)); continue; }
    if (op.induction) { rows = inductionNotes(rows); continue; }
    const hit = rows.flatMap((r, i) => r[1].includes(op.at) ? [i] : []);
    if (hit.length !== 1) { CHALK_FIX_MISSES.push(`${id}: ${hit.length} שורות עם ״${op.at}״`); continue; }
    const i = hit[0], add = (op.after || []).map(row);
    const cur = op.drop ? [] : [[op.label ?? rows[i][0], op.tex != null ? nestFrac(op.tex) : rows[i][1]]];
    rows.splice(i, 1, ...(op.before || []).map(row), ...cur, ...add);
  }
  return rows;
}

// התווית מ־KINDS לפי kind לא תמיד מתאימה לשורה: מסקנה ממשפט אינה ״לפי ההגדרה״, נגזרת אינה ״זהות מוכרת״, δ אינה ״גורם״
function contextNote(note, tex) {
  if (note === 'מסקנה לפי ההגדרה' && !/\\varepsilon|\\delta|N|M/.test(tex)) return 'מסקנה';
  if (note === 'זהות מוכרת' && tex.includes("'")) return 'גזירה';
  if (note === 'בחירת הגורם' && tex.includes('\\delta')) return 'בחירת δ';
  return note;
}

// לוח אינדוקציה שכל שורותיו מתויגות ״אינדוקציה״: בסיס, הנחה, מה צריך להוכיח, צעד ומסקנה, לפי מקום השורה ותוכנה
function inductionNotes(rows) {
  const idx = rows.flatMap((r, i) => r[0] === 'אינדוקציה' ? [i] : []);
  return rows.map((r, i) => {
    const k = idx.indexOf(i);
    if (k < 0) return r;
    const hyp = /P\(k\):|^[A-Z]_k=|Q\(k\)=/.test(r[1]), goal = /\?/.test(r[1]);
    const note = k === 0 ? 'בסיס האינדוקציה' : k === idx.length - 1 ? 'מסקנה מהאינדוקציה'
      : hyp && goal ? 'הנחה ומה צריך להוכיח' : hyp ? 'הנחת האינדוקציה' : goal ? 'מה צריך להוכיח' : 'צעד האינדוקציה';
    return [note, r[1]];
  });
}

// הוכחה לפי ההגדרה (ε או M) נפתחת בכמת: שורה שנייה ״יהי ε>0״ או ״יהי M>0״, לפי הנוסח להגשה
function openQuantifier(ex, rows) {
  const m = /יהי \\\((\\varepsilon>0|M>0)\\\)/.exec(ex.formal || '');
  return m ? [rows[0], ['פתיחה: יהי', m[1]], ...rows.slice(1)] : rows;   // המילה העברית בהערה, לא בתוך הנוסחה
}

export function chalkRows(ex) {
  const fix = CHALK_FIX[ex.id];
  if (ex.rows) return fix ? applyFix(ex.id, ex.rows, fix) : ex.rows;   // תרגיל שנכתב ישירות לגיר
  const rows = openQuantifier(ex, baseRows(ex)).map(([n, t]) => [contextNote(n, t), t]);
  return fix ? applyFix(ex.id, rows, fix) : rows;
}

function baseRows(ex) {
  // שורות הלוח: שורות ראשיות, ושורות ביניים שהלוח המלמד מסמן עליהן (עוגן) או מציג תמיד. כללים כלליים ומלכודות נשארים בחוץ.
  const frames = boardFrames({ ...ex, pen: true }, 'detail')
    .filter(f => f.type !== 'trap' && (f.type !== 'detail' || f.data?.onBoard || f.tex.includes('\\k{')));
  const eff = frames.map(() => ({}));
  const put = (row, key, fx) => { if (row >= 0 && key && (RANK[fx] > (RANK[eff[row][key]] || 0))) eff[row][key] = fx; };
  const holder = (i, key) => { for (let j = i; j >= 0; j--) if (frames[j].tex.includes(`\\k{${key}}{`)) return j; return -1; };
  frames.forEach((f, i) => {
    for (const m of f.marks || []) put(holder(m.on === 'prev' ? i - 1 : i, m.k), m.k, m.t === 'strike' ? 'xo' : m.t === 'frame' ? 'ans' : 'hl');
    if (f.kind === 'limit') for (const key of keysOf(f.tex)) {
      const j = holder(i - 1, key), before = j >= 0 ? bodyOf(frames[j].tex, key) : null;
      if (bodyOf(f.tex, key) === '0' && before && before !== '0') put(j, key, 'tz');
    }
  });
  return frames.map((f, i) => [noteOf(f), nestFrac(applyChalk(f.tex, eff[i]))]);
}

// הערת גיר קצרה: שם הפעולה בשורה ראשית; בשורת עזר הכלל הקצר שלה מהלוח המלמד, ואם הוא ארוך או עם נוסחה, ״חישוב עזר״
function noteOf(f) {
  if (f.type === 'main') return KINDS[f.kind] || '';
  if (f.type !== 'detail') return '';
  const rule = String(f.data?.rule || '').trim().replace(/[.:]$/, '');
  return rule && rule.length <= 32 && !/[\\<]/.test(rule) ? rule : 'חישוב עזר';
}

