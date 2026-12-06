/* תקן הסימון, שלב ב: מסגרת סביב התשובה הסופית, חצי פילוג בחצים ומלכודת בלוחות מרמה 3.
   כל יחידה רושמת כאן עריכות לפי מזהה לוח. לוח שעבר את השלב מסומן inkStandard: 2. */
import { reference } from './reference-ink.js';

const registry = {};
export const registerStageB = edits => Object.assign(registry, edits);

export function withStageB(board) {
  const edit = registry[board.id];
  if (!edit) return board;
  const out = reference(board, tools => edit({ ...tools, ...helpers(tools) }));
  out.inkStandard = 2;
  return out;
}

// עוגן חדש. המופעים נספרים רק בטקסט המתמטי, לא בשמות של עוגנים קיימים (\k{שם}) או של צבעי פעולה (\op{שם})
export function place(line, fragment, key, occurrence = 0) {
  if (fragment.startsWith('@')) return fragment.slice(1);
  const tex = line.tex, names = [...tex.matchAll(/\\(?:k|op)\{[^{}]*\}/g)].map(m => [m.index, m.index + m[0].length]);
  let at = -1;
  for (let found = -1; found < occurrence;) {
    at = tex.indexOf(fragment, at + 1);
    if (at < 0) throw new Error(`לא נמצא העוגן ${key} (${fragment}) בביטוי ${tex}`);
    if (!names.some(([a, b]) => at < b && at + fragment.length > a)) found++;
  }
  line.tex = `${tex.slice(0, at)}\\k{${key}}{${fragment}}${tex.slice(at + fragment.length)}`;
  return key;
}

const learnGroups = marks => new Set(marks.filter(m => !m.levels || m.levels.includes('learn')).map((m, i) => m.group ?? m.track ?? `own-${i}`));

function helpers({ board, step }) {
  const last = () => step(board.steps.length);
  return {
    // מסגרת סביב התשובה: מקטע (או @עוגן קיים), או כל השורה האחרונה. replace מסיר סימונים קודמים מאותו עוגן
    answer(fragment, { occurrence, replace, ...options } = {}) {
      const line = last();
      let key = 'final-answer';
      if (fragment) key = place(line, fragment, key, occurrence);
      else line.tex = `\\k{${key}}{${line.tex}}`;
      line.marks = (line.marks ?? []).filter(mark => !(replace && mark.k === key));
      // תקציב הסימון: כשכבר יש שתי קבוצות, המסגרת מצטרפת לקבוצה הראשונה
      if (learnGroups(line.marks).size >= 2) {
        const first = line.marks.find(m => m.group ?? m.track), name = first ? first.group ?? first.track : 'final-answer';
        line.marks = line.marks.map(mark => ({ ...mark, group: name }));
        options.group ??= name;
      }
      line.marks.push({ t: 'frame', k: key, tone: 'result', ...options });
    },
    // חצי פילוג: חץ מהגורם החיצוני לכל מחובר. line: שורת פירוק במקום שורת הצעד.
    // prev: החצים על השורה הקודמת (העוגנים נכתבים בצעד הקודם). המחוברים מעוגנים לפני הגורם
    distribute(n, factor, terms, { line, prev, tone = 'operation', onBoard, group = `distribute-${n}` } = {}) {
      const host = line ?? step(n), source = prev ? step(n - 1) : host;
      if (onBoard && line) line.onBoard = true;
      const to = terms.map(([fragment, at = 0], i) => place(source, fragment, `dist${n}to${i}`, at));
      const [frag, at = 0] = Array.isArray(factor) ? factor : [factor];
      const from = place(source, frag, `dist${n}from`, at);
      (host.marks ??= []).push(...to.map(key => ({ t: 'arrow', k: from, to: key, tone, group,
        ...(prev ? { on: 'prev', toRow: 'prev' } : {}), levels: ['learn', 'detail'] })));
    },
    // שורה שגויה לפני הצעד: הקטע השגוי מסומן במחיקה אדומה, וההסבר כולל דוגמה מספרית. check מחזיר true כשהשורה אכן שגויה
    trap(n, { tex, bad, why, check, at, occurrence = 0 }) {
      const line = { tex, why, check, at };
      const key = place(line, bad, `trap${n}`, occurrence);
      line.marks = [{ t: 'strike', k: key, tone: 'error' }];
      step(n).trap = line;
    },
  };
}
