/* כל שורה שהלומד יכול לעצור עליה מחושבת מראש. נתוני התרגיל נשארים מקור האמת לבדיקת הצעדים. */
export function boardFrames(ex, level, expanded = new Set()) {
  const pre = ex.pre || '';
  const frames = [{ id: 'start', type: 'start', step: 0, tex: pre + ex.start }];
  for (const [index, st] of ex.steps.entries()) {
    const step = index + 1;
    const add = (type, id, data, tex = data.tex) => frames.push({ id, type, step, tex, data, kind: data.kind || st.kind });
    if (level !== 'exam') {
      if (st.trap) add('trap', 'trap-' + step, st.trap);
      for (const [j, row] of (st.expand || []).entries()) {
        if (level === 'detail' || expanded.has(step) || row.onBoard)
          add('detail', 'detail-' + step + '-' + j, row);
      }
    }
    add('main', 'step-' + step, st, (st.rel ?? '=') + (st.noPre ? '' : pre) + st.tex);
  }
  return frames;
}

const focus = (t, target, on = 'cur') => ({ t, target, on });

/* סימונים מפורשים גוברים על ברירת המחדל. היעדים האוטומטיים נפתרים על פי הנוסחה שמוצגת בפועל. */
const DEFAULT_MARKS = {
  divide: [focus('circle', 'leading', 'prev'), focus('under', 'leading')],
  conj: [focus('box', 'terms', 'prev'), focus('under', 'groups')],
  cancel: [focus('strike', 'removed', 'prev')],
  factor: [focus('color', 'repeated', 'prev'), focus('color', 'groups')],
  common: [focus('circle', 'denominators', 'prev'), focus('under', 'denominators')],
  split: [focus('box', 'terms', 'prev'), focus('under', 'terms')],
  splitFraction: [focus('box', 'terms', 'prev'), focus('under', 'terms')],
  sign: [focus('circle', 'relations')],
  signflip: [focus('arrow', 'relations', 'prev'), focus('circle', 'relations')],
  substitute: [focus('box', 'variables', 'prev'), focus('box', 'changed')],
  multiply: [focus('box', 'groups')],
  expand: [focus('box', 'groups', 'prev'), focus('under', 'changed')],
  exponent: [focus('circle', 'leading')],
  divideBoth: [focus('circle', 'denominators'), focus('under', 'changed')],
  limit: [focus('under', 'result')],
};

export function inkPlan(frame) {
  if (frame.type === 'start') return [];
  if (frame.type === 'trap') return [focus('strike', 'equation')];
  return frame.data?.marks?.length ? frame.data.marks : DEFAULT_MARKS[frame.kind] || [focus('under', 'changed')];
}
