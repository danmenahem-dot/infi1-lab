import { h, s, R, M, feedback, ltr } from '../ui.js';
import { card, button, slider, selector, svg, valueText, plot } from './function-labs.js';
import { PERSONAL, LOWER_BOUNDS, BOUND_SIGNS } from '../data/fn-personal.js';

const r=String.raw;

export function horizontalLab() {
  const domain=selector('תחום הפרבולה',['כל הממשיים','הקלטים האי־שליליים','הקלטים האי־חיוביים']);
  const height=slider('גובה הקו האופקי',-1,6,1);
  const graph=svg('מבחן הקו האופקי'), report=h('p',{role:'status'});
  const draw=()=>{
    const y=+height.input.value, selection=+domain.value;
    const roots=y<0?[]:y===0?[0]:[-Math.sqrt(y),Math.sqrt(y)];
    const hits=roots.filter(x=>selection===0 || selection===1&&x>=0 || selection===2&&x<=0);
    const {layer,line,curve,point}=plot(graph,{left:-3,right:3,bottom:-1,top:6.5});
    layer.append(curve(x=>x*x, selection===1?0:-3,selection===2?0:3),
      line(-3,y,3,y,{stroke:'var(--op-bound)','stroke-width':2,'stroke-dasharray':'5 4'}),hits.map(x=>point(x,y)));
    report.textContent='בגובה הזה מספר החיתוכים הוא '+ltr(hits.length)+'. '+(hits.length===2?'זה פלט משותף לשני קלטים, ולכן זו דוגמה נגדית.':'חד־חד־ערכיות דורשת לכל היותר חיתוך אחד בכל גובה.');
  };
  domain.addEventListener('change',draw);height.input.addEventListener('input',draw);draw();
  return card('horizontal','קו אופקי ומקור של פלט',domain,height.el,graph,report);
}

export function ontoLab() {
  const targets=selector('קבוצת יעד',['כל הממשיים','הממשיים האי־שליליים']);
  const graph=svg('מקורות לפונקציית הריבוע וקבוצת היעד'), report=h('p',{role:'status'});
  function draw() {
    const nonnegative=targets.value==='1';
    graph.replaceChildren();
    const outputs=nonnegative?[0,1,4]:[-1,0,1,4];
    const inputs=[-2,-1,0,1,2];
    const yOut=i=>43+i*53,yIn=i=>35+i*48;
    for(let i=0;i<inputs.length;i++) {
      const a=inputs[i],j=outputs.indexOf(a*a);
      graph.append(s('line',{x1:95,y1:yIn(i),x2:425,y2:yOut(j),stroke:'var(--acc)','stroke-width':2}));
      graph.append(s('circle',{cx:75,cy:yIn(i),r:20,stroke:'var(--dim)',fill:'var(--panel)'}),
        s('text',{x:75,y:yIn(i)+5,'text-anchor':'middle',fill:'var(--ink)'},valueText(a)));
    }
    outputs.forEach((y,j)=>graph.append(s('circle',{cx:445,cy:yOut(j),r:20,stroke:y<0?'var(--bad)':'var(--dim)',fill:'var(--panel)'}),
      s('text',{x:445,y:yOut(j)+5,'text-anchor':'middle',fill:'var(--ink)'},valueText(y))));
    report.textContent=nonnegative?'עבור היעד הזה הפונקציה על. לכל ערך אי־שלילי השורש שלו הוא מקור חוקי.':'הפונקציה אינה על היעד הזה. למשל לפלט מינוס אחת אין קלט ממשי שריבועו נותן אותו.';
  }
  targets.addEventListener('change',draw);draw();
  return card('onto','שינוי קבוצת היעד',R('התרשים מראה דוגמאות של חצים. את ההכרעה לכל היעד מנמקים לפי ההגדרה.', 'p'),targets,graph,report);
}

export function personalAlgebra() {
  const select=selector('בחרו מהלך אלגברי',PERSONAL.map(p=>p.title));
  const flow=h('div');
  const drawFlow=()=>{
    const ex=PERSONAL[+select.value];let revealed=1;
    const flowSteps=h('ol');
    const prev=button('שורה קודמת',()=>{revealed--;render();});
    const next=button('פרק את האלגברה',()=>{revealed++;render();});
    function render() {
      flowSteps.replaceChildren(...ex.steps.slice(0,revealed).map(([equation,why])=>h('li',{},M(equation),h('p',{},why))));
      prev.disabled=revealed===1;next.disabled=revealed===ex.steps.length;
    }
    flow.replaceChildren(h('p',{},ex.intro),flowSteps,h('div',{class:'row'},prev,next));render();
  };
  select.addEventListener('change',drawFlow);drawFlow();
  const bounds=selector('תרגיל חסם מיטבי',LOWER_BOUNDS.map((_,i)=>'תרגיל '+(i+1)));
  const expression=h('div'), answer=h('input',{type:'number',class:'inp','aria-label':'החסם התחתון המיטבי'});
  const reason=selector('למה החסם מיטבי?',['בחרו נימוק','זה האיבר הקבוע האחרון','ההפרש מהחסם אי־שלילי וקיים קלט שמגיע אליו']);
  const out=feedback();
  const drawBound=()=>{expression.replaceChildren(M(LOWER_BOUNDS[+bounds.value].tex));out.clear();answer.value='';reason.value='0';};
  bounds.addEventListener('change',drawBound);drawBound();
  const check=()=>{
    const e=LOWER_BOUNDS[+bounds.value];
    if(answer.value.trim()===''||+answer.value!==e.min)return out.no('התחילו מפירוק שמראה מה תמיד אי־שלילי. בקבוע שמתקבל אחרי פירוק יש עדיין לבדוק שוויון.');
    if(reason.value!=='2')return out.no('ערך מתאים לקצה צריך להיות חסם וגם להתקבל. הקבוע המקורי עשוי להשתנות בהשלמה לריבוע.');
    out.ok(r`נכון. אחרי הפירוק: \[${e.proof}\] שוויון בחסם מתקבל בהצבה \(a=${e.a}\) וגם \(b=${e.b}\) כאשר יש שני משתנים.`);
  };
  const signs=selector('בחרו נתון על חסם',BOUND_SIGNS.map(x=>x.text));
  const value=slider('ערך אפשרי לבדיקה',-4,4,0,1), verdict=h('p',{role:'status'}), condition=h('div');
  const drawSigns=()=>{
    const ex=BOUND_SIGNS[+signs.value];condition.replaceChildren(M(ex.tex));
    verdict.textContent=ex.ok(+value.input.value)?'הערך '+valueText(+value.input.value)+' מתאים לחסם.':'הערך '+valueText(+value.input.value)+' אינו מתאים לחסם.';
  };
  signs.addEventListener('change',drawSigns);value.input.addEventListener('input',drawSigns);drawSigns();
  return card('personal','מעבדת האלגברה האישית',
    select,flow,h('h3',{},'מציאת חסם תחתון מיטבי'),bounds,expression,h('div',{class:'row'},answer,reason,button('בדוק את החסם',check)),out.el,
    h('h3',{},'מה החסם מספר על הסימן?'),signs,condition,value.el,verdict,
    R(r`אם \(A\ge-2\) ייתכן ש־ \(A\) שלילי, אפס או חיובי. למשל הגורם שמתקבל בהפרש ערכים של \(x^3-x\) חסום מלמטה במינוס אחת. כדי להפריך חד־חד־ערכיות צריך למצוא זוג קלטים שונים שמאפס אותו. עבור \(x^3+x\) גורם דומה חסום מלמטה באחת, ולכן אינו יכול להתאפס.`,'p'));
}
