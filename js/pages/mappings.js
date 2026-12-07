import { h, R, tabsNav } from '../ui.js';
import { boardPage, whichPage } from './shared.js';
import { MAPPING_TOOLS } from '../data/fn-trainer.js';
import { FN_INJECTIVE } from '../data/fn-injective.js';
import { FN_EXTENSIONS } from '../data/fn-mappings-boards.js';
import { horizontalLab, ontoLab, personalAlgebra } from './mapping-labs.js';
import { compositionPage } from './composition.js';
import { inversePage } from './inverse.js';
import { mappingExtensions, machinesLab, inverseLab, parityLab } from './mapping-extensions.js';

const r = String.raw;
const title = text => h('h2', {}, text);
const box = (kind, text) => R(text, 'div', {class:kind});

export function injectiveTheory() {
  return h('div', {},
    title('בודקים אם שני קלטים חולקים פלט'),
    box('intu', r`ב־ \(f(x)=x^2+5\), הקלטים \(1\) וגם \(-1\) נותנים 6. לכל קלט פלט יחיד, אבל לפלט 6 יש שני מקורות. בשביל חד־חד־ערכיות בודקים כמה <b>מקורות</b> יש לכל פלט.`),
    box('defn',r`פונקציה \(f:X\to Y\) חד־חד־ערכית אם לכל \(x_1,x_2\in X\) מתקיים \[f(x_1)=f(x_2)\Longrightarrow x_1=x_2.\] באותה מידה אפשר להוכיח \[x_1\ne x_2\Longrightarrow f(x_1)\ne f(x_2).\] שני הניסוחים שקולים לפי הנגדי. ההיסק מקלטים שווים לפלטים שווים נכון לכל פונקציה.`),
    title('דרך ראשונה: משווים פלטים'),
    R(r`למשל ב־ \(f(x)=3x-7\), מתחילים מהשוויון \(3x_1-7=3x_2-7\). מוסיפים שבע לשני האגפים. אחר כך מחלקים ב־3, המקדם השונה מאפס של כל קלט, ומקבלים \(x_1=x_2\). הקלטים היו שרירותיים, ולכן המהלך עובד לכל זוג אפשרי.`,'p'),
    title('דרך שנייה: מעבירים את הפרש השכנים לפונקציות'),
    R(r`בסדרה משווים בין \(a_{n+1}\) לבין \(a_n\), כי אפשר להגיע לכל אינדקס דרך צעדים של אחת. בתחום ממשי אין ״קלט הבא״, ולכן בוחרים כל זוג עם \(x_2>x_1\). אם \[f(x_2)-f(x_1)>0\] לכל זוג כזה, הפונקציה עולה ממש. אם תמיד שלילי, היא יורדת ממש. בשני המקרים פלטים של קלטים שונים שונים, ולכן זו דרך מספיקה להוכיח חד־חד־ערכיות.`,'p'),
    box('trap',r`מונוטוניות ממש אינה תנאי הכרחי. למשל על \(X=\{1,2,3\}\), הפלטים לפי הסדר יכולים להיות \(2,1,3\). הפונקציה חד־חד־ערכית כי אין פלט חוזר, אבל היא משנה כיוון.`),
    title('דרך שלישית: מחפשים זוג שמפריך'),
    R(r`כדי להפריך, בודקים דוגמה אחת עם קלטים שונים וחוקיים ופלט שווה. לדוגמה, \(x^3-x=x(x-1)(x+1)\), ולכן אפס ואחת הם שני מקורות שונים לאפס. לעומת זאת, כמה דוגמאות עם פלטים שונים אינן מכסות את כל הזוגות האפשריים.`,'p'),
    box('trap',r`ב־ \(f(x)=x^2+4x\) על \([-2,\infty)\), הפרש ערכים מכיל את הגורם \(x_1+x_2+4\). הגורם מאפס רק כאשר \(x_1=x_2=-2\), כי \(x_1+2\) וגם \(x_2+2\) אי־שליליים. זה אותו קלט פעמיים, ולכן אין כאן דוגמה נגדית.`),
    R(r`קו אופקי קובע פלט. לכל גובה לכל היותר נקודת חיתוך אחת פירושו חד־חד־ערכיות. קו אנכי, לעומת זאת, קובע קלט ובודק את עצם הגדרת הפונקציה.`,'p'));
}

export function ontoTheory() {
  return h('div', {},
    h('p',{class:'note'},'נקודת ההמשך שלי'),
    title('פונקציה על: כל פלט ביעד מקבל מקור'),
    box('defn',r`\(f:X\to Y\) היא על אם \(\operatorname{Im}f=Y\). \[\forall y\in Y\;\exists x\in X:\quad f(x)=y.\] בוחרים פלט שרירותי ביעד, ואז מחפשים לו קלט חוקי.`),
    R(r`חד־חד־ערכיות מבקשת לכל היותר מקור אחד. על מבקשת לפחות מקור אחד. אם שתיהן מתקיימות, לכל פלט ביעד יש בדיוק מקור אחד.`,'p'),
    box('intu',r`הריבוע על \(\mathbb R\) נותן רק פלטים אי־שליליים. אם \(Y=\mathbb R\), הפלט \(-1\) חסר. אם משנים את היעד ל־ \([0,\infty)\), לכל פלט ביעד יש הקלט \(x=\sqrt y\), ולכן הפונקציה על. תחום ההגדרה נשאר \(\mathbb R\), ולכן \(1\) וגם \(-1\) ממשיכים לתת אותו פלט.`));
}

const TABS = [['summary','חד־חד־ערכיות'],['onto','פונקציה על'],['extensions','זוגיות, הרכבה והופכית'],['compose','הרכבת פונקציות'],['inverse','פונקציה הפוכה'],['board','לוח חי'],['which','איזה כלי?'],['lab','מעבדות'],['algebra','אלגברה אישית']];

export function page(app, tab, arg) {
  const current=TABS.some(([key])=>key===tab)?tab:'summary';
  app.append(h('div',{class:'note'},'יחידה 06'),h('h1',{},'חד־חד־ערכיות ופונקציה על'),tabsNav('#/u06',TABS,current));
  const parts={summary:injectiveTheory,onto:()=>h('div',{},ontoTheory(),ontoLab()),which:()=>whichPage(MAPPING_TOOLS,'#/u06/which',arg),
    extensions:mappingExtensions,compose:()=>compositionPage(arg),inverse:()=>inversePage(arg),lab:()=>h('div',{},horizontalLab(),ontoLab(),parityLab(),machinesLab(),inverseLab()),algebra:personalAlgebra,
    board:()=>boardPage([...FN_INJECTIVE,...FN_EXTENSIONS],'#/u06/board',arg,'זהו תחילה איזו טענה צריך להוכיח ועל איזה תחום. ״נסה לבד״ מציג שאלת חשיבה בכל צעד.')};
  app.append(parts[current]());
  return 'יחידה 06 · '+TABS.find(([key])=>key===current)[1];
}
