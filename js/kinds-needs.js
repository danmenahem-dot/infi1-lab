/* סוגי צעדים שמבצעים אלגברה: בכל צעד כזה חייבות להופיע שורות פירוק עם נוסחאות אמיתיות (tools/verify.mjs בודק זאת).
   סוגים שהם רק קריאה או ניסוח (קטעים, בדיקת תנאי, מסקנה) אינם כאן. */
export const NEEDS = new Set([
  'conj', 'divide', 'common', 'expand', 'factor', 'flip', 'mult', 'cancel', 'solve', 'signflip', 'square', 'split', 'exponent', 'complete',
  'divideBoth', 'pair', 'reciprocal', 'splitFraction', 'rootScale', 'ratio', 'difference', 'substitute', 'index', 'multiply', 'simplify',
  'restore', 'collect', 'reorder', 'mark', 'identity', 'define', 'choose',
]);
