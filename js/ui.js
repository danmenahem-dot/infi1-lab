/* רכיבי ממשק משותפים: DOM, נוסחאות (KaTeX), רמזים, משוב ואחסון מקומי. */
const testMode = /[?&]test=1/.test(location.search);
// append/prepend של הדפדפן הופכים מערך ל־"[object …]" ו־null ל־"null". כאן הם משוטחים ומדלגים על ריק.
for (const fn of ['append', 'prepend']) {
  const orig = Element.prototype[fn];
  Element.prototype[fn] = function (...kids) { return orig.apply(this, kids.flat(Infinity).filter(k => k != null && k !== false)); };
}

function build(node, props, kids) {
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'html') node.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}
export const h = (tag, props, ...kids) => build(document.createElement(tag), props, kids);
export const s = (tag, props, ...kids) => build(document.createElementNS('http://www.w3.org/2000/svg', tag), props, kids);

/* ---------- נוסחאות ----------
   \k{id}{...}  מסמן איבר שעובר בין שורות בלוח החי (אנימציה וסימוני עט)
   \op{kind}{...} צובע לפי סוג הפעולה */
const KOPT = {
  throwOnError: false, strict: 'ignore',
  trust: c => c.command === '\\htmlClass' || c.command === '\\htmlData',
  macros: { '\\k': '\\htmlData{k=#1}{#2}', '\\op': '\\htmlClass{op-#1}{#2}' },
};
export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function tex(t, display) {
  if (!window.katex) return `<span class="ltr">${esc(t)}</span>`;
  const out = window.katex.renderToString(t, Object.assign({ displayMode: !!display }, KOPT));
  return display ? out : `<bdi dir="ltr" class="ltr">${out}</bdi>`;   // נוסחה בתוך טקסט עברי: בידוד כיוון
}
// טקסט עברי עם נוסחאות \( \) ו־\[ \]
export function rich(str) {
  // סימן פיסוק שצמוד לנוסחה נשאר איתה באותה שורה (.nobr), והנוסחה עצמה עדיין נשברת כרגיל
  return String(str).replace(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)([.,:;?!]+)?/g, (m, d, i, p) =>
    d != null ? `<div class="eq">${tex(d, true)}</div>` : p ? `<span class="nobr">${tex(i)}${p}</span>` : tex(i));
}
// מספר או ביטוי מספרי מחוץ ל־KaTeX (סליידרים, טבלאות, טקסט ב־SVG): מינוס אמיתי ובידוד LTR, כדי שהמינוס לא יקפוץ לצד הלא נכון בהקשר RTL
export const ltr = v => `\u2066${String(v).replace(/-/g, '−')}\u2069`;
// ניסוח תרגיל: שברים בגודל מלא (\dfrac) כדי שיהיו קריאים גם בטלפון
export const richTask = t => rich(String(t).replace(/\\frac(?=[{\d\s])/g, '\\dfrac'));
export const R =(html, tag = 'div', props = {}) => h(tag, Object.assign({ html: rich(html) }, props));
export const M = t => h('div', { class: 'eq', html: tex(t, true) });
// טקסט לקריינות: בלי נוסחאות
export const plain = str => String(str).replace(/\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/* ---------- רמזים ומשוב ---------- */
export function hintLadder(hints, opts = {}) {
  let n = 0;
  const list = h('ol', { class: 'hints' });
  const btn = h('button', {
    type: 'button', class: 'btn', onclick() {
      if (n >= hints.length) return;
      list.append(h('li', { html: rich(hints[n]) })); n++; sync(); opts.onLevel && opts.onLevel(n);
    },
  });
  function sync() { btn.disabled = n >= hints.length; btn.textContent = n >= hints.length ? 'אין עוד רמזים' : `רמז ${n + 1} מתוך ${hints.length}`; }
  sync();
  return { el: h('div', {}, btn, list), get level() { return n; } };
}
export function feedback() {
  const el = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
  const set = c => t => { el.className = 'feedback ' + c; el.innerHTML = rich(t); };
  return { el, ok: set('ok'), no: set('no'), info: set('info'), clear() { el.className = 'feedback'; el.innerHTML = ''; } };
}

/* ---------- אחסון מקומי בלבד ---------- */
const PFX = 'infilab.';
export const store = {
  get(k, d) { if (testMode) return d; try { const v = localStorage.getItem(PFX + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { if (testMode) return; try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch { /* אחסון חסום */ } },
};
export function logMistake(entry) {
  const arr = store.get('mistakes', []);
  arr.push(Object.assign({ t: new Date().toISOString() }, entry));
  store.set('mistakes', arr.slice(-300));
}
export function tabsNav(base, tabs, cur) {
  const nav = h('nav', { class: 'tabs', 'aria-label': 'חלקי הנושא' }, tabs.map(([id, t]) => h('a', { href: `${base}/${id}`, 'aria-current': cur === id ? 'page' : null }, t)));
  requestAnimationFrame(() => nav.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }));   // בטלפון הטאב הנוכחי נשאר בטווח הראייה
  return nav;
}
