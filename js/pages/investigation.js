/* יחידה 12 · חקירת פונקציות ובעיות קיצון: סיכום, תיאוריה, לוח חי ומעבדות (חקירה הדרגתית, f לצד f' ו־f'') */
import { h, R, M, ltr, tabsNav } from '../ui.js';
import { card, plot, selector, slider, svg } from './function-labs.js';
import { boardPage } from './shared.js';
import { INVESTIGATION } from '../data/investigation-boards.js';

const r = String.raw;
const BASE = '#/u12';
const TITLE = 'חקירת פונקציות ובעיות קיצון';
const box = (className, body) => R(body, 'div', { class: className });
const topic = (title, ...body) => h('section', { class: 'card' }, h('h2', {}, title), body);
const num = (v, d = 3) => ltr(String(Math.round(v * 10**d) / 10**d).replace('-', '−'));

function theory() {
  return h('div', {},
    topic('סדר החקירה',
      R(r`תחום, נקודות חיתוך עם הצירים, סימן הפונקציה, אסימפטוטות, נגזרת ראשונה (עלייה, ירידה וקיצון), נגזרת שנייה (קמירות, קעירות ופיתול), ורק בסוף שרטוט. כל שלב מוסיף פרט לגרף, והשלבים בודקים זה את זה.`, 'p'),
      box('trap', r`נקודה מחוץ לתחום אינה קיצון ואינה פיתול, גם כשהסימן מתחלף סביבה. ב־ \(x+\frac4x\) הנגזרת השנייה מחליפה סימן באפס, ואין שם נקודת פיתול.`)),
    topic('קיצון ופיתול',
      box('defn', r`מבחן הנגזרת הראשונה: אם \(f\) רציפה ב־ \(c\) ו־ \(f'\) מחליפה סימן מחיובי לשלילי ב־ \(c\), יש ב־ \(c\) מקסימום מקומי. מבחן הנגזרת השנייה: אם \(f'(c)=0\) ו־ \(f''(c)<0\), יש מקסימום מקומי. נקודת פיתול: \(f\) רציפה ב־ \(c\), ו־ \(f''\) מחליפה בה סימן.`),
      box('trap', r`\(f''(c)=0\) לבד אינו פיתול: ב־ \(x^4\) הנגזרת השנייה מתאפסת באפס, והסימן שלה לא מתחלף. גם \(f'(c)=0\) לבד אינו קיצון: ב־ \(x^3\) אין קיצון באפס.`)),
    topic('אסימפטוטות',
      box('defn', r`אנכית \(x=a\): לפחות גבול חד־צדדי אחד אינסופי ב־ \(a\). אופקית \(y=L\): \(\lim_{x\to\pm\infty}f(x)=L\). משופעת \(y=mx+b\): \(f(x)-(mx+b)\to0\). מחשבים \(m=\lim\frac{f(x)}x\) ואחר כך \(b=\lim\big(f(x)-mx\big)\).`),
      R(r`בפונקציה רציונלית חילוק עם שארית נותן את שתיהן בבת אחת: החלק השלם הוא האסימפטוטה באינסוף, והאפסים של המכנה שלא מצטמצמים הם האסימפטוטות האנכיות.`, 'p')),
    topic('קיצון מוחלט ואופטימיזציה',
      box('defn', r`בקטע סגור \([a,b]\) פונקציה רציפה מקבלת מקסימום ומינימום (ויירשטראס). המועמדים: אפסי הנגזרת בפנים, נקודות בלי נגזרת, והקצוות.`),
      R(r`בבעיה מילולית: בוחרים משתנה, כותבים אילוץ, מבטאים את פונקציית המטרה במשתנה אחד, קובעים תחום, ורק אז גוזרים.`, 'p')));
}

/* כל שלב מוסיף לגרף רק את מה שהתגלה עד אליו. */
export const STUDIES = [
  { name: ltr('x³−3x'), tex: r`f(x)=x^3-3x`, f: x => x**3 - 3*x, df: x => 3*x*x - 3, d2: x => 6*x, view: [-3, 3, -4, 4],
    zeros: [-Math.sqrt(3), 0, Math.sqrt(3)], vas: [], asym: null, ext: [[-1, 'max'], [1, 'min']], infl: [0],
    text: ['תחום: כל הישר.', 'חיתוכים: \\(x=0\\) ו־ \\(x=\\pm\\sqrt3\\).', 'סימן: שלילית לפני \\(-\\sqrt3\\), חיובית עד 0, שלילית עד \\(\\sqrt3\\), חיובית אחריו.',
      'אסימפטוטות: אין. פולינום לא חסום באינסוף.', '\\(f\'(x)=3(x-1)(x+1)\\): עולה, יורדת, עולה. מקסימום \\((-1,2)\\), מינימום \\((1,-2)\\).',
      '\\(f\'\'(x)=6x\\): קעורה משמאל לאפס, קמורה מימין. פיתול \\((0,0)\\).', 'הגרף המלא.'] },
  { name: ltr('x·e^(−x)'), tex: r`f(x)=xe^{-x}`, f: x => x*Math.exp(-x), df: x => Math.exp(-x)*(1 - x), d2: x => Math.exp(-x)*(x - 2), view: [-1.5, 6, -1.5, 0.8],
    zeros: [0], vas: [], asym: x => 0, asymFrom: 0, ext: [[1, 'max']], infl: [2],
    text: ['תחום: כל הישר.', 'חיתוך יחיד בראשית.', 'סימן: כמו הסימן של x, כי \\(e^{-x}>0\\).', 'אסימפטוטה אופקית \\(y=0\\) רק כש־ \\(x\\to\\infty\\).',
      '\\(f\'(x)=e^{-x}(1-x)\\): עולה עד 1 ויורדת אחריו. מקסימום \\((1,\\frac1e)\\).', '\\(f\'\'(x)=e^{-x}(x-2)\\): פיתול \\((2,\\frac2{e^2})\\).', 'הגרף המלא.'] },
  { name: ltr('x+4/x'), tex: r`f(x)=x+\frac4x`, f: x => x + 4/x, df: x => 1 - 4/(x*x), d2: x => 8/x**3, view: [-8, 8, -10, 10],
    zeros: [], vas: [0], asym: x => x, ext: [[-2, 'max'], [2, 'min']], infl: [],
    text: ['תחום: \\(x\\ne0\\).', 'חיתוכים: אין. \\(x^2+4=0\\) אין לה פתרון.', 'סימן: כמו הסימן של x.', 'אנכית \\(x=0\\), ומשופעת \\(y=x\\).',
      '\\(f\'(x)=\\frac{(x-2)(x+2)}{x^2}\\): מקסימום \\((-2,-4)\\), מינימום \\((2,4)\\).', '\\(f\'\'(x)=\\frac8{x^3}\\): קעורה משמאל, קמורה מימין. אין פיתול, 0 מחוץ לתחום.', 'הגרף המלא.'] },
];
export const STAGES = ['תחום', 'חיתוכים', 'סימן', 'אסימפטוטות', 'נגזרת ראשונה', 'נגזרת שנייה', 'גרף'];

function revealLab() {
  const pick = selector('בחרו פונקציה', STUDIES.map(s => s.name));
  let stage = 0;
  const formula = h('div', {}), graph = svg('הגרף נבנה שלב אחר שלב'), status = h('div', { role: 'status' });
  const next = h('button', { class: 'btn primary', type: 'button' }, 'השלב הבא');
  const reset = h('button', { class: 'btn', type: 'button' }, 'מההתחלה');
  function draw() {
    const s = STUDIES[+pick.value], [left, right, bottom, top] = s.view;
    formula.replaceChildren(M(s.tex));
    const { layer, curve, line, point } = plot(graph, { left, right, bottom, top });
    const gap = s.vas.length ? 0.02 : 0;
    const pieces = s.vas.length ? [[left, s.vas[0] - gap], [s.vas[0] + gap, right]] : [[left, right]];
    if (stage >= 1) s.zeros.forEach(z => layer.append(point(z, 0)));
    if (stage >= 2) pieces.forEach(([a, b]) => { // סימן: קטעי ציר צבועים
      const n = 60;
      for (let i = 0; i < n; i++) { const x0 = a + (b - a)*i/n, x1 = a + (b - a)*(i + 1)/n, v = s.f((x0 + x1)/2);
        layer.append(line(x0, 0, x1, 0, { stroke: v > 0 ? 'var(--op-bound)' : 'var(--dim)', 'stroke-width': 5 })); }
    });
    if (stage >= 3) {
      s.vas.forEach(a => layer.append(line(a, bottom, a, top, { stroke: 'var(--dim)', 'stroke-dasharray': '6 5' })));
      if (s.asym) layer.append(line(s.asymFrom ?? left, s.asym(s.asymFrom ?? left), right, s.asym(right), { stroke: 'var(--dim)', 'stroke-dasharray': '6 5' }));
    }
    if (stage >= 4) s.ext.forEach(([x]) => layer.append(point(x, s.f(x), true)));
    if (stage >= 5) s.infl.forEach(x => layer.append(point(x, s.f(x))));
    if (stage >= 6) pieces.forEach(([a, b]) => layer.append(curve(s.f, a, b)));
    status.replaceChildren(h('p', {}, 'שלב ', ltr(String(stage + 1)), ' מתוך ', ltr(String(STAGES.length)), ': ', STAGES[stage]),
      R(s.text[stage], 'p'),
      stage >= 2 && h('p', { class: 'note' }, 'על ציר x: ורוד היכן ש־f חיובית, אפור היכן שהיא שלילית.'),
      h('p', { class: 'note' }, stage < 6 ? 'נסו לנבא מה יתווסף לגרף בשלב הבא, ואז לחצו.' : 'בדקו שכל פרט שגילינו מופיע בגרף.'));
    next.disabled = stage >= STAGES.length - 1;
  }
  next.addEventListener('click', () => { stage = Math.min(stage + 1, STAGES.length - 1); draw(); });
  reset.addEventListener('click', () => { stage = 0; draw(); });
  pick.addEventListener('change', () => { stage = 0; draw(); });
  draw();
  return card('reveal', 'חקירה הדרגתית', h('label', {}, 'פונקציה ', pick), formula, graph, h('div', { class: 'row' }, next, reset), status);
}

function derivLab() {
  const pick = selector('בחרו פונקציה', STUDIES.map(s => s.name));
  const t = slider('נקודה x על הגרף', 0, 1, 0.3, 0.01);
  t.el.querySelector('output').hidden = true;
  const formula = h('div', {}), gf = svg('הפונקציה'), gd = svg('הנגזרת הראשונה'), g2 = svg('הנגזרת השנייה'), status = h('div', { role: 'status' });
  const word = (v, pos, neg) => Math.abs(v) < 1e-9 ? 'אפס' : v > 0 ? pos : neg;
  function draw() {
    const s = STUDIES[+pick.value], [left, right, bottom, top] = s.view;
    let x = left + (+t.input.value)*(right - left);
    if (s.vas.includes(Math.round(x*100)/100)) x += 0.05;
    formula.replaceChildren(M(s.tex));
    const pieces = s.vas.length ? [[left, s.vas[0] - 0.02], [s.vas[0] + 0.02, right]] : [[left, right]];
    [[gf, s.f], [gd, s.df], [g2, s.d2]].forEach(([g, fn]) => {
      const { layer, curve, line, point } = plot(g, { left, right, bottom, top });
      pieces.forEach(([a, b]) => layer.append(curve(fn, a, b)));
      layer.append(line(x, bottom, x, top, { stroke: 'var(--dim)', 'stroke-dasharray': '4 4' }), point(x, Math.max(bottom, Math.min(top, fn(x))), true));
    });
    status.replaceChildren(h('p', {}, 'x = ', num(x, 2), '. ', 'f\' ', word(s.df(x), 'חיובית: f עולה', 'שלילית: f יורדת'), '. ', 'f\'\' ', word(s.d2(x), 'חיובית: f קמורה', 'שלילית: f קעורה'), '.'),
      h('p', { class: 'note' }, 'במקום שבו הגרף של f\' חוצה את הציר, ל־f יש נקודה חשודה לקיצון. במקום שבו f\'\' חוצה את הציר, יש נקודה חשודה לפיתול.'));
  }
  pick.addEventListener('change', draw); t.input.addEventListener('input', draw); draw();
  return card('triple', 'הפונקציה לצד הנגזרות', h('label', {}, 'פונקציה ', pick), formula, t.el,
    h('p', { class: 'note' }, 'מלמעלה למטה: f, אחריה f\', ואחריה f\'\'.'), gf, gd, g2, status);
}

const tabs = [['summary', 'סיכום'], ['theory', 'תיאוריה'], ['board', 'לוח חי'], ['labs', 'מעבדות']];

export function page(app, tab, arg) {
  const section = tab === 'theory' ? theory() : tab === 'labs' ? h('div', {}, revealLab(), derivLab()) :
    tab === 'board' ? boardPage(INVESTIGATION, `${BASE}/board`, arg, 'חקירה היא רצף קבוע של שאלות. כל שורה עונה על שאלה אחת ומוסיפה פרט לגרף.') :
    h('div', {},
      topic('איך מתחילים חקירה',
        h('ol', {}, ...[
          'תחום הגדרה, לפני כל חישוב.',
          'חיתוכים, סימן ואסימפטוטות: מה קורה בקצוות ובנקודות שמחוץ לתחום.',
          'נגזרת ראשונה וטבלת סימנים: עלייה, ירידה וקיצון.',
          'נגזרת שנייה: קמירות ופיתול. רק נקודה בתחום יכולה להיות פיתול.',
          'קיצון מוחלט בקטע סגור: משווים ערכים בנקודות החשודות ובקצוות.'].map(t => h('li', {}, t)))),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `${BASE}/theory` }, 'לתיאוריה'), h('a', { class: 'btn', href: `${BASE}/board/1` }, 'ללוח החי'), h('a', { class: 'btn', href: `${BASE}/labs` }, 'למעבדות')));
  app.append(h('h1', {}, TITLE), tabsNav(BASE, tabs, tab || 'summary'), section);
  return 'יחידה 12 · ' + (tabs.find(([key]) => key === tab)?.[1] || 'סיכום');
}
