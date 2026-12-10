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
  return frames.map(frame => ({ ...frame, marks: frame.marks?.filter(mark => !mark.levels || mark.levels.includes(level)) }));
}

export const inkPlan = frame => frame.marks || [];

export function inkRows(frames, i, where) {
  if (where !== 'prev') return [i];
  const detail = frames.slice(0, i).map((frame, index) => frame.step === frames[i].step && frame.type === 'detail' ? index : -1).filter(index => index >= 0).reverse();
  const previous = frames.findLastIndex((frame, index) => index < i && frame.type !== 'trap');
  const main = frames.findLastIndex((frame, index) => index < i && frame.step === frames[i].step - 1 &&
    (frame.type === 'main' || frame.type === 'start'));
  return [...new Set([previous, ...detail, main])].filter(index => index >= 0);
}

// שבר בתוך מונה או מכנה של שבר נכתב ב־\dfrac, כדי שלא יוקטן בלוח. שבר בתוך מעריך או אינדקס נשאר קטן.
export function nestFrac(t) {
  const ctx = [], saved = [], out = [];   // ctx: לכל סוגר פתוח, 'f' (ארגומנט של שבר), 's' (מעריך/אינדקס) או null
  let pendingFrac = 0, pendingScript = false;
  const inFrac = () => { for (let k = ctx.length - 1; k >= 0; k--) if (ctx[k]) return ctx[k] === 'f'; return false; };
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+|.)/.exec(t.slice(i)); let cmd = m[0];
      const isFrac = /^\\[dt]?frac$/.test(cmd);
      if (pendingFrac) pendingFrac--;              // פקודה כארגומנט בודד של שבר
      if (isFrac) { if (cmd === '\\frac' && (inFrac() || ctx.includes('s'))) cmd = '\\dfrac'; pendingFrac = 2; }   // גם שבר במעריך בגודל מלא (בקשת דן, 2026-12-10)
      out.push(cmd); i += m[0].length - 1; continue;
    }
    if (c === '^' || c === '_') { pendingScript = true; out.push(c); continue; }
    if (c === '{') { ctx.push(pendingFrac ? 'f' : pendingScript ? 's' : null); saved.push(pendingFrac ? pendingFrac - 1 : 0); pendingFrac = 0; pendingScript = false; out.push(c); continue; }
    if (c === '}') { ctx.pop(); pendingFrac = saved.pop() ?? 0; out.push(c); continue; }
    if (!/\s/.test(c)) { if (pendingFrac) pendingFrac--; pendingScript = false; }
    out.push(c);
  }
  return out.join('');
}
