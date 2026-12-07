import { pathToFileURL } from 'node:url';
import { boardFrames, inkPlan, inkRows } from '../js/board-flow.js';
import { KINDS } from '../js/kinds.js';
import { NEEDS } from '../js/kinds-needs.js';
import { BOARD_LEVELS, INK_FOR, INK_TONES, INK_TYPES, REQUIRED_INK } from '../js/ink-style.js';
import { FOUNDATIONS } from '../js/data/found-boards.js';
import { SEQUENCE_BOARDS } from '../js/data/sequence-boards.js';
import { BOARDS } from '../js/data/seq-limits.js';
import { DEF_BOARDS } from '../js/data/def-boards.js';
import { FN_DOMAIN } from '../js/data/fn-domain-boards.js';
import { FN_IMAGE } from '../js/data/fn-image-boards.js';
import { FN_INJECTIVE } from '../js/data/fn-injective.js';
import { FN_EXTENSIONS } from '../js/data/fn-mappings-boards.js';
import { FN_COMPOSITION } from '../js/data/composition-boards.js';
import { FN_INVERSE } from '../js/data/inverse-boards.js';
import { ALGEBRA_SKILLS } from '../js/data/algebra-skills.js';
import { FRACTIONS } from '../js/data/fractions.js';
import { FUNCTION_BEHAVIOR } from '../js/data/function-behavior-boards.js';
import { FUNCTION_LIMITS } from '../js/data/function-limit-boards.js';
import { CONTINUITY } from '../js/data/continuity-boards.js';
import { DERIVATIVES } from '../js/data/derivative-boards.js';
import { THEOREMS } from '../js/data/theorem-boards.js';
import { INVESTIGATION } from '../js/data/investigation-boards.js';

export const INK_BANKS = {
  '01': FOUNDATIONS, '02': SEQUENCE_BOARDS, '03': BOARDS, '04': DEF_BOARDS,
  '05': [...FN_DOMAIN, ...FN_IMAGE], '06': [...FN_INJECTIVE, ...FN_EXTENSIONS, ...FN_COMPOSITION, ...FN_INVERSE], '07': FUNCTION_BEHAVIOR, '08': FUNCTION_LIMITS, '09': CONTINUITY, '10': DERIVATIVES, '11': THEOREMS, '12': INVESTIGATION, 'אלגברה': FRACTIONS, 'מיומנויות': ALGEBRA_SKILLS,
};

function keys(tex) {
  return [...tex.matchAll(/\\k\{([^{}]+)\}\{/g)].map(match => match[1]);
}

export function auditBoard(ex) {
  const errors = new Set(), warnings = new Set();
  const strict = ex.inkStandard >= 1, stageB = ex.inkStandard === 2;
  const kinds = new Set(ex.steps.map(step => step.kind));
  const add = (messages, step, message) => messages.add(`צעד ${step}: ${message}`);
  if (strict && ex.pen !== true) errors.add('לוח שנבדק לפי התקן דורש pen: true');
  if (!strict) warnings.add('הלוח טרם הוסב לתקן המלא');
  else if (!stageB) warnings.add('ממתין לשלב ב של תקן הסימון');
  for (const [index, step] of ex.steps.entries()) {
    if (!Object.hasOwn(KINDS, step.kind)) add(errors, index + 1, `פעולה לא מוכרת ${step.kind}`);
    if (NEEDS.has(step.kind) && !step.expand?.some(row => row.tex?.trim())) add(errors, index + 1, 'חסר פירוק אלגברי');
  }

  const raw = [{ marks: ex.startMarks }, ...ex.steps.flatMap(step => [step, ...(step.expand ?? []), ...(step.trap ? [step.trap] : [])])];
  for (const row of raw) {
    if (row.marks !== undefined && (!Array.isArray(row.marks) || row.marks.some(mark => !mark || typeof mark !== 'object' ||
      (mark.levels !== undefined && (!Array.isArray(mark.levels) || !mark.levels.length || mark.levels.some(level => !BOARD_LEVELS.includes(level))))))) {
      errors.add('מבנה marks או levels אינו תקין');
      return { errors: [...errors], warnings: [...warnings], kinds: [...kinds] };
    }
  }

  for (const level of BOARD_LEVELS) {
    const frames = boardFrames(ex, level);
    const anchors = frames.map(frame => keys(frame.tex));
    const groups = new Map();
    const tracks = new Map();
    frames.forEach((frame, index) => {
      const marks = inkPlan(frame);
      if (frame.kind && !Object.hasOwn(KINDS, frame.kind)) add(errors, frame.step, `פעולה לא מוכרת ${frame.kind}`);
      const signatures = new Set();
      for (const [markIndex, mark] of marks.entries()) {
        const prefix = `${level}, ${mark.k || 'ללא מזהה'}`;
        const find = (key, where) => key ? inkRows(frames, index, where).find(row => anchors[row].includes(key)) : undefined;
        const source = find(mark.k, mark.on);
        const supported = INK_TYPES.has(mark.t) && (!mark.tone || INK_TONES.has(mark.tone)) &&
          [mark.on, mark.toRow].every(place => place === undefined || place === 'cur' || place === 'prev');
        if (!supported) add(errors, frame.step, `${prefix}: מאפייני סימון לא תקינים`);
        if (source === undefined) add(errors, frame.step, `${prefix}: יעד הסימון חסר`);
        if (mark.t === 'arrow' && find(mark.to, mark.toRow ?? mark.on) === undefined) add(errors, frame.step, `${prefix}: יעד החץ חסר`);
        if (mark.t === 'label' && !(mark.labelTex || mark.label)?.trim()) add(errors, frame.step, `${prefix}: תווית ריקה`);
        const allowed = INK_FOR[frame.kind];
        // מסגרת סביב התשובה הסופית מותרת בכל סוג פעולה
        const finalFrame = mark.t === 'frame' && frame.type === 'main' && frame.step === ex.steps.length;
        if (strict && frame.type !== 'trap' && allowed && !allowed.includes(mark.t) && !finalFrame) add(errors, frame.step, `${prefix}: סימון ${mark.t} אינו מתאים לפעולה ${frame.kind}`);
        const signature = [mark.t, mark.k, mark.on ?? 'cur', mark.to, mark.toRow ?? mark.on ?? 'cur'].join('|');
        if (signatures.has(signature)) add(errors, frame.step, `${prefix}: סימון כפול`);
        signatures.add(signature);
        if (mark.track && source !== undefined) {
          const track = tracks.get(mark.track) ?? { rows: new Set(), tones: new Set(), step: frame.step };
          track.rows.add(source);
          track.tones.add(mark.tone);
          tracks.set(mark.track, track);
        }
        if (frame.type === 'trap') continue;
        const group = mark.group ?? mark.track ?? `${frame.id}:${markIndex}`;
        const stepGroups = groups.get(frame.step) ?? new Map();
        const groupMarks = stepGroups.get(group) ?? [];
        groupMarks.push(mark);
        stepGroups.set(group, groupMarks);
        groups.set(frame.step, stepGroups);
      }
    });
    for (const [track, { rows, tones, step }] of tracks) {
      if (rows.size < 2) add(errors, step, `${level}: המעקב ${track} אינו עובר בין שורות`);
      if (tones.size !== 1 || tones.has(undefined)) add(errors, step, `${level}: למעקב ${track} נדרש צבע קבוע`);
    }
    if (level !== 'learn') continue;
    if (stageB) {
      // תקן הסימון, שלב ב: צמצום במחיקה, פילוג בחץ, ומסגרת סביב התשובה הסופית
      const stepMarks = step => frames.filter(frame => frame.step === step && frame.type !== 'trap').flatMap(inkPlan);
      ex.steps.forEach((st, index) => {
        const marks = stepMarks(index + 1);
        if (st.inkReason?.trim()) return;
        if (st.kind === 'cancel' && !marks.some(mark => mark.t === 'strike')) add(errors, index + 1, 'צמצום ללא קו מחיקה');
        if (st.kind === 'expand' && !marks.some(mark => mark.t === 'arrow')) add(errors, index + 1, 'פילוג ללא חץ במצב למידה');
      });
      const last = ex.steps.length;
      if (!frames.some(frame => frame.step === last && frame.type === 'main' && inkPlan(frame).some(mark => mark.t === 'frame')))
        add(errors, last, 'התשובה הסופית ללא מסגרת');
      if ((ex.level ?? 0) >= 3 && !ex.steps.some(st => st.trap)) errors.add('לוח ברמה 3 ומעלה ללא מלכודת');
    }
    for (const frame of frames) {
      if (frame.type !== 'main' && frame.type !== 'start') continue;
      const stepGroups = groups.get(frame.step);
      const count = stepGroups?.size ?? 0;
      if (count > 2) add(strict ? errors : warnings, frame.step, `${count} קבוצות סימון במצב למידה`);
      if (strict && REQUIRED_INK.has(frame.kind) && !count && !frame.data?.inkReason?.trim()) {
        add(errors, frame.step, `חסרה המחשה לפעולה ${frame.kind}`);
      }
      for (const groupMarks of stepGroups?.values() ?? []) {
        const strikes = groupMarks.filter(mark => mark.t === 'strike');
        const strokeColors = new Set(strikes.map(mark => mark.tone ?? mark.c ?? 'auto'));
        if (strikes.length > 1 && strokeColors.size > 1) add(errors, frame.step, 'קווי המחיקה לזוג מצטמצם משתמשים בצבעים שונים');
      }
    }
  }
  return { errors: [...errors], warnings: [...warnings], kinds: [...kinds] };
}

export function reportInk(banks = INK_BANKS, write = console.log) {
  let errors = 0;
  for (const [unit, boards] of Object.entries(banks)) {
    const results = boards.map(board => ({ board, ...auditBoard(board) }));
    const failed = results.filter(result => result.errors.length);
    const warnings = results.reduce((count, result) => count + result.warnings.length, 0);
    const reviewed = results.filter(result => !result.errors.length && result.board.inkStandard >= 1).length;
    errors += failed.reduce((count, result) => count + result.errors.length, 0);
    const steps = boards.reduce((count, board) => count + board.steps.length, 0);
    const actions = [...new Set(results.flatMap(result => result.kinds))].sort().join(', ');
    const stageB = results.filter(result => !result.errors.length && result.board.inkStandard === 2).length;
    write(`${unit} | ${boards.length} לוחות, ${steps} צעדים | ${reviewed} עומדים בתקן (${stageB} בשלב ב), ${failed.length} נכשלו, ${boards.length - reviewed - failed.length} ממתינים להסבה | ${warnings - (reviewed - stageB)} אזהרות`);
    write(`  פעולות: ${actions}`);
    for (const { board, errors, warnings } of results) {
      for (const issue of errors) write(`  כשל ${board.id}: ${issue}`);
      for (const issue of warnings.filter(warning => !['הלוח טרם הוסב לתקן המלא', 'ממתין לשלב ב של תקן הסימון'].includes(warning))) write(`  אזהרה ${board.id}: ${issue}`);
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = reportInk() ? 1 : 0;
}
