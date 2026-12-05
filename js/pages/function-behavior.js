import { h, R, M, tabsNav } from '../ui.js';
import { card, plot, selector, slider, svg, valueText } from './function-labs.js';
import { boardPage, whichPage } from './shared.js';
import { BEHAVIOR_TOOLS, FUNCTION_BEHAVIOR } from '../data/function-behavior-boards.js';

const r = String.raw;
const BASE = '#/u07';
const TITLE = 'חסימות, מונוטוניות, מחזוריות וגרפים';
const box = (className, body) => R(body, 'div', { class: className });
const topic = (title, ...body) => h('section', { class: 'card' }, h('h2', {}, title), body);

function theory() {
  return h('div', {},
    topic('חסם, מקסימום ומינימום',
      box('intu', r`ניקח את הפונקציה \(f(x)=x\) על הקטע \([0,1)\). הערכים \(0.9,0.99,0.999\) הולכים ומתקרבים ל־1. הישר בגובה 1 עוצר את הגרף מלמעלה, אבל נקודת הגובה 1 איננה על הגרף.`),
      box('defn', r`על תחום \(D\), חסם עליון \(M\) מקיים \[\forall x\in D:\ f(x)\le M.\] חסם תחתון \(m\) מקיים \[\forall x\in D:\ m\le f(x).\] הפונקציה חסומה אם קיימים שני החסמים. למקסימום צריך גם קלט \(x_0\in D\) שבו \(f(x_0)=M\). למינימום צריך קלט שבו החסם התחתון מתקבל.`),
      R(r`בדוגמה, 1 הוא החסם העליון המיטבי, כלומר הסופרמום. כדי להוכיח שכל \(M<1\) נכשל, בוחרים \(x=(1+\max\{0,M\})/2\). הקלט נמצא בתחום והפלט גדול מ־ \(M\). אפס מתקבל ב־ \(x=0\), ולכן הוא גם אינפימום וגם מינימום. אם התחום היה \([0,1]\), גם המקסימום היה מתקבל.`,'p'),
      box('trap',r`ל־ \(x^2\) יש חסם עליון \(4\) על \([-2,2]\). על כל הישר הוא חסום רק מלמטה. כשמבקשים חסם, קראו קודם את התחום.`)),
    topic('מונוטוניות באמצעות השוואת פלטים',
      box('intu',r`בוחרים שתי נקודות כמו 1 ו־3 ובודקים מה הפונקציה עושה לסדר שלהן. להוכחה בוחרים שני קלטים שרירותיים. אז אותה בדיקה חלה על כל זוג בתחום.`),
      box('defn',r`לכל \(x_1<x_2\) מתוך הקבוצה הנתונה, עולה ממש פירושו \(f(x_1)<f(x_2)\), ועולה במובן הרחב פירושו \(f(x_1)\le f(x_2)\). עבור יורדת ממש ועבור יורדת במובן הרחב משתמשים ב־ \(>\) וב־ \(\ge\) בהתאמה.`),
      R(r`בדקו את הסימן של \(f(x_2)-f(x_1)\). עבור \(x^2\) פותחים את הפרש הריבועים. הגורם הראשון חיובי לפי סדר הקלטים. עבור קלטים אי־שליליים הגורם השני חיובי, ועבור קלטים אי־חיוביים הוא שלילי. כך מקבלים עלייה ממש מימין לאפס וירידה ממש משמאל לו, בלי נגזרת.`,'p'),
      M(r`x_2^2-x_1^2=(x_2-x_1)(x_2+x_1)`),
      box('trap',r`ירידה בכל אחד משני קטעי תחום מחייבת עוד בדיקה כדי להסיק ירידה בתחום המאוחד. עבור \(f(x)=1/(x+1)\), הזוג \(-2,0\) עובר בין הקטעים. הפלטים הם \(-1,1\), ולכן הירידה נכשלת בזוג הזה.`),
      R(r`מונוטוניות ממש גוררת חד־חד־ערכיות. לכל שני קלטים שונים יש סדר, ולכן מתקבל אי־שוויון ממש גם בפלטים. במונוטוניות לא ממש ייתכן קטע אופקי, ובו כמה קלטים חולקים פלט.`,'p')),
    topic('הרכבות ופונקציות לפי מקטעים',
      R(r`בהרכבה \(f(g(x))\) עוקבים אחרי האי־שוויון פעמיים. אם \(g\) יורדת ממש ו־ \(f\) עולה ממש על קבוצת הפלטים של \(g\), הראשונה הופכת את הסדר והשנייה שומרת עליו. אם שתיהן יורדות ממש, שתי ההפיכות מחזירות את הסדר המקורי. בודקים תחילה ששני הקלטים נכנסים ל־ \(g\) וששני הפלטים שלה נכנסים לקטע המונוטוניות של \(f\).`,'p'),
      M(r`x_1<x_2\ Longrightarrow\ g(x_1)>g(x_2)\ Longrightarrow\ f(g(x_1))>f(g(x_2))`),
      R(r`בפונקציה לפי מקטעים בודקים זוג קלטים בכל מקטע, ואחר כך זוג משני הצדדים. לדוגמה, בענף שמאל \(x+2\) עבור \(x<0\) כל פלט קטן מ־2. אם ענף ימין מתחיל ב־2 ועולה ממש, כל פלט ימני גדול מכל פלט שמאלי. נקודת החיבור שייכת לענף אחד בלבד לפי תנאי המקטע.`,'p')),
    topic('מחזור אפשרי ומחזור יסודי',
      box('defn',r`מחזור הוא מספר \(T>0\) שהזזה בו משמרת את תחום ההגדרה ואת ערכי הפונקציה: \[f(x+T)=f(x)\qquad(x\in D).\] מחזור יסודי הוא המחזור החיובי הקטן ביותר, אם הוא קיים.`),
      R(r`בסינוס ובקוסינוס המחזור היסודי הוא \(2\pi\). בפונקציה \(\sin(3x-1)\) זזים בקלט ב־ \(T\), והזווית זזה ב־ \(3T\). כדי לחזור למצב המקורי לכל קלט צריך להשלים סיבוב שלם. הערך החיובי הקטן ביותר מתקבל מ־ \(3T=2\pi\).`,'p'),
      box('trap',r`שוויון בנקודה אחת אינו מספיק. למשל \(\sin(0)=\sin(\pi)\), אבל ב־ \(x=\pi/2\) הזזה של \(\pi\) משנה את 1 למינוס 1. לפונקציה קבועה על הישר כל מספר חיובי הוא מחזור, ולכן אין מחזור יסודי.`)),
    topic('להזיז ולמתוח גרף בעזרת נקודה מוכרת',
      box('intu',r`הקודקוד של \(y=x^2\) מופיע כשהקלט שבתוך הריבוע הוא אפס. ב־ \((x-3)^2\) אותו קלט פנימי מתקבל ב־ \(x=3\). עקבנו אחרי אותה נקודה וגילינו שהיא זזה ימינה.`),
      R(r`אם הנקודה המקורית היא \((u,f(u))\), בפונקציה \(g(x)=a f(b(x-h))+k\) משווים את הקלט הפנימי ל־ \(u\) ומבודדים את \(x\). הכפל ב־ \(a\) פועל על הגובה. הכפל ב־ \(b\) משנה את הרוחב דרך החלוקה ב־ \(b\). ערך שלילי יוצר שיקוף בכיוון המתאים. כך אפשר להעביר נקודות עוגן בפרבולה, בערך מוחלט, בגרפי שורש, מנה, מעריכית ולוגריתם, ובגרפים טריגונומטריים.`, 'p'),
      M(r`(u,f(u))\longmapsto\left(h+\frac{u}{b},\;k+a f(u)\right)\qquad(b\ne0)`),
      box('trap',r`כפל מחוץ לפונקציה משפיע על ערכי הפלט. למשל \(2|x|\) מכפיל את גובה כל נקודה. ב־ \(|2x|\) בודקים את הקלט הפנימי כדי לגלות את יחס הרוחב. כאן שתי הנוסחאות יוצאות שוות בגלל תכונה מיוחדת של הערך המוחלט. אפשר להבחין בין הפעולות באמצעות \(2x^2\) ו־ \((2x)^2=4x^2\).`)));
}

function transformLab() {
  const shape = selector('גרף בסיס', ['פרבולה', 'ערך מוחלט', 'קוסינוס']);
  const hMove = slider('הזזה אופקית', -3, 3, 2, 0.5);
  const kMove = slider('הזזה אנכית', -2, 2, 1, 0.5);
  const aScale = slider('מקדם הגובה', -2, 2, -1, 0.5);
  const bScale = selector('מקדם הקלט', ['חצי', 'אחד', 'שתיים', 'מינוס אחד']);
  bScale.value = '1';
  const graph = svg('גרף בסיס וגרף מוזז עם נקודת עוגן'), status = h('p', { role: 'status' });
  function draw() {
    const kind = +shape.value, f = [x => x*x, Math.abs, Math.cos][kind];
    const pointInput = kind === 2 ? Math.PI / 2 : 1;
    const a = +aScale.input.value, b = [0.5, 1, 2, -1][bScale.value];
    const shift = +hMove.input.value, k = +kMove.input.value;
    const x = shift + pointInput/b, y = k + a*f(pointInput);
    const { layer, curve, line, point } = plot(graph, { left: -7, right: 7, bottom: -6, top: 6 });
    const base = curve(f);
    base.setAttribute('stroke', 'var(--dim)');
    base.setAttribute('stroke-dasharray', '5 5');
    layer.append(base, curve(x => k+a*f(b*(x-shift))),
      line(pointInput,f(pointInput),x,y,{stroke:'var(--op-bound)','stroke-dasharray':'5 4'}), point(pointInput,f(pointInput),true),point(x,y));
    status.textContent = `נקודת העוגן עברה מקלט ${valueText(pointInput)} לקלט ${valueText(x)}. הגובה החדש הוא ${valueText(y)}.`;
  }
  for (const input of [hMove.input, kMove.input, aScale.input]) input.addEventListener('input', draw);
  for (const input of [shape, bScale]) input.addEventListener('change', draw);
  draw();
  return card('transforms', 'טרנספורמציות של גרפים',
    R('הגרף המקווקו הוא הגרף המקורי. שנו מקדם אחד בכל פעם ועקבו אחרי אותה נקודת עוגן.', 'p'),
    M(r`g(x)=a f(b(x-h))+k`), shape, hMove.el, kMove.el, aScale.el, h('label', {}, 'מקדם הקלט ', bScale), graph, status);
}

function boundsLab() {
  const end = selector('בחרו את הקצה הימני של התחום', ['פתוח', 'סגור']);
  const guide = slider('גובה החסם המוצע', 0, 1.5, 1, 0.05);
  const graph = svg('חסם נייד ומקסימום בתחום פתוח וסגור'), status = h('p',{role:'status'});
  function draw() {
    const M = +guide.input.value, closed = end.value === '1';
    const { layer, line, point } = plot(graph,{left:-0.2,right:1.4,bottom:-0.1,top:1.6});
    layer.append(line(0,0,1,1,{stroke:'var(--acc)','stroke-width':3}),point(0,0),point(1,1,!closed),
      line(-0.2,M,1.4,M,{stroke:'var(--op-bound)','stroke-width':2,'stroke-dasharray':'6 4'}));
    if (M < 1) layer.append(point((M+1)/2,(M+1)/2));
    status.textContent = M < 1 ? `הקו נמוך מדי. בקלט ${valueText((M+1)/2)} הפלט נמצא מעליו.` :
      M > 1 ? 'זה חסם עליון. אפשר להנמיך אותו עד 1.' : closed ? 'זה חסם מיטבי ומקסימום, כי קצה התחום כלול.' : 'זה חסם מיטבי. הקצה פתוח, ולכן אין מקסימום.';
  }
  end.addEventListener('change', draw);
  guide.input.addEventListener('input', draw);
  draw();
  return card('moving-bounds', 'חסם נייד ומקסימום', M(r`f(x)=x`), h('label',{},'קצה ימני ',end), guide.el, graph, status);
}

function compositionLab() {
  const inner = selector('כיוון הפונקציה הפנימית', ['עולה', 'יורדת']);
  const outer = selector('כיוון הפונקציה החיצונית', ['עולה', 'יורדת']);
  inner.value = '1';
  const graph = svg('סדר פלטים בהרכבת פונקציות'), report = h('div', { role: 'status' });
  function draw() {
    const i = inner.value === '0' ? 1 : -1, o = outer.value === '0' ? 1 : -1;
    const x1 = 0, x2 = 2, g = x => 1+i*x, f = y => o*y-1;
    const { layer, curve, point } = plot(graph, {left:-3,right:3,bottom:-5,top:5});
    layer.append(curve(x => f(g(x))), point(x1, f(g(x1)), true), point(x2, f(g(x2))));
    report.replaceChildren(M(r`0<2\quad\longmapsto\quad ${g(x1)}${i>0?'<':'>'}${g(x2)}\quad\longmapsto\quad ${f(g(x1))}${i*o>0?'<':'>'}${f(g(x2))}`),
      h('p',{},`האי־שוויון התהפך ${Number(i<0)+Number(o<0)} פעמים. ההרכבה ${i*o>0?'עולה ממש':'יורדת ממש'}.`));
  }
  inner.addEventListener('change', draw);
  outer.addEventListener('change', draw);
  draw();
  return card('direction-composition', 'מי הופכת את סדר הקלטים?', h('label', {}, 'פנימית ', inner),
    h('label', {}, 'חיצונית ', outer), graph, report);
}

const tabs = [['summary','סיכום'],['theory','תיאוריה'],['board','לוח חי'],['which','איזה כלי?'],['labs','מעבדות']];

export function page(app, tab, arg) {
  const section = tab === 'theory' ? theory() : tab === 'labs' ? h('div', {}, transformLab(), boundsLab(), compositionLab()) :
    tab === 'board' ? boardPage(FUNCTION_BEHAVIOR, `${BASE}/board`, arg, 'לפני הפעולה הבאה בדקו איזה תנאי על התחום משפיע על הבחירה.') :
    tab === 'which' ? whichPage(BEHAVIOR_TOOLS, `${BASE}/which`, arg) :
    h('div', {},
      topic('איך ניגשים לחקירת תכונות',
        h('ol', {},
          h('li', {}, 'כתבו את קבוצת הקלטים שעליה נשאלתם. לקצה כלול יש השפעה על מקסימום ועל השוואה בין מקטעים.'),
          h('li', {}, 'לחסמים חפשו טווח ידוע, סימן של שבר או ריבוע. בדקו האם החסם מתקבל או רק מתקרבים אליו.'),
          h('li', {}, 'למונוטוניות השוו שני קלטים שרירותיים. בהפרש שברים, קבעו את סימן המכנה לפני הסקת הסימן של הפלט.'),
          h('li', {}, 'למחזור התאימו את שינוי הקלט לשינוי הזווית. לטרנספורמציה עקבו אחרי נקודה מוכרת.')),
        h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `${BASE}/theory` }, 'לתיאוריה ולדוגמאות'), h('a', { class: 'btn', href: `${BASE}/labs` }, 'למעבדות'))));
  app.append(h('h1', {}, TITLE), tabsNav(BASE, tabs, tab || 'summary'), section);
  return 'יחידה 07 · ' + (tabs.find(([key]) => key === tab)?.[1] || 'סיכום');
}
