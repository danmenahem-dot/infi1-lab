import { h, s, R, M, ltr } from '../ui.js';
import { eulerPoint, sandwichPoints } from '../data/seq-limit-labs.js';

const r = String.raw;
const fmt = value => ltr(+value.toPrecision(6));
function slider(label, min, max, step, initial, update) {
  const value = h('output', { class: 'val' }, fmt(initial));
  const input = h('input', { type: 'range', min, max, step, value: initial, 'aria-label': label,
    oninput: () => { value.textContent = fmt(+input.value); update(+input.value); } });
  return h('label', { class: 'slider' }, h('span', {}, label), input, value);
}

export function sandwichLab() {
  let end = 20, center = 2, amplitude = 2, shrinking = true;
  const svg = s('svg', { class: 'viz', viewBox: '0 0 560 280', role: 'img', 'aria-label': 'נקודות סדרה ושתי מעטפות' });
  const fullFormula = h('div'), report = h('p', { role: 'status' });
  const toggle = h('input', { type: 'checkbox', checked: true, onchange: () => { shrinking = toggle.checked; draw(); } });
  function draw() {
    const points = sandwichPoints(end, center, amplitude, shrinking);
    const X = n => 42 + (n-1)/(end-1)*480;
    const Y = v => 130-(v-center)*95/amplitude;
    const polyline = (which, color) => s('polyline', {
      points: points.map(p => X(p.n)+','+Y(p[which])).join(' '),
      fill: 'none', stroke: color, 'stroke-width': 2,
    });
    const ceiling = polyline('high', 'var(--acc)'), floor = polyline('low','var(--bad)');
    svg.replaceChildren(
      s('line', { x1: 42, y1: 130, x2: 522, y2: 130, stroke: 'var(--dim)', 'stroke-dasharray': '4 4' }),
      floor, ceiling,
      ...points.map(p => s('circle', { cx: X(p.n), cy: Y(p.value), r: p.n === end ? 5 : 3, fill: 'var(--ok)' })),
      ...[1,end].map(n => s('text', { x: X(n), y: 262, 'text-anchor': 'middle', fill: 'var(--dim)' }, ltr(n))));
    const radius = shrinking ? r`\frac An` : 'A';
    fullFormula.replaceChildren(M(r`L-${radius}\le L+(-1)^n${radius}\le L+${radius}`));
    const p = points.at(-1);
    report.replaceChildren('באינדקס ', fmt(end), ' הטווח הוא בין ', fmt(p.low), ' ובין ', fmt(p.high),
      '. רוחבו ', fmt(p.high-p.low), shrinking ? '. המרווח מצטמצם.' : '. רוחב הטווח נשאר קבוע, והקצוות אינם נפגשים.');
  }
  draw();
  return h('section', { 'data-seq-lab': 'sandwich' }, h('h2', {}, 'מעטפת הסנדוויץ׳'),
    R(r`בחרו מרכז \(L\) ועוצמת תנודה \(A\). הגדילו את האינדקס האחרון ובדקו איך הרוחב משתנה. לאחר מכן נסו להשאיר את החסמים קבועים ולראות איזה תנאי של המשפט חסר.`, 'p'),
    slider('אינדקס אחרון', 4, 60, 1, end, v => { end=v; draw(); }),
    slider('מרכז', -3, 3, 0.5, center, v => { center=v; draw(); }),
    slider('עוצמת תנודה', 0.5, 4, 0.5, amplitude, v => { amplitude=v; draw(); }),
    h('label', { class: 'row' }, toggle, 'מעטפת מתכווצת'),
    fullFormula, svg, report,
    h('p', { class: 'note' }, 'כחול: חסם עליון. אדום: חסם תחתון. הנקודות מסמנות את איברי הסדרה.'));
}

export function eulerLab() {
  let n = 20, c = 2, d = 1;
  const report = h('div', { class: 'card', role: 'status' });
  function draw() {
    const p = eulerPoint(n,c,d);
    const line = (title, value) => h('p', {}, title + ' ', fmt(value));
    report.replaceChildren(
      line('התוספת לאחת', p.u), line('הבסיס', p.base), line('המעריך', p.v),
      line('מכפלת התוספת והמעריך', p.product),
      line('ערך הביטוי באינדקס שנבחר', p.value),
      line('הגבול הצפוי', p.target),
      line('מרחק מהגבול הצפוי', Math.abs(p.value-p.target)));
  }
  draw();
  return h('section', { 'data-seq-lab': 'euler' }, h('h2', {}, 'מכפלה קטנה ומעריך גדל'),
    R(r`קבעו את שני הקבועים ושנו את האינדקס. הבסיס מתקרב לאחת, ומכפלת התוספת במעריך נשארת קבועה. נסו סימן שלילי בתוספת או מעריך קבוע אפס.`, 'p'),
    M(r`\left(1+\frac cn\right)^{dn}\longrightarrow e^{cd}\qquad(n\to\infty)`),
    slider('אינדקס', 10, 200, 1, n, v => { n=v; draw(); }),
    slider('מקדם התוספת', -5, 5, 0.5, c, v => { c=v; draw(); }),
    slider('מקדם המעריך', -2, 2, 0.25, d, v => { d=v; draw(); }),
    report,
    R(r`<b>ניסוי השוואה</b> בחרו \(c=2\) וגם \(d=1\). אחר כך החליפו ביניהם. מה משתנה בערך הנוכחי, ומה נשאר זהה בגבול?`, 'p'));
}
