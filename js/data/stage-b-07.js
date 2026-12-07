/* תקן הסימון, שלב ב, יחידה 07: מסגרת לתשובה בכל לוח וחצי פילוג בהזזת הזווית. המלכודות מרמה 3 כבר קיימות בלוחות */
import { registerStageB } from './ink-stage-b.js';

const frame = ({ answer }) => answer();
const edits = Object.fromEntries([1, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [`u07-e${n}`, frame]));
// 3(x+T): חץ מהמקדם אל הקלט ואל ההזזה
edits['u07-e2'] = ({ step, distribute, answer }) => {
  distribute(1, '3', [['x'], ['T']], { line: step(1).expand[0], onBoard: true });
  answer();
};
registerStageB(edits);
