/* עריכת נתוני לוחות הייחוס. כל עוגן בוחר מקטע מפורש בשורה ידועה. */
export function reference(exercise, edit) {
  const steps = exercise.steps.map(step => ({ ...step, expand: step.expand?.map(line => ({ ...line })), marks: [...(step.marks || [])] }));
  const board = { ...exercise, steps, pen: true, inkStandard: 1 };
  const step = number => steps[number - 1];
  function anchor(line, fragment, key, occurrence = 0) {
    const tex = line.tex;
    let at = -1;
    for (let i = 0; i <= occurrence; i++) {
      at = tex.indexOf(fragment, at + 1);
      if (at < 0) throw new Error(`${board.id}: לא נמצא העוגן ${key} בביטוי ${tex}`);
    }
    line.tex = `${tex.slice(0, at)}\\k{${key}}{${fragment}}${tex.slice(at + fragment.length)}`;
    return key;
  }
  function annotate(line, fragment, key, t, { occurrence, ...options } = {}) {
    (line.marks ??= []).push({ t, k: anchor(line, fragment, key, occurrence), ...options });
  }
  const mark = (number, ...rest) => annotate(step(number), ...rest);
  edit({ board, step, anchor, mark, annotate });
  return board;
}
