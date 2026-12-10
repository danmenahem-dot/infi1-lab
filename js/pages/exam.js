/* מבחני אימון מקוריים (לא בחינות רשמיות). פותרים בלי לראות את הדרך, ורק בסוף נפתחים הפתרון וניתוח הטעויות. */
import { h, R, store } from '../ui.js';

const r = String.raw;

// כל תשובה נבדקה: חישוב מספרי, הצבה חוזרת או בדיקה על רשת נקודות (ראה tools/verify.mjs לסדרות).
export const EXAMS = [
  {
    id: 'seq', title: 'מבחן אימון א: סדרות וגבולות', units: 'יחידות 03–04', minutes: 60,
    qs: [
      { pts: 20, task: r`חשבו את \(\displaystyle\lim_{n\to\infty}\frac{3n^2-n+2}{5n^2+4}\).`,
        sol: r`מחלקים מונה ומכנה ב־ \(n^2\), החזקה הגבוהה במכנה: \[\frac{3n^2-n+2}{5n^2+4}=\frac{3-\frac1n+\frac2{n^2}}{5+\frac4{n^2}}\longrightarrow\frac{3-0+0}{5+0}=\frac35.\] מותר לחשב את הגבול כמנה של גבולות, כי גבול המכנה הוא \(5\ne0\).`,
        traps: r`לחלק רק את המונה; לכתוב \(\frac\infty\infty=1\); לשכוח לבדוק שגבול המכנה שונה מאפס.` },
      { pts: 25, task: r`חשבו את \(\displaystyle\lim_{n\to\infty}\left(\sqrt{n^2+4n}-n\right)\).`,
        sol: r`צורת \(\infty-\infty\). כופלים ומחלקים בצמוד, שהוא חיובי: \[\sqrt{n^2+4n}-n=\frac{(n^2+4n)-n^2}{\sqrt{n^2+4n}+n}=\frac{4n}{\sqrt{n^2+4n}+n}=\frac{4}{\sqrt{1+\frac4n}+1}\longrightarrow\frac4{1+1}=2.\] בשלב האחרון חילקנו ב־ \(n\), ובתוך השורש זה חילוק ב־ \(n^2\), כי \(n>0\).`,
        traps: r`לטעון ש־ \(\sqrt{n^2+4n}-n\to0\) כי ״שני האיברים שקולים״; להוציא \(n\) מהשורש בלי לחלק את \(4n\) ב־ \(n^2\).` },
      { pts: 25, task: r`הוכיחו לפי ההגדרה ש־ \(\displaystyle\lim_{n\to\infty}\frac{2n+1}{n+3}=2\).`,
        sol: r`יהי \(\varepsilon>0\). מחשבים: \[\left|\frac{2n+1}{n+3}-2\right|=\left|\frac{2n+1-2n-6}{n+3}\right|=\frac5{n+3}<\frac5n.\] מספיק \(\frac5n<\varepsilon\), כלומר \(n>\frac5\varepsilon\). נבחר \(N=\left\lfloor\frac5\varepsilon\right\rfloor+1\). לכל \(n>N\) מתקיים \(n>\frac5\varepsilon\), ולכן \(\left|\frac{2n+1}{n+3}-2\right|<\frac5n<\varepsilon\).`,
        traps: r`לבחור \(N\) לפני ש־ \(\varepsilon\) נתון; להקטין במקום להגדיל (\(\frac5{n+3}>\frac5{n+10}\) לא עוזר); לבחור \(N=\frac5\varepsilon\) שאינו טבעי.` },
      { pts: 30, task: r`נתונה \(a_1=1,\ a_{n+1}=\sqrt{2+a_n}\). הוכיחו שהסדרה מתכנסת ומצאו את גבולה.`,
        sol: r`<b>חסם.</b> באינדוקציה \(1\le a_n<2\): \(a_1=1\), ואם \(1\le a_n<2\) אז \(\sqrt3\le a_{n+1}=\sqrt{2+a_n}<\sqrt4=2\).<br><b>עלייה.</b> \[a_{n+1}-a_n=\frac{(2+a_n)-a_n^2}{\sqrt{2+a_n}+a_n}=\frac{(2-a_n)(1+a_n)}{\sqrt{2+a_n}+a_n}>0,\] כי \(a_n<2\) והמכנה חיובי.<br><b>גבול.</b> עולה וחסומה מלעיל, ולכן מתכנסת ל־ \(L\), ו־ \(L\ge a_1=1\). מעלים בריבוע את כלל הנסיגה: \(a_{n+1}^2=2+a_n\). לפי אריתמטיקה של גבולות \(L^2=2+L\), כלומר \((L-2)(L+1)=0\). מכיוון ש־ \(L\ge1\), הגבול הוא \(L=2\).`,
        traps: r`לפתור \(L=\sqrt{2+L}\) לפני שהוכחנו שהגבול קיים; לא לפסול את \(L=-1\); להוכיח עלייה בלי החסם.` },
    ],
  },
  {
    id: 'fn', title: 'מבחן אימון ב: יסודות ופונקציות', units: 'יחידות 01, 05–06', minutes: 60,
    qs: [
      { pts: 20, task: r`הוכיחו באינדוקציה: \(1+3+5+\dots+(2n-1)=n^2\) לכל \(n\ge1\).`,
        sol: r`<b>בסיס.</b> \(n=1\): \(1=1^2\).<br><b>הנחה.</b> \(1+3+\dots+(2k-1)=k^2\).<br><b>צעד.</b> \[1+3+\dots+(2k-1)+(2k+1)=k^2+2k+1=(k+1)^2.\] השתמשנו בהנחה על \(k\) המחוברים הראשונים, וזה בדיוק המקרה \(n=k+1\).`,
        traps: r`להניח את מה שרוצים להוכיח עבור \(k+1\); לשכוח את האיבר האחרון \(2(k+1)-1=2k+1\).` },
      { pts: 25, task: r`פתרו את אי־השוויון \(|2x-3|<x+1\).`,
        sol: r`\(|A|<B\) שקול ל־ \(-B<A<B\) (ואם \(B\le0\) אין פתרון, וזה נבלע בתנאים). לכן \[-(x+1)<2x-3<x+1.\] מהשמאלי: \(3x>2\), כלומר \(x>\frac23\). מהימני: \(x<4\). הפתרון: \(\left(\frac23,4\right)\). בדיקה: \(x=1\) נותן \(1<2\), ו־ \(x=4\) נותן \(5<5\), שקר, ולכן הקצה פתוח.`,
        traps: r`לפתור רק \(2x-3<x+1\); להפוך כיוון בלי לכפול בשלילי; לסגור את הקצה \(x=4\).` },
      { pts: 25, task: r`מצאו את תחום ההגדרה של \(f(x)=\sqrt{\dfrac{x-1}{x+2}}\).`,
        sol: r`צריך \(x\ne-2\) ו־ \(\frac{x-1}{x+2}\ge0\). טבלת סימנים עם הנקודות \(-2\) ו־ \(1\): בקטע \(x<-2\) שני הגורמים שליליים והמנה חיובית; ב־ \(-2<x<1\) המנה שלילית; ב־ \(x\ge1\) המנה אי־שלילית (ואפס ב־ \(x=1\)). \[D_f=(-\infty,-2)\cup[1,\infty).\]`,
        traps: r`לכפול במכנה בלי לדעת את סימנו; לכלול את \(-2\); לפספס את \(x=1\), שבו השורש הוא \(\sqrt0=0\).` },
      { pts: 30, task: r`נתונה \(f(x)=\dfrac{2x+1}{x-3}\) עבור \(x\ne3\). הוכיחו ש־ \(f\) חד־חד־ערכית, מצאו את התמונה ואת ההופכית.`,
        sol: r`<b>חח״ע.</b> נניח \(f(x_1)=f(x_2)\). כפל בהצלבה (המכנים שונים מאפס): \((2x_1+1)(x_2-3)=(2x_2+1)(x_1-3)\). פתיחה: \(2x_1x_2-6x_1+x_2-3=2x_1x_2-6x_2+x_1-3\), ולכן \(-7x_1=-7x_2\) ו־ \(x_1=x_2\).<br><b>תמונה.</b> פותרים \(y=\frac{2x+1}{x-3}\): \(yx-3y=2x+1\), ולכן \(x(y-2)=3y+1\). עבור \(y=2\) מתקבל \(0=7\), אין פתרון. עבור \(y\ne2\): \(x=\frac{3y+1}{y-2}\), ובודקים שזה קלט חוקי: \(\frac{3y+1}{y-2}=3\) נותן \(3y+1=3y-6\), סתירה, ולכן \(x\ne3\). התמונה: \(\mathbb R\setminus\{2\}\).<br><b>הופכית.</b> \(f^{-1}:\mathbb R\setminus\{2\}\to\mathbb R\setminus\{3\}\) עם הנוסחה \(f^{-1}(y)=\frac{3y+1}{y-2}\).`,
        traps: r`לחלק ב־ \(y-2\) בלי לטפל במקרה \(y=2\); לשכוח לבדוק שהקלט שנמצא שונה מ־3; לכתוב את ההופכית בלי תחום.` },
    ],
  },
];

function examCard(ex) {
  const key = 'exam-' + ex.id, saved = store.get(key, {});
  const sols = [], marks = [];
  const score = h('p', { role: 'status', class: 'note' });
  const total = () => ex.qs.reduce((s, q, i) => s + (marks[i]?.checked ? q.pts : 0), 0);
  const upd = () => { score.textContent = `הניקוד שסימנתם: ${total()} מתוך 100.`; store.set(key, { done: true, ok: marks.map(m => m.checked) }); };
  const qs = ex.qs.map((q, i) => {
    const sol = h('div', { hidden: !saved.done }, R(`<b>פתרון</b>${q.sol}`, 'div', { class: 'thm' }), R(`<b>טעויות נפוצות</b>${q.traps}`, 'div', { class: 'trap' }));
    const m = h('input', { type: 'checkbox', onchange: upd }); m.checked = !!saved.ok?.[i];
    sols.push(sol); marks.push(m);
    return h('div', { class: 'sheet' }, h('span', { class: 'qnum' }, `שאלה ${i + 1} (${q.pts} נק׳).`), R(q.task, 'span', { class: 'task' }),
      h('div', { hidden: !saved.done, class: 'row' }, h('label', {}, m, ' פתרתי נכון ובשלמות')));
  });
  const finish = h('button', { type: 'button', class: 'btn primary', hidden: !!saved.done, onclick() {
    finish.hidden = true; sols.forEach(s => s.hidden = false); qs.forEach(q => q.querySelector('.row').hidden = false); upd();
  } }, 'סיימתי: הצג פתרונות וניתוח טעויות');
  const again = h('button', { type: 'button', class: 'btn', onclick() { store.set(key, {}); location.reload(); } }, 'התחלה מחדש');
  if (saved.done) score.textContent = `הניקוד שסימנתם: ${total()} מתוך 100.`;
  return h('section', { class: 'card', id: ex.id }, h('h2', {}, ex.title),
    h('p', { class: 'note' }, `${ex.units} · ${ex.minutes} דקות · פתרו על דף, בלי רמזים. הפתרונות נפתחים רק בסוף.`),
    qs.map((q, i) => [q, sols[i]]), h('div', { class: 'row' }, finish, again), score);
}

export function page(app) {
  app.append(h('h1', {}, 'מבחן'),
    R('מבחני אימון מקוריים, לא בחינות רשמיות של הקורס. במצב מבחן אין רמזים ואין דרך: פותרים על דף, ורק בסיום נפתחים הפתרון המלא וניתוח הטעויות. מסמנים לבד אילו שאלות נפתרו נכון ובשלמות; הסימון נשמר רק בדפדפן הזה.', 'p'),
    EXAMS.map(examCard));
  return 'מבחן';
}
