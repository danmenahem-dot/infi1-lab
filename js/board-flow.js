/* כל שורה שהלומד יכול לעצור עליה מחושבת מראש. נתוני התרגיל נשארים מקור האמת לבדיקת הצעדים. */
export function boardFrames(ex, level, expanded = new Set()) {
  const pre = ex.pre || '';
  const frames = [{ id: 'start', type: 'start', step: 0, tex: pre + ex.start,
    marks: ex.pen ? ex.startMarks : undefined }];
  for (const [index, st] of ex.steps.entries()) {
    const step = index + 1;
    const add = (type, id, data, tex = data.tex) => frames.push({ id, type, step, tex, data, kind: data.kind || st.kind,
      marks: ex.pen ? data.marks : undefined });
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

export const inkPlan = frame => frame.marks || [];
