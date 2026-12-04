/* יחידה 03 — חישובי גבולות של סדרות: סיכום, ארגז כלים, לוח חי, מאמן "איזה כלי?", מעבדת ε–N. */
import { h, s, R, M, rich, richTask, tex, tabsNav, feedback } from '../ui.js';
import { liveBoard } from '../board.js';
import { BOARDS } from '../data/seq-limits.js';
import { TOOL_ITEMS, EPS_SEQS } from '../data/seq-trainer.js';

const r = String.raw;
export const TABS = [['summary', 'סיכום'], ['tools', 'ארגז כלים'], ['board', 'לוח חי'], ['which', 'איזה כלי?'], ['eps', 'מעבדת ε–N']];

function summary() {
  return h('div', {},
    h('h2', {}, '1. מה זה "מתקרב"?'),
    R(r`נסתכל על \(a_n=\frac{n+1}{n}=1+\frac1n\): \(2,\ 1.5,\ 1.33,\ 1.25,\ \dots,\ 1.01\) (כאשר \(n=100\)). האיברים מתקרבים ל־1. אבל "מתקרב" היא מילה גמישה מדי: גם למספר \(0.9\) הם "מתקרבים", כי המרחק ממנו קטן כל הזמן.`, 'p'),
    h('div', { class: 'intu', html: rich(r`<b>הרעיון</b> המספר \(L\) הוא הגבול אם אפשר להיות קרובים אליו <b>כמה שרוצים</b>: כל דרישת דיוק, קטנה ככל שתהיה, מתקיימת מאיבר מסוים והלאה, ולא רק פעם אחת. למספר \(0.9\) זה לא קורה: המרחק מהמספר \(0.9\) תמיד גדול מהמספר \(0.1\).`) }),
    R(r`דוגמה למה איבר אחד קרוב לא מספיק: בסדרה \(0,1,0,1,\dots\) יש אינסוף איברים ששווים 1 בדיוק, ובכל זאת אין לה גבול. היא חוזרת ל־0 שוב ושוב.`, 'p'),
    h('h2', {}, '2. ההגדרה הפורמלית'),
    h('div', { class: 'defn', html: rich(r`<b>הגדרה</b> \(\lim_{n\to\infty}a_n=L\) אם \[\forall\varepsilon>0\ \ \exists N\in\mathbb N\ \ \forall n>N:\ \ |a_n-L|<\varepsilon.\]`) }),
    h('div', { class: 'tb-wrap' }, h('table', { class: 'tb' },
      h('tr', {}, h('th', {}, 'חלק'), h('th', {}, 'משמעות')),
      [[r`\(\forall\varepsilon>0\)`, 'דרישת דיוק כלשהי. היא ניתנת לנו, ואנחנו לא בוחרים אותה.'],
       [r`\(\exists N\)`, 'אנחנו מוצאים מקום בסדרה. N תלוי ב־ε: דיוק גבוה יותר דורש בדרך כלל N גדול יותר.'],
       [r`\(\forall n>N\)`, r`<b>כל</b> האיברים מ־N והלאה, לא רק איבר אחד.`],
       [r`\(|a_n-L|<\varepsilon\)`, r`המרחק של \(a_n\) מהגבול \(L\) קטן מ־ε, כלומר \(a_n\) נמצא ברצועה \((L-\varepsilon,\,L+\varepsilon)\).`]]
        .map(([a, b]) => h('tr', {}, h('td', { html: rich(a) }), h('td', { html: rich(b) }))))),
    R(r`<b>למה הסדר חשוב:</b> "\(\forall\varepsilon\ \exists N\)" אומר שלכל ε מוצאים N משלו. אם היינו כותבים "\(\exists N\ \forall\varepsilon\)", היינו דורשים N אחד שמתאים לכל הדיוקים, וזה אפשרי רק לסדרה שקבועה מ־N והלאה. <b>מותר לבחור N גדול מהנדרש:</b> אם N מתאים, כל N גדול יותר מתאים גם הוא. נסו זאת ב<a href="#/u03/eps">מעבדת ε–N</a>.`, 'p'),
    h('div', { class: 'defn', html: rich(r`<b>גבול אינסופי</b> \(a_n\to+\infty\) אם \(\forall M>0\ \exists N\ \forall n>N:\ a_n>M\). כאן הסדרה <b>מתבדרת</b> לאינסוף: \(+\infty\) אינו מספר, ולכן זו אינה התכנסות.`) }),
    h('h2', {}, '3. משפטים שמשתמשים בהם בחישוב'),
    h('div', { class: 'thm', html: rich(r`<b>יחידות</b> לסדרה יש לכל היותר גבול אחד.`) }),
    h('div', { class: 'thm', html: rich(r`<b>מתכנסת ⇐ חסומה</b> כל סדרה מתכנסת היא חסומה. ההפך אינו נכון: \((-1)^n\) חסומה ואינה מתכנסת.`) }),
    h('div', { class: 'thm', html: rich(r`<b>אריתמטיקה של גבולות</b> אם \(a_n\to a\) וגם \(b_n\to b\) <b>סופיים</b>, אז \(a_n\pm b_n\to a\pm b,\ a_nb_n\to ab\), וגם \(\frac{a_n}{b_n}\to\frac ab\) <b>בתנאי שמתקיים \(b\neq0\)</b>.`) }),
    h('div', { class: 'trap', html: rich(r`<b>כשהתנאים לא מתקיימים</b> מקבלים צורות אי־ודאות: \(\infty-\infty,\ \frac\infty\infty,\ \frac00,\ 0\cdot\infty,\ 1^\infty\). צורת אי־ודאות אינה תשובה. היא סימן שצריך לשנות את מבנה הביטוי, ובשביל זה יש <a href="#/u03/tools">ארגז כלים</a>.`) }),
    h('div', { class: 'thm', html: rich(r`<b>סנדוויץ'</b> אם \(b_n\le a_n\le c_n\) מאינדקס מסוים, וגם \(b_n\to L,\ c_n\to L\), אז \(a_n\to L\).`) }),
    h('div', { class: 'thm', html: rich(r`<b>אפס כפול חסומה</b> אם \(b_n\to0\) וגם \(c_n\) חסומה, אז \(b_nc_n\to0\). אין צורך שלגורם החסום יהיה גבול.`) }),
    h('h2', {}, '4. טעויות נפוצות'),
    h('ul', {}, [
      'חילוק רק חלק מאיברי המונה או המכנה בחזקה המובילה.',
      r`הוצאת \(n\) משורש בלי לשים לב שמתקיים \(n=\sqrt{n^2}\): בתוך השורש מחלקים בגורם \(n^2\).`,
      'ביטול איברים שהם מחוברים ולא גורמים משותפים.',
      r`פתיחה שגויה של עצרת: \((n+1)!=(n+1)\cdot n!\), ולא \(n!+1\).`,
      r`מסקנה שהסדרה שואפת לערך \(q\) כשכלל המנה נותן \(q\).`,
      'שימוש באוילר בלי לבדוק שהבסיס שואף ל־1.',
      'הנחה שחזקה עם בסיס שלילי בהכרח מתבדרת.',
    ].map(t => h('li', { html: rich(t) }))),
    h('h2', {}, '5. סיכום קצר למבחן'),
    h('ol', {}, [
      'להציב בראש ולזהות: האם יש צורת אי־ודאות?',
      'לזהות את המבנה (מנה, הפרש עם שורש, חזקות, עצרות, סכום, מעריך שתלוי ב־n).',
      'לבחור את הכלי הפשוט ביותר שמשנה את המבנה, ולבדוק את התנאים שלו.',
      'לחשב את הגבול בכללי האריתמטיקה, ולוודא שגבול המכנה אינו 0.',
    ].map(t => h('li', { html: rich(t) }))),
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/u03/board' }, 'ללוח החי'), h('a', { class: 'btn', href: '#/u03/which' }, 'למאמן "איזה כלי?"')));
}

const TOOLS = [
  ['חילוק בחזקה המובילה', r`מנה של פולינומים, \(\frac\infty\infty\)`, 'מחלקים כל איבר במונה ובמכנה, לא רק את המוביל', r`כל איבר אחרי החילוק שואף לקבוע או ל־0`, 'כשיש הפרש עם שורש: קודם צמוד'],
  ['כפל בצמוד', r`\(\sqrt{A}-B\) או \(\sqrt A-\sqrt B\), צורת \(\infty-\infty\)`, r`כופלים <b>ומחלקים</b>; הצמוד שונה מ־0`, 'הפרש ריבועים מעלים את השורש ויוצר שבר', 'כשאין שורש, או כשאין הפרש'],
  ['חילוק בבסיס הדומיננטי', r`\(\frac{3^n+2^n}{3^{n+1}-5}\)`, r`מחלקים בחזקה עם הבסיס הגדול בערכו המוחלט`, r`\(q^n\to0\) כאשר \(|q|<1\)`, 'כשיש עצרת: כלל המנה'],
  ['סנדוויץ\'', 'סכום של n איברים, שורש n־י של סכום, ביטוי עם חלק מתנדנד', 'שני החסמים צריכים לשאוף לאותו גבול', 'מחליף ביטוי קשה בשני ביטויים פשוטים', 'כשהחסמים שואפים לגבולות שונים'],
  ['אפס כפול חסומה', r`\(\frac{\sin n}{n},\ \frac{(-1)^n}{\sqrt n}\)`, 'גורם אחד חסום, השני שואף ל־0', 'לא צריך גבול לגורם החסום', 'כשהגורם השני לא שואף ל־0'],
  ['כלל המנה (דלמבר)', r`עצרות וחזקות \(c^n\)`, r`\(a_n>0\); \(q=1\) אינו מכריע`, r`\(\frac{a_{n+1}}{a_n}\) מצטמצם לביטוי פשוט`, 'פולינומים: שם תמיד q=1'],
  ['כלל השורש (קושי)', r`\(a_n=(\dots)^n\), מעריך \(n\) על כל הביטוי`, r`\(a_n\ge0\); \(q=1\) אינו מכריע`, r`\(\sqrt[n]{(\dots)^n}\) מוריד את המעריך`, 'כשאין מבנה של חזקה n'],
  ['אוילר', r`\(1^\infty\): \((1+u_n)^{v_n}\)`, r`\(u_n\to0,\ u_nv_n\to L\), בסיס חיובי`, r`התוצאה \(e^L\)`, 'כשהבסיס לא שואף ל־1: אז אין אי־ודאות'],
];
function toolbox() {
  return h('div', {},
    R('לכל כלי: הסימן שמוביל אליו, התנאים שחייבים לבדוק, למה הוא מקדם את הפתרון, ומתי הוא לא מתאים.', 'p'),
    h('div', { class: 'tb-wrap' }, h('table', { class: 'tb' },
      h('tr', {}, ['כלי', 'סימן זיהוי', 'תנאים', 'למה זה מקדם', 'מתי לא'].map(t => h('th', {}, t))),
      TOOLS.map(row => h('tr', {}, row.map(c => h('td', { html: rich(c) })))))),
    h('h2', {}, 'אלגוריתם חשיבה לגבולות'),
    h('ol', {}, ['מה המשתנה ולאן הוא שואף?', 'האם מותר להציב ישירות (כל החלקים סופיים, מכנה לא שואף ל־0)?', 'אם לא: איזו צורת אי־ודאות מתקבלת?', 'איזה מבנה אלגברי מופיע?', 'מהו הכלי הפשוט ביותר שמשנה את המבנה?', 'האם התנאים שלו מתקיימים?', 'אחרי המניפולציה: אפשר לחשב?', 'אם עדיין יש אי־ודאות, מעריכים מחדש.']
      .map(t => h('li', { html: rich(t) }))),
    h('div', { class: 'trap', html: rich('<b>לא רשימה לניסוי עיוור</b> המטרה היא לזהות את המבנה ולבחור כלי מנומק, לא לנסות שיטות אחת אחרי השנייה.') }));
}

function board(arg) {
  const i = Math.max(0, Math.min(BOARDS.length - 1, (parseInt(arg, 10) || 1) - 1));
  const ex = BOARDS[i];
  return h('div', {},
    h('div', { class: 'row' }, BOARDS.map((x, k) => h('a', { class: 'btn small', href: `#/u03/board/${k + 1}`, style: k === i ? { borderColor: 'var(--acc)' } : null, title: x.title }, `${k + 1} · רמה ${x.level}`))),
    h('div', { class: 'sheet' },
      h('div', { class: 'note' }, `${ex.title} · רמה ${ex.level} מתוך 5`),
      h('span', { class: 'qnum' }, `תרגיל ${i + 1}.`), h('span', { class: 'task', html: richTask(ex.task) })),
    R('לחצו "צעד" כדי לראות כל שורה נכתבת, או "נסה לבד" כדי לכתוב בעצמכם את הצעד הבא ולקבל בדיקה. "פרק את האלגברה" פותח את כל צעדי הביניים של המעבר.', 'p', { class: 'note' }),
    liveBoard(ex),
    h('div', { class: 'row' }, i < BOARDS.length - 1 ? h('a', { class: 'btn primary', href: `#/u03/board/${i + 2}` }, 'לתרגיל הבא') : null));
}

function which(arg) {
  const i = Math.max(0, Math.min(TOOL_ITEMS.length - 1, (parseInt(arg, 10) || 1) - 1));
  const it = TOOL_ITEMS[i];
  const out = h('div', {});
  const done = new Set();
  const explain = h('div', { class: 'feedback info', hidden: true, html: rich(it.explain) });
  it.qs.forEach((q, qi) => {
    const fb = feedback();
    out.append(h('h3', {}, `${qi + 1}. ${q.q}`), q.opts.map(o => {
      const btn = h('button', {
        type: 'button', class: 'btn choice', html: rich(o.t), onclick() {
          btn.classList.add(o.ok ? 'right' : 'wrong');
          if (o.ok) { fb.ok(o.fb || 'נכון.'); done.add(qi); if (done.size === it.qs.length) explain.hidden = false; } else fb.no(o.fb);
        },
      });
      return btn;
    }), fb.el);
  });
  return h('div', {},
    R('כאן לא פותרים עד הסוף. בוחרים את צורת הבעיה, את הכלי ואת הצעד הראשון, ומקבלים הסבר לכל בחירה. כשיש כמה דרכים תקינות, כולן מתקבלות.', 'p', { class: 'note' }),
    h('div', { class: 'row' }, TOOL_ITEMS.map((x, k) => h('a', { class: 'btn small', href: `#/u03/which/${k + 1}`, 'aria-current': k === i ? 'page' : null, style: k === i ? { borderColor: 'var(--acc)' } : null }, String(k + 1)))),
    h('div', { class: 'sheet' }, h('span', { class: 'qnum' }, `תרגיל ${i + 1}.`), h('span', { class: 'task' }, 'זהו את הכלי לחישוב'), M(it.tex)),
    out, explain,
    h('div', { class: 'row' }, i < TOOL_ITEMS.length - 1 ? h('a', { class: 'btn primary', href: `#/u03/which/${i + 2}` }, 'לתרגיל הבא') : null));
}

/* ---------- מעבדת ε–N ---------- */
function epsLab() {
  let sq = EPS_SEQS[0], eps = 0.1, N = 5;
  const sel = h('select', { class: 'inp', 'aria-label': 'סדרה', onchange() { sq = EPS_SEQS[+sel.value]; draw(); } }, EPS_SEQS.map((x, i) => h('option', { value: i }, x.label)));
  const epsIn = h('input', { type: 'range', min: '-2.3', max: '-0.3', step: '0.01', value: String(Math.log10(eps)), 'aria-label': 'אפסילון', oninput() { eps = 10 ** +epsIn.value; draw(); } });
  const nIn = h('input', { type: 'range', min: '0', max: '400', step: '1', value: String(N), 'aria-label': 'N', oninput() { N = +nIn.value; draw(); } });
  const epsVal = h('span', { class: 'val' }), nVal = h('span', { class: 'val' });
  const svg = s('svg', { class: 'viz', viewBox: '0 0 720 340', role: 'img', 'aria-label': 'גרף איברי הסדרה ורצועת אפסילון' });
  const info = h('div', {}), fb = feedback(), derive = h('div', { class: 'card' }), seqEq = h('div', { class: 'eq' });
  const err = n => Math.abs(sq.a(n) - sq.L);
  function minN() { let n = 1; while (err(n) >= eps && n < 1e7) n++; return n - 1; } // השגיאה יורדת (נבדק ב־tools/verify.mjs)
  function draw() {
    const nMin = minN(), fN = sq.formulaN(eps);
    const nMax = Math.min(400, Math.max(30, Math.ceil(Math.max(N, nMin) * 1.4) + 5));
    let lo = sq.L - eps, hi = sq.L + eps;
    for (let n = 1; n <= nMax; n++) { lo = Math.min(lo, sq.a(n)); hi = Math.max(hi, sq.a(n)); }
    const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
    const X = n => 50 + (n / nMax) * 650, Y = v => 310 - ((v - lo) / (hi - lo)) * 290;
    svg.replaceChildren(
      s('rect', { x: 50, y: Y(sq.L + eps), width: 650, height: Math.max(1, Y(sq.L - eps) - Y(sq.L + eps)), fill: 'var(--ok)', opacity: '0.16' }),
      s('line', { x1: 50, x2: 700, y1: Y(sq.L), y2: Y(sq.L), stroke: 'var(--ok)', 'stroke-dasharray': '6 4' }),
      s('line', { x1: 50, x2: 50, y1: 10, y2: 315, stroke: 'var(--dim)' }), s('line', { x1: 50, x2: 700, y1: 315, y2: 315, stroke: 'var(--dim)' }),
      s('text', { x: 8, y: Y(sq.L) + 5, 'font-size': '14' }, `L=${sq.L}`),
      s('line', { x1: X(N + 0.5), x2: X(N + 0.5), y1: 10, y2: 315, stroke: 'var(--acc)', 'stroke-width': 2 }),
      s('text', { x: X(N + 0.5) + 4, y: 24, 'font-size': '14', fill: 'var(--acc)' }, `N=${N}`),
      s('text', { x: 690, y: 333, 'font-size': '12', 'text-anchor': 'end' }, `n ≤ ${nMax}`));
    const step = nMax > 150 ? Math.ceil(nMax / 150) : 1;
    let firstBad = null;
    for (let n = 1; n <= nMax; n++) {
      const out = err(n) >= eps;
      if (n > N && out && firstBad == null) firstBad = n;
      if (n % step && !(n > N && out)) continue;
      svg.append(s('circle', { cx: X(n), cy: Y(sq.a(n)), r: n > N && out ? 4.5 : 3, fill: n <= N ? 'var(--dim)' : out ? 'var(--bad)' : 'var(--ok)' }));
    }
    epsVal.textContent = `ε = ${eps < 0.01 ? eps.toExponential(1) : eps.toFixed(3)}`;
    nVal.textContent = `N = ${N}`;
    info.innerHTML = rich(r`הכלל: לכל \(n>N\) צריך \(|a_n-${sq.L}|<\varepsilon\). הנקודות האפורות (\(n\le N\)) לא נבדקות. ה־N הקטן ביותר שמתאים ל־ε הזה: \(N=${nMin}\). הנוסחה מההוכחה נותנת \(N=${fN}\).`);
    if (firstBad != null) fb.no(r`ה־N שבחרתם לא מספיק: \(a_{${firstBad}}\) מחוץ לרצועה, כי \(|a_{${firstBad}}-${sq.L}|\approx${err(firstBad).toPrecision(3)}\ge\varepsilon\). הגדילו את N.`);
    else fb.ok(N > nMin ? r`N מתאים. הוא גדול מהמינימום (\(${nMin}\)), וזה מותר: גם כל N גדול יותר מתאים.` : r`N מתאים, והוא הקטן ביותר שמתאים ל־ε הזה.`);
    derive.innerHTML = rich(`<b>איך מוצאים N בהוכחה</b> ${sq.derive}`);
    seqEq.innerHTML = tex(sq.tex, true);
  }
  draw();
  return h('div', {},
    R(r`בחרו ε (דרישת הדיוק), ואחר כך חפשו N שמ־N והלאה <b>כל</b> האיברים בתוך הרצועה. שימו לב לסדר: קודם ε, ואז N. כשמקטינים את ε, ה־N הדרוש גדל.`, 'p'),
    h('div', { class: 'row' }, h('label', {}, 'סדרה: '), sel),
    seqEq, h('div', { class: 'slider' }, h('span', {}, 'ε'), epsIn, epsVal), h('div', { class: 'slider' }, h('span', {}, 'N'), nIn, nVal),
    svg, info, fb.el, derive,
    h('div', { class: 'trap', html: rich(r`<b>שאלת הבנה</b> בסדרה \(\frac{(-1)^n}{n}\) האיברים קופצים משני צדי 0. האם זה מפריע להתכנסות? בדקו במעבדה: מה קובע אם נקודה בתוך הרצועה, הסימן או המרחק?`) }));
}

export function page(app, tab, arg) {
  const cur = TABS.some(t => t[0] === tab) ? tab : 'summary';
  app.append(h('div', { class: 'note' }, 'יחידה 03'), h('h1', {}, 'חישובי גבולות של סדרות'), tabsNav('#/u03', TABS, cur));
  app.append({ summary, tools: toolbox, board: () => board(arg), which: () => which(arg), eps: epsLab }[cur]());
  return 'יחידה 03: ' + TABS.find(t => t[0] === cur)[1];
}
