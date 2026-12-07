/* ניתוב #/…, מסך בית, אזורים, ערכת נושא וגודל גופן. */
import { h, R, rich, store } from './ui.js';
import * as seq from './pages/seq-limit.js';
import * as found from './pages/found.js';
import * as sequences from './pages/sequences.js';
import * as frac from './pages/fractions.js';
import * as skills from './pages/algebra-skills.js';
import * as defs from './pages/defs.js';
import * as functions from './pages/functions.js';
import * as mappings from './pages/mappings.js';
import * as behavior from './pages/function-behavior.js';
import * as fnLimits from './pages/function-limits.js';
import * as continuity from './pages/continuity.js';
import * as derivatives from './pages/derivatives.js';
import * as theorems from './pages/theorems.js';
import * as investigation from './pages/investigation.js';
import { FOUNDATIONS } from './data/found-boards.js';
import { SEQUENCE_BOARDS } from './data/sequence-boards.js';
import { LIMIT_BANK } from './data/seq-limits.js';
import { DEF_BOARDS } from './data/def-boards.js';
import { FN_DOMAIN } from './data/fn-domain-boards.js';
import { FN_IMAGE } from './data/fn-image-boards.js';
import { FN_INJECTIVE } from './data/fn-injective.js';
import { FN_EXTENSIONS } from './data/fn-mappings-boards.js';
import { FUNCTION_BEHAVIOR } from './data/function-behavior-boards.js';
import { FUNCTION_LIMITS } from './data/function-limit-boards.js';
import { CONTINUITY } from './data/continuity-boards.js';
import { DERIVATIVES } from './data/derivative-boards.js';
import { THEOREMS } from './data/theorem-boards.js';
import { INVESTIGATION } from './data/investigation-boards.js';

if (window.MathfieldElement) window.MathfieldElement.soundsDirectory = null;   // בלי צלילי מקלדת

const app = document.getElementById('app'), crumbs = document.getElementById('crumbs');

// חלוקה פדגוגית לאתר (חלק ב, סעיף 4). href = יחידה שכבר נבנתה
const UNITS = [
  ['01', 'יסודות מתמטיים ואינדוקציה', '#/u01/summary', FOUNDATIONS.length, 16, 'תיאוריה, ארגז כלים, לוח חי, מאמן ומעבדות'],
  ['02', 'סדרות, חסימות ומונוטוניות', '#/u02/summary', SEQUENCE_BOARDS.length, 16, 'תיאוריה, ארגז כלים, לוח חי ומעבדות'],
  ['03', 'חישובי גבולות של סדרות', '#/u03/summary', LIMIT_BANK.length, 18, 'תיאוריה, לוח חי, מאמן ומעבדות ε–N, סנדוויץ׳ ואוילר'],
  ['04', 'הוכחות גבול וסדרות רקורסיביות', '#/u04/summary', DEF_BOARDS.length, 16, 'תיאוריה, ארגז כלים, לוח חי, מאמן ומעבדות ε–N וקורי עכביש'],
  ['05', 'פונקציות, תחום הגדרה ותמונה', '#/u05/summary', FN_DOMAIN.length + FN_IMAGE.length, 37, '37 לוחות, שיטת הנחש ומעבדות פונקציות'],
  ['06', 'חד־חד־ערכיות, על, זוגיות, הרכבה והופכית', '#/u06/summary', FN_INJECTIVE.length+FN_EXTENSIONS.length, 33, 'נקודת ההמשך שלי: פונקציה על'],
  ['07', 'חסימות, מונוטוניות, מחזוריות וגרפים', '#/u07/summary', FUNCTION_BEHAVIOR.length, 13, 'תיאוריה, לוח חי ומעבדות', 'בבנייה'], ['08', 'גבולות של פונקציות', '#/u08/summary', FUNCTION_LIMITS.length, 15, 'תיאוריה, לוח חי ומעבדת ε–δ', 'בבנייה'], ['09', 'רציפות ואי־רציפות', '#/u09/summary', CONTINUITY.length, 10, 'תיאוריה, לוח חי, פרמטרים וחצייה', 'בבנייה'],
  ['10', 'הגדרת הנגזרת וכללי גזירה', '#/u10/summary', DERIVATIVES.length, 14, 'תיאוריה, לוח חי, מיתר ומשיק, שרשרת', 'בבנייה'], ['11', 'משפטי החשבון הדיפרנציאלי ולופיטל', '#/u11/summary', THEOREMS.length, 12, 'תיאוריה, לוח חי, משיק מקביל למיתר, קצבי גידול', 'בבנייה'], ['12', 'חקירת פונקציות ובעיות קיצון', '#/u12/summary', INVESTIGATION.length, 14, 'תיאוריה, לוח חי, חקירה הדרגתית, f לצד הנגזרות', 'בבנייה'],
  ['13', 'אינטגרלים לא מסוימים'], ['14', 'שברים רציונליים ואינטגרציה טריגונומטרית'], ['15', 'אינטגרל מסוים ויישומים'],
];
const ALG = [
  ['מיומנויות שהתגלו כקשות: פילוג, כפל מקוצר, מינוס, השלמה לריבוע, שורש וערך מוחלט', '#/alg/skills/learn', 'מוכן'],
  ['שברים: צמצום, מכנה משותף, חילוק ושברים מורכבים', '#/alg/fractions/learn'], ['סדר פעולות וכללי סימנים'], ['פירוק לגורמים והפרש ריבועים'],
  ['פתיחת סוגריים'], ['חוקי חזקות ושורשים'], ['כפל בצמוד'], ['משוואות ריבועיות'], ['אי־שוויונים, היפוך כיוון וטבלת סימנים'], ['ערך מוחלט'],
  ['מעבדת האלגברה האישית', '#/u06/algebra'],
];

const ucard = (tag, title, href, blurb, status = href ? 'מוכן' : 'בבנייה') => h(href ? 'a' : 'div',
  { class: href ? 'ucard' : 'ucard soon', href },
  h('span', { class: status === 'מוכן' ? 'pill ready' : status === 'חלקי' ? 'pill partial' : 'pill' }, status),
  h('div', { class: 'tag' }, tag), h('h3', {}, title), blurb ? h('p', { class: 'note' }, blurb) : null);

function unitCard([n, name, href, built = 0, total, blurb, readiness]) {
  const status = readiness ?? (built === 0 ? 'בבנייה' : built >= total ? 'מוכן' : 'חלקי');
  return ucard('יחידה ' + n, name, href, blurb, status);
}

function home() {
  const last = store.get('last', null);
  app.append(
    h('h1', {}, 'מעבדת אינפי 1'),
    last && last.hash && last.hash !== '#/' ? h('div', { class: 'card' }, 'המשך מהמקום האחרון בדפדפן הזה: ', h('a', { href: last.hash }, last.title || last.hash)) : null,
    R('מורה פרטי חזותי לחשבון אינפיניטסימלי 1: מבינים כל מושג, מזהים איזה כלי מתאים, ופותרים בלוח חי שמראה כל צעד ומנמק אותו. אפשר גם לכתוב לבד את הצעד הבא ולקבל בדיקה.', 'p'),
    h('div', { class: 'row' },
      h('a', { class: 'btn primary', href: '#/u01/board/1' }, 'הלוח החי: יסודות ואינדוקציה'),
      h('a', { class: 'btn', href: '#/u03/board/1' }, 'הלוח החי: גבולות של סדרות'),
      h('a', { class: 'btn', href: '#/alg/fractions/board/1' }, 'שברים בלוח החי'),
      h('a', { class: 'btn', href: '#/u03/which' }, 'איזה כלי?'),
      h('a', { class: 'btn', href: '#/u03/eps' }, 'מעבדת ε–N')),
    h('h2', {}, 'מעבדה: יחידות הקורס'),
    h('p', { class: 'note' }, 'החלוקה ליחידות היא חלוקה פדגוגית של האתר, ואינה מספור ההרצאות הרשמי. הניווט חופשי.'),
    h('div', { class: 'grid-units' }, UNITS.map(unitCard)),
    h('h2', {}, 'אלגברה שאינפי מניח שאתה יודע'),
    h('div', { class: 'grid-units' }, ALG.slice(0, 3).map(([t, href]) => ucard('אלגברה', t, href, href ? 'הסבר ו־10 תרגילים בלוח החי' : null, 'בבנייה'))),
    h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/alg' }, 'כל נושאי האלגברה')));
}

function algZone() {
  app.append(h('h1', {}, 'אלגברה שאינפי מניח שאתה יודע'),
    R('זה אזור ליבה ולא נספח: רוב הטעויות באינפי הן טעויות אלגברה. כל נושא כאן מחובר לתרגילים שבהם הוא נדרש.', 'p'),
    h('div', { class: 'grid-units' }, ALG.map(([t, href, status]) => ucard('דרגת חשיבות קריטית', t, href, null, status || 'בבנייה'))));
}
function soon(title, text) { app.append(h('h1', {}, title), h('div', { class: 'card', html: rich(text) })); }
function mistakes() {
  const arr = store.get('mistakes', []);
  app.append(h('h1', {}, 'טעויות'),
    R('טעויות מהלוח החי במצב "נסה לבד". נשמרות רק בדפדפן הזה, ולא נשלחות לשום מקום.', 'p', { class: 'note' }),
    arr.length ? h('ul', {}, arr.slice().reverse().map(m => h('li', {}, `${new Date(m.t).toLocaleString('he-IL')} · ${m.topic} · צעד ${m.step} · ${m.kind === 'mistake' ? 'טעות מוכרת' : m.kind === 'choice' ? 'בחירה שגויה' : 'טעות אלגברית'}`))) : h('p', {}, 'עדיין אין טעויות שמורות.'),
    arr.length ? h('button', { type: 'button', class: 'btn', onclick() { store.set('mistakes', []); route(); } }, 'מחיקת היומן') : null);
}

function route() {
  const [, id, a, b, c] = location.hash.split('/');
  app.innerHTML = '';
  window.scrollTo(0, 0);
  let title = '';
  if (id === 'u01') title = found.page(app, a, b);
  else if (id === 'u02') title = sequences.page(app, a, b);
  else if (id === 'u03') title = seq.page(app, a, b);
  else if (id === 'u04') title = defs.page(app, a, b);
  else if (id === 'u05') title = functions.page(app, a, b);
  else if (id === 'u06') title = mappings.page(app, a, b);
  else if (id === 'u07') title = behavior.page(app, a, b);
  else if (id === 'u08') title = fnLimits.page(app, a, b);
  else if (id === 'u09') title = continuity.page(app, a, b);
  else if (id === 'u10') title = derivatives.page(app, a, b);
  else if (id === 'u11') title = theorems.page(app, a, b);
  else if (id === 'u12') title = investigation.page(app, a, b);
  else if (id === 'alg' && a === 'fractions') title = frac.page(app, b, c);
  else if (id === 'alg' && a === 'skills') title = skills.page(app, b, c);
  else if (id === 'alg') { algZone(); title = 'אלגברה'; }
  else if (id === 'proofs') { soon('הוכחות', 'אזור ההוכחות ייבנה בשלבים הבאים: מה נתון, מה רוצים, האינטואיציה, איך מגלים את האסטרטגיה, ההוכחה הפורמלית ולמה כל מעבר תקף.'); title = 'הוכחות'; }
  else if (id === 'exam') { soon('מבחן', 'סימולציות מבחן מקוריות ייבנו בשלבים הבאים. הן יסומנו כמבחני אימון, ולא כבחינות רשמיות.'); title = 'מבחן'; }
  else if (id === 'mistakes') { mistakes(); title = 'טעויות'; }
  else { home(); }
  crumbs.textContent = title;
  if (title) store.set('last', { hash: location.hash, title });
}
window.addEventListener('hashchange', route);

let fs = parseInt(store.get('fs', 19), 10);
const setFs = v => { fs = Math.max(15, Math.min(26, v)); document.documentElement.style.setProperty('--fs', fs + 'px'); store.set('fs', fs); };
document.getElementById('fontUp').onclick = () => setFs(fs + 2);
document.getElementById('fontDown').onclick = () => setFs(fs - 2);
let theme = store.get('theme', matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
const applyTheme = t => document.documentElement.setAttribute('data-theme', t);
applyTheme(theme);
document.getElementById('themeBtn').onclick = () => { theme = theme === 'light' ? 'dark' : 'light'; applyTheme(theme); store.set('theme', theme); };
setFs(fs);
route();
