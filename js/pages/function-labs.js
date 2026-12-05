import { h, s, R, M, ltr, rich, feedback } from '../ui.js';
import { RELATIONS, quadraticImage, DOMAINS, SNAKES, numberLine, matchesDomain, snakeState } from '../data/fn-labs.js';

const r = String.raw;
const valueText = x => ltr(Number.isFinite(x) ? Math.round(x*100)/100 : x<0 ? '−∞' : '∞');
const card = (key, title, ...kids) => h('section', { class: 'card', 'data-fn-lab': key }, h('h2', {}, title), kids);
const button = (label, onclick) => h('button', {class:'btn',type:'button',onclick}, label);
const slider = (label,min,max,value,step=0.25) => {
  const input=h('input',{type:'range',min,max,value,step,'aria-label':label});
  const output=h('output',{},valueText(value));
  input.addEventListener('input',()=>{output.textContent=valueText(+input.value);});
  return {input, el:h('label',{class:'slider'},label,input,output)};
};
const toggle = (label, onchange) => h('label', {class:'btn'}, h('input',{type:'checkbox',onchange}), ' '+label);
const selector = (label, values) => h('select', {class:'inp','aria-label':label}, values.map((v,i)=>h('option',{value:i},v)));
const svg = label => s('svg',{class:'viz',viewBox:'0 0 520 260',role:'img','aria-label':label});

export function plot(graph, {left=-4,right=4,bottom=-4,top=4}={}) {
  const X = x=>24+(x-left)/(right-left)*472;
  const Y = y=>236-(y-bottom)/(top-bottom)*212;
  const line = (x1,y1,x2,y2,props={}) => s('line',{x1:X(x1),y1:Y(y1),x2:X(x2),y2:Y(y2),...props});
  const point = (x,y,open=false) => s('circle',{cx:X(x),cy:Y(y),r:5,stroke:'var(--acc)','stroke-width':2.5,fill:open?'var(--panel)':'var(--acc)'});
  function curve(f, a=left, b=right) {
    const points=[];
    for(let i=0;i<=160;i++) {
      const x=a+(b-a)*i/160,y=f(x);
      points.push(Number.isFinite(y) ? (i && points.at(-1) ? 'L' : 'M')+X(x)+' '+Y(y) : '');
    }
    return s('path',{d:points.join(' '),fill:'none',stroke:'var(--acc)','stroke-width':3});
  }
  const clipId='fn-plot-'+graph.getAttribute('aria-label').replace(/\s+/g,'-');
  const layer=s('g',{'clip-path':'url(#'+clipId+')'});
  graph.replaceChildren(s('defs',{},s('clipPath',{id:clipId},s('rect',{x:24,y:24,width:472,height:212}))),layer);
  const axis={stroke:'var(--dim)','stroke-width':1.25};
  if (bottom<=0 && top>=0) layer.append(line(left,0,right,0,axis));
  if (left<=0 && right>=0) layer.append(line(0,bottom,0,top,axis));
  return {layer,line,curve,point};
}

export function arrowsLab() {
  const state=[new Set([0]),new Set([1]),new Set([1])];
  const diagram=svg('חצים בין תחום ההגדרה לקבוצת היעד');
  const report=h('p',{role:'status'});
  function update() {
    diagram.replaceChildren(s('defs',{},s('marker',{id:'fn-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'},s('path',{d:'M0 0 L10 5 L0 10 Z',fill:'var(--acc)'}))));
    state.forEach((outputs,i)=>outputs.forEach(j=>diagram.append(s('line',{x1:98,y1:62+i*68,x2:422,y2:62+j*68,stroke:'var(--acc)','stroke-width':2.5,'marker-end':'url(#fn-arrow)'}))));
    for(let i=0;i<3;i++) for(let side=0;side<2;side++) {
      const x=side?447:74,y=62+68*i;
      diagram.append(s('circle',{cx:x,cy:y,r:22,fill:'var(--panel)',stroke:'var(--dim)'}),
        s('text',{x,y:y+6,'text-anchor':'middle',fill:'var(--ink)'},String(side?i+1:i-1)));
    }
    const missing=state.findIndex(set=>!set.size), multiple=state.findIndex(set=>set.size>1);
    report.textContent=missing>=0?'יש קלט ללא פלט. דרישת הקיום אינה מתקיימת.':multiple>=0?'יש קלט עם כמה פלטים. דרישת היחידות אינה מתקיימת.':'זו פונקציה. לכל קלט יוצא חץ יחיד. שני קלטים יכולים להגיע לאותו פלט, ופלט אפשרי יכול להישאר בלי חץ.';
  }
  update();
  return card('arrows','קלט ופלט במעבדת חצים',
    R('סמנו או בטלו חצים. לכל קלט קורה משהו משלו. נסו להוסיף לו פלט שני, או להסיר את הפלט היחיד.', 'p'),
    state.map((set,i)=>h('fieldset',{},h('legend',{},'קלט '+valueText(i-1)),
      [0,1,2].map(j=>h('label',{class:'btn'},h('input',{type:'checkbox',checked:set.has(j),onchange:e=>{
        if(e.target.checked)set.add(j);else set.delete(j);update();
      }}),' אל '+ltr(j+1))))),diagram,report);
}

export function verticalLab() {
  const select=selector('בחרו עקומה',RELATIONS.map(d=>d.label));
  const cursor=slider('קלט של הקו האנכי',-3,3,0);
  const graph=svg('מבחן הקו האנכי'), report=h('p',{role:'status'});
  const draw=()=>{
    const rel=RELATIONS[+select.value],x=+cursor.input.value,ys=rel.atX(x);
    const {layer,curve,line,point}=plot(graph,{left:-3,right:3,bottom:-3,top:4});
    layer.append(rel.parts.map(f=>curve(f)),line(x,-3,x,4,{stroke:'var(--op-bound)','stroke-width':2,'stroke-dasharray':'6 4'}),ys.map(y=>point(x,y)));
    report.textContent=ys.length===2?'שני פלטים לאותו קלט. הגרף נכשל במבחן הקו האנכי.':ys.length===1?'במיקום הזה יש חיתוך אחד. פונקציה דורשת תוצאה כזאת לכל קלט בתחום.':'אין חיתוך בקלט הזה. בדקו אם הוא בכלל שייך לתחום.';
  };
  select.addEventListener('change',draw);cursor.input.addEventListener('input',draw);draw();
  return card('vertical','מבחן הקו האנכי',select,cursor.el,graph,report);
}

const segmentLabel = segment => valueText(segment.lo)+' עד '+valueText(segment.hi);
const picks = (items, label) => items.map((item,i)=>{
  const input=h('input',{type:'checkbox','aria-label':label+' '+(i+1)});
  return {input, el:h('label',{class:'btn'},input,' '+item)};
});

export function domainLab() {
  const select=selector('בחרו תרגיל תחום',DOMAINS.map((_,i)=>'תרגיל '+(i+1)));
  const content=h('div');
  const draw=()=>{
    const ex=DOMAINS[+select.value];
    const conditions=ex.conditions.map((c,i)=>{
      const select=selector(c.prompt,['בחרו תנאי','תנאי א','תנאי ב']);
      const opts=i%2?[c.tex,c.wrong]:[c.wrong,c.tex];
      return {select, correct:i%2?1:2, el:h('div',{class:'card'},
        h('p',{},c.prompt),M(r`\begin{array}{cl}\mathrm A&${opts[0]}\\\mathrm B&${opts[1]}\end{array}`),select,
        h('details',{},h('summary',{},'פתרון התנאי על הציר'),M(c.set)))};
    });
    const intervals=numberLine(ex.roots);
    const pieces=picks(intervals.map(segmentLabel),'קטע'), endpoints=picks(ex.roots.map(valueText),'נקודת קצה');
    const out=feedback();
    const answer=h('input',{class:'inp',dir:'ltr','aria-label':'תחום ההגדרה בקטעים',placeholder:'[a,b) ∪ (c,∞)'});
    const test=x=>ex.conditions.every(c=>c.test(x));
    content.replaceChildren(M(ex.tex),...conditions.map(c=>c.el),
      h('p',{},'סמנו את כל הקטעים הפתוחים ששרדו את החיתוך, ואז בחרו בנפרד אילו נקודות קצה לכלול.'),
      h('div',{class:'row'},pieces.map(p=>p.el)),h('div',{class:'row'},endpoints.map(p=>p.el)),
      h('label',{class:'row'},'כתבו את התחום בקטעים',answer),
      button('בדוק את החיתוך',()=>{
        if(conditions.some(c=>+c.select.value!==c.correct)) return out.no('בדקו שוב את התנאי של כל פעולה. אפס מותר בשורש רגיל, ובשורש במכנה הוא מפיל את המכנה.');
        const lost=pieces.findIndex((p,i)=>!p.input.checked&&test(intervals[i].probe));
        if(lost>=0) return out.no('אחד הענפים נשמט. בדקו את הקטע '+segmentLabel(intervals[lost])+' מול כל התנאים.');
        if(pieces.some((p,i)=>p.input.checked!==test(intervals[i].probe))) return out.no('נבחר קטע שמפר לפחות תנאי אחד. בחיתוך כל התנאים נדרשים יחד.');
        if(endpoints.some((p,i)=>p.input.checked!==test(ex.roots[i]))) return out.no('בדקו נקודות קצה בהצבה בנוסחה המקורית. נקודה שבה המכנה אפס נשארת פתוחה.');
        if(!matchesDomain(answer.value,ex)) return out.no('הסימון בציר נכון. בדקו שכתבתם את כל הענפים בקטעים, עם סוגר מרובע בקצה שנכלל ועם איחוד בין ענפים.');
        out.ok(r`כל הקטעים ונקודות הקצה נכונים. \[D=${ex.answer}\]`);
      }),out.el);
  };
  select.addEventListener('change',draw);draw();
  return card('domain','ציר תחום הגדרה',select,content);
}

export function imageLab() {
  const left=slider('קצה שמאלי של התחום',-3,2,-2);
  const right=slider('קצה ימני של התחום',-2,3,3);
  const cursor=slider('הקלט לנקודה',-2,3,1);
  const target=slider('פלט לבדיקה',-4,5,0);
  const graph=svg('גרף פרבולה והיטלי הקלט והפלט'), report=h('p',{role:'status'});
  let openA=false,openB=false;
  const openLeft=toggle('קצה שמאלי פתוח',e=>{openA=e.target.checked;draw();});
  const openRight=toggle('קצה ימני פתוח',e=>{openB=e.target.checked;draw();});
  function draw() {
    const a=+left.input.value,b=+right.input.value;
    if(a>=b) { graph.replaceChildren();report.textContent='בחרו קצה שמאלי קטן מהימני.';return; }
    cursor.input.min=a;cursor.input.max=b;
    const x=+cursor.input.value,y=x*x-4,set=quadraticImage(a,b,openA,openB);
    cursor.el.querySelector('output').textContent=valueText(x);
    const {layer,line,curve,point}=plot(graph,{left:-3.4,right:3.4,bottom:-4.7,top:5.5});
    const trace={stroke:'var(--op-bound)','stroke-width':2,'stroke-dasharray':'5 4'};
    layer.append(curve(u=>u*u-4,a,b),point(a,a*a-4,openA),point(b,b*b-4,openB),
      line(x,0,x,y,trace),line(0,y,x,y,trace),point(x,y,x===a&&openA || x===b&&openB));
    const notation=(set.openLo?'(':'[')+set.lo+','+set.hi+(set.openHi?')':']');
    report.innerHTML=rich(r`התמונה \(${notation}\). הפלט שנבחר ${set.attained(+target.input.value)?'מתקבל בקלט מתאים.':'אינו מתקבל בתחום הזה.'}`);
  }
  for(const ctl of [left,right,cursor,target])ctl.input.addEventListener('input',draw);
  draw();
  return card('image','פלט, היטל ותמונה',M(r`f(x)=x^2-4`),left.el,right.el,h('div',{class:'row'},openLeft,openRight),cursor.el,target.el,graph,report);
}

export function snakeLab() {
  const select=selector('בחרו אי־שוויון',SNAKES.map((_,i)=>'תרגיל '+(i+1)));
  const content=h('div');
  const draw=()=>{
    const ex=SNAKES[+select.value], expected=snakeState(ex);
    const roots=expected.points.map(root=>{
      const input=selector('איפוס ב־'+valueText(root.at),['בחרו','מונה','מכנה']);
      return {input,el:h('label',{},valueText(root.at)+' ',input)};
    });
    const signs=expected.intervals.map(p=>{
      const input=selector('סימן בקטע '+segmentLabel(p),['בחרו','חיובי','שלילי']);
      return {input,el:h('label',{},segmentLabel(p)+' ',input)};
    });
    const endpoints=picks(expected.points.map(root=>valueText(root.at)),'קצה');
    const out=feedback(), solution=h('div',{hidden:true});
    const check=()=>{
      if(roots.some((r,i)=>+r.input.value!==(expected.points[i].den?2:1)))return out.no('בדקו איפה נוצר האפס. מכנה שמתאפס פוסל את הקלט אפילו באי־שוויון עם שוויון.');
      if(signs.some((a,i)=>+a.input.value!==(expected.intervals[i].sign>0?1:2)))
        return out.no(expected.points.some(p=>p.multiplicity===2)?'בדקו את הגורם בריבוע. משני צדדיו סימנו חיובי, ולכן אין שם החלפת סימן.':'נסו להציב מספר אחד בכל קטע. חישבו על סימן המונה וסימן המכנה לפני ההכרעה.');
      if(endpoints.some((p,i)=>p.input.checked!==expected.points[i].included))return out.no('נקודת מונה מתאפס כלולה רק כשהסימן מתיר שוויון והביטוי מוגדר. נקודת מכנה לעולם אינה כלולה.');
      out.ok('טבלת הסימנים ונקודות הקצה נכונים.');show();
    };
    function show() {
      solution.hidden=false;
      const graph=svg('נחש סימנים על ציר');
      const cell=416/expected.intervals.length;
      graph.append(s('line',{x1:52,y1:130,x2:468,y2:130,stroke:'var(--dim)'}));
      expected.intervals.forEach((p,i)=>{
        const x=52+i*cell,y=130-p.sign*100;
        graph.append(s('path',{d:'M'+x+' 130 Q'+(x+cell/2)+' '+y+' '+(x+cell)+' 130',fill:'none',stroke:p.included?'var(--acc)':'var(--dim)','stroke-width':3}));
      });
      expected.points.forEach((p,i)=>graph.append(s('circle',{cx:52+(i+1)*cell,cy:130,r:6,stroke:'var(--acc)','stroke-width':2,fill:p.included?'var(--acc)':'var(--panel)'})));
      solution.replaceChildren(h('h3',{},'טבלת סימנים ושיטת הנחש'),h('ol',{},expected.intervals.map(p=>h('li',{},segmentLabel(p)+' · '+(p.sign>0?'חיובי':'שלילי')+(p.included?' · נכלל':' · לא נכלל')))),graph,M(ex.answer));
    }
    content.replaceChildren(M(ex.tex),h('p',{},'סווגו את נקודות האיפוס, בחרו סימן בכל קטע וסמנו את הקצוות הכלולים.'),
      h('div',{class:'row'},roots.map(p=>p.el)),h('div',{class:'row'},signs.map(p=>p.el)),
      h('div',{class:'row'},endpoints.map(p=>p.el)),h('div',{class:'row'},button('בדוק',check),button('הצג טבלה ונחש',show)),out.el,solution);
  };
  select.addEventListener('change',draw);draw();
  return card('snake','מעבדת שיטת הנחש',select,content);
}

export function sequenceComparison() {
  const input=slider('קלט של הפונקציה והאינדקס הקרוב',1,12,1);
  const graph=svg('השוואת סדרה בדידה לפונקציה רציפה'), report=h('p',{role:'status'});
  const draw=()=>{
    const x=+input.input.value,n=Math.round(x);
    const {layer,curve,point}=plot(graph,{left:0,right:12.2,bottom:0,top:1.1});
    layer.append(curve(t=>1/t,1,12),Array.from({length:12},(_,i)=>point(i+1,1/(i+1))),
      point(x,1/x,true));
    report.textContent='הפונקציה בקלט '+valueText(x)+' נותנת '+valueText(1/x)+'. האיבר באינדקס '+ltr(n)+' הוא '+valueText(1/n)+'.';
  };
  input.input.addEventListener('input',draw);draw();
  return card('compare','הקלטים משתנים, החסמים נשארים',
    R(r`ל־ \(a_n=1/n\) ול־ \(f(x)=1/x\) על \([1,\infty)\) חסמים מיטביים 0 ו־1. הנקודות המלאות מייצגות את ערכי הסדרה. העיגול החלול מסמן את הקלט הנוכחי בפונקציה הרציפה.`,'p'),input.el,graph,report);
}

export function functionLabs() {
  return h('div',{},arrowsLab(),verticalLab(),domainLab(),imageLab(),snakeLab(),sequenceComparison());
}

export { card, button, slider, selector, svg, valueText };
