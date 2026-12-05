import { h, R, M, ltr } from '../ui.js';
import { card, plot, selector, slider, svg, valueText } from './function-labs.js';

const r=String.raw;
const box=(className,text)=>R(text,'div',{class:className});
const topic=text=>h('h2',{},text);

export function mappingExtensions() {
  return h('div',{},
    topic('זוגיות מתחילה בתחום'),
    box('intu',r`קלטים \(2\) וגם \(-2\) הם תמונות ראי על ציר הקלט. בריבוע שניהם נותנים 4. בחזקה שלישית הם נותנים 8 ומינוס 8, בהתאמה. לפני השוואת הפלטים צריך להבטיח ששני הקלטים בכלל מותרים.`),
    box('defn',r`בכל אחד משני המצבים דורשים תחום סימטרי: \[x\in D\Longrightarrow -x\in D.\] על תחום כזה זוגיות פירושה \(f(-x)=f(x)\) לכל קלט, ואי־זוגיות פירושה \(f(-x)=-f(x)\) לכל קלט.`),
    R(r`זוגיות משקפת את הגרף סביב ציר \(y\). אי־זוגיות מחברת שתי נקודות בשיקוף דרך הראשית. לדוגמה, \(x^2\) על \([0,\infty)\) אינה זוגית לפי ההגדרה הזאת: הקלט אחת מותר, ומינוס אחת מחוץ לתחום.`,'p'),
    box('trap',r`בהצבה של \(-x\) כותבים סוגריים בכל הופעה של המשתנה. למשל \((-x)^2=x^2\). בהשוואה ל־ \(-f(x)\) המינוס החיצוני חל על הנוסחה כולה, כולל כל קבוע ושבר.`),
    topic('הרכבה: קודם הפונקציה הפנימית'),
    box('intu',r`ניקח קלט 4. אם קודם מחסירים שתיים ואחר כך מוציאים שורש, מקבלים \(\sqrt{2}\). אם קודם מוציאים שורש ואחר כך מחסירים שתיים, מקבלים אפס. סדר הפעולות משנה גם את הפלט וגם את תחום ההגדרה.`),
    box('defn',r`\[(f\circ g)(x)=f(g(x)),\qquad D_{f\circ g}=\{x\in D_g:g(x)\in D_f\}.\] התנאי הראשון מאפשר לחשב את הפונקציה הפנימית. השני מאפשר להזין את התוצאה לחיצונית.`),
    R(r`עבור \(f(x)=\sqrt{x}\) וגם \(g(x)=x-2\), ההרכבה \(f\circ g\) דורשת \(x-2\ge0\). ההרכבה \(g\circ f\) דורשת \(x\ge0\), כי מחסור שתיים לאחר הוצאת השורש מותר גם אם הפלט שלילי.`,'p'),
    topic('הופכית: פלט בחזרה אל הקלט'),
    box('defn',r`לפונקציה \(f:X\to Y\) קיימת הופכית \(f^{-1}:Y\to X\) בדיוק כאשר היא חד־חד־ערכית ועל. על מבטיחה שלכל פלט יש מקור. חד־חד־ערכיות מבטיחה שהמקור הזה יחיד. \[f^{-1}(f(x))=x,\qquad f(f^{-1}(y))=y.\]`),
    R(r`לדוגמה, ב־ \(y=3x-5\) מוסיפים חמש לשני הצדדים, ואז מחלקים בשלוש. כל \(y\) ממשי נותן קלט חוקי יחיד. מבחינה גרפית מחליפים בין הקואורדינטות, כלומר משקפים ביחס ל־ \(y=x\). לעומת זאת, \(\frac1{f(x)}\) מחשב את ההופכי הכפלי של הפלט ואינו משחזר את הקלט.`,'p'),
    box('trap',r`כדי להפוך את \(x^2-4x\) בתחום \(x\ge2\), כותבים \((x-2)^2-4\). מתוך \(y+4=(x-2)^2\) לוקחים את השורש האי־שלילי, כי \(x-2\ge0\) בתחום. התחום של ההופכית הוא התמונה \([-4,\infty)\) של הפונקציה המקורית.`));
}

export function machinesLab() {
  const order=selector('סדר ההרכבה',['שורש אחרי חיסור שתיים','חיסור שתיים אחרי שורש']);
  const x=slider('קלט למכונה',-1,7,4), trace=h('div',{role:'status'});
  const draw=()=>{
    const a=+x.input.value,rootFirst=order.value==='1';
    const mid=rootFirst?Math.sqrt(a):a-2,end=rootFirst?mid-2:Math.sqrt(mid);
    trace.replaceChildren(h('p',{},'קלט: '+valueText(a)),
      h('p',{},Number.isFinite(mid)?'פלט הפעולה הראשונה: '+valueText(mid):'השורש של קלט שלילי אינו מוגדר.'),
      h('p',{},Number.isFinite(end)?'פלט ההרכבה: '+valueText(end):'ההרכבה אינה מוגדרת לקלט הזה. בדקו באיזו פעולה נעצר החישוב.'));
  };
  order.addEventListener('change',draw);x.input.addEventListener('input',draw);draw();
  return card('machines','הרכבת שתי מכונות',order,x.el,trace);
}

export function inverseLab() {
  const x=slider('קלט בפונקציה',-1,2,1),graph=svg('פונקציה והופכית ביחס לאלכסון'),trace=h('p',{role:'status'});
  const draw=()=>{
    const a=+x.input.value,b=2*a+1;
    const {layer,line,curve,point}=plot(graph,{left:-3,right:6,bottom:-3,top:6});
    layer.append(line(-3,-3,6,6,{stroke:'var(--dim)','stroke-dasharray':'6 5'}),curve(x=>2*x+1),curve(y=>(y-1)/2),point(a,b),point(b,a,true));
    trace.textContent='הנקודה בפונקציה היא '+ltr('('+a+', '+b+')')+'. בהופכית מחליפים את סדר הקואורדינטות: '+ltr('('+b+', '+a+')')+'.';
  };
  x.input.addEventListener('input',draw);draw();
  return card('inverse','שיקוף פונקציה והופכית',M(r`f(x)=2x+1,\qquad f^{-1}(y)=\frac{y-1}{2}`),x.el,graph,trace);
}

export function parityLab() {
  const kind=selector('בחרו פונקציה',['ריבוע על כל הישר','חזקה שלישית על כל הישר','ריבוע על האי־שליליים']);
  const x=slider('קלט חיובי להשוואה',0,2,1), graph=svg('זוגיות: השוואת נקודות ראי'),trace=h('p',{role:'status'});
  const draw=()=>{
    const n=+kind.value,a=+x.input.value,f=n===1?(x=>x**3):(x=>x*x);
    const {layer,curve,point}=plot(graph,{left:-2.2,right:2.2,bottom:-8.5,top:8.5});
    layer.append(curve(f,n===2?0:-2,2),point(a,f(a)));
    if(n!==2||a===0)layer.append(point(-a,f(-a),true));
    trace.textContent=n===2&&a!==0?'הקלט ההפוך אינו בתחום. קודם בודקים סימטריה.':'ערך בקלט '+valueText(a)+' הוא '+valueText(f(a))+', ובקלט ההפוך הוא '+valueText(f(-a))+'.';
  };
  x.input.addEventListener('input',draw);kind.addEventListener('change',draw);draw();
  return card('parity','זוגיות על שני צדי הציר',kind,x.el,graph,trace);
}
