import { inI } from './found-trainer.js';
const r = String.raw;

export const RELATIONS = [
  { label: 'פרבולה', parts: [x => x * x], atX: x => [x * x] },
  { label: 'מעגל', parts: [x => Math.sqrt(4-x*x), x => -Math.sqrt(4-x*x)], atX(x) {
    const y = Math.sqrt(4-x*x); return !Number.isFinite(y) ? [] : y === 0 ? [0] : [y,-y];
  } },
  { label: 'ערך מוחלט', parts: [Math.abs], atX: x => [Math.abs(x)] },
];

export function quadraticImage(a, b, openA, openB) {
  const square = x => x*x-4;
  const lo = a <= 0 && b >= 0 ? -4 : Math.min(square(a), square(b));
  const hi = Math.max(square(a), square(b));
  const contains = x => (x>a || x===a && !openA) && (x<b || x===b && !openB);
  const attained = y => {
    if (y < -4) return false;
    const x = Math.sqrt(y+4);
    return contains(x) || contains(-x);
  };
  return { lo, hi, openLo: !attained(lo), openHi: !attained(hi), attained };
}

export function numberLine(points) {
  return Array.from({length:points.length+1}, (_,i) => {
    const lo = points[i-1] ?? -Infinity, hi = points[i] ?? Infinity;
    return {lo, hi, probe: !Number.isFinite(lo) ? hi-1 : !Number.isFinite(hi) ? lo+1 : (lo+hi)/2};
  });
}

export function parseIntervals(value) {
  const parts=value.replace(/\s/g,'').replaceAll('−','-').replace(/\\infty|infinity/gi,'∞').split(/∪|\\cup|U/);
  const intervals=[];
  for(const part of parts) {
    const [left,right]=[part[0],part.at(-1)];
    const match=part.slice(1,-1).match(/^(-?(?:\d+(?:\.\d+)?|∞)),(-?(?:\d+(?:\.\d+)?|∞))$/);
    if(!match || !['[','('].includes(left) || ![']',')'].includes(right))return null;
    const [lo,hi]=match.slice(1).map(x=>x==='∞'?Infinity:x==='-∞'?-Infinity:Number(x));
    const loOpen=left==='(',hiOpen=right===')';
    if(lo>hi || lo===hi&&(loOpen||hiOpen) || !Number.isFinite(lo)&&!loOpen || !Number.isFinite(hi)&&!hiOpen)return null;
    intervals.push({lo,hi,loOpen,hiOpen});
  }
  return intervals;
}

export function matchesDomain(value,exercise) {
  const list=parseIntervals(value);
  if(!list)return false;
  const points=[...new Set([...exercise.roots,...list.flatMap(i=>[i.lo,i.hi]).filter(Number.isFinite)])].sort((a,b)=>a-b);
  const probes=[...points,...numberLine(points).map(i=>i.probe)];
  return probes.every(x=>exercise.conditions.every(c=>c.test(x))===list.some(interval=>inI(interval,x)));
}

export const DOMAINS = [
  { tex:r`\sqrt{x-2}`, roots:[2], conditions:[{prompt:'מה דורש השורש הזוגי?', tex:r`x-2\ge0`, wrong:r`x-2>0`, set:r`[2,\infty)`, test:x=>x>=2}],
    value:x=>Math.sqrt(x-2), answer:r`[2,\infty)` },
  { tex:r`\frac1{\sqrt{4-x}}`, roots:[4], conditions:[{prompt:'איזה תנאי מחבר את דרישות השורש והמכנה?', tex:r`4-x>0`, wrong:r`4-x\ge0`, set:r`(-\infty,4)`, test:x=>x<4}],
    value:x=>1/Math.sqrt(4-x), answer:r`(-\infty,4)` },
  { tex:r`\sqrt{x^2-9}+\frac1{\sqrt{5-x}}`, roots:[-3,3,5], conditions:[
    {prompt:'מה דורש השורש הראשון?', tex:r`x^2-9\ge0`, wrong:r`x\ge3`, set:r`(-\infty,-3]\cup[3,\infty)`, test:x=>x*x>=9},
    {prompt:'מה דורש השורש במכנה?', tex:r`5-x>0`, wrong:r`5-x\ne0`, set:r`(-\infty,5)`, test:x=>x<5}],
    value:x=>Math.sqrt(x*x-9)+1/Math.sqrt(5-x), answer:r`(-\infty,-3]\cup[3,5)` },
];

const snake = (tex, roots, numerator, denominator, op, answer) => ({tex,roots,numerator,denominator,op,answer});
export const SNAKES = [
  snake(r`\frac{1-y}{y}\ge0`, [{at:0,den:true},{at:1}], y=>1-y, y=>y, '≥', r`(0,1]`),
  snake(r`\frac{2-4y}{y}\ge0`, [{at:0,den:true},{at:0.5}], y=>2-4*y, y=>y, '≥', r`(0,\frac12]`),
  snake(r`\frac{3-6y}{y}\ge0`, [{at:0,den:true},{at:0.5}], y=>3-6*y, y=>y, '≥', r`(0,\frac12]`),
  snake(r`\frac{y-2}{y+3}>0`, [{at:-3,den:true},{at:2}], y=>y-2, y=>y+3, '>', r`(-\infty,-3)\cup(2,\infty)`),
  snake(r`\frac{y+1}{y-4}\le0`, [{at:-1},{at:4,den:true}], y=>y+1, y=>y-4, '≤', r`[-1,4)`),
  snake(r`\frac{(y-2)^2}{y+1}\ge0`, [{at:-1,den:true},{at:2,multiplicity:2}], y=>(y-2)**2, y=>y+1, '≥', r`(-1,\infty)`),
  snake(r`\frac{y-1}{y+2}<0`, [{at:-2,den:true},{at:1}], y=>y-1, y=>y+2, '<', r`(-2,1)`),
];

export function snakeState(ex) {
  const accepts = v => ex.op==='≥' ? v>=0 : ex.op==='>' ? v>0 : ex.op==='≤' ? v<=0 : v<0;
  return {
    intervals:numberLine(ex.roots.map(r=>r.at)).map(interval => {
      const value = ex.numerator(interval.probe)/ex.denominator(interval.probe);
      return {...interval, sign:Math.sign(value), included:accepts(value)};
    }),
    points:ex.roots.map(root=>({...root,included:!root.den && accepts(0)})),
  };
}
