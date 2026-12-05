export const INK_TYPES = new Set(['circle', 'frame', 'color', 'under', 'strike', 'arrow', 'brace', 'label']);
export const INK_TONES = new Set(['focus', 'operation', 'condition', 'result', 'error']);
export const BOARD_LEVELS = ['exam', 'learn', 'detail'];

// סיווג לצורכי בדיקה. הלוח מציג רק סימונים שהוגדרו בנתוני התרגיל.
export const REQUIRED_INK = new Set([
  'conj', 'cancel', 'divide', 'expand', 'factor', 'common', 'flip', 'signflip',
  'exponent', 'rootScale', 'ratio', 'isolate', 'intersect',
]);

export const INK_FOR = {
  cancel: ['strike', 'color', 'under', 'brace', 'label'],
  expand: ['arrow', 'color', 'under', 'circle', 'brace', 'label'],
  conj: ['circle', 'frame', 'color', 'under', 'arrow', 'label'],
  factor: ['circle', 'color', 'under', 'arrow', 'brace', 'label'],
  signflip: ['arrow', 'circle', 'color', 'label', 'under'],
  substitute: ['frame', 'arrow', 'color', 'under', 'label'],
  limit: ['circle', 'color', 'under', 'label'],
};
