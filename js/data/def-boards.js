/* יחידה 04 · בנק התרגילים לפי סדר המפרט (עשרה) ועוד שישה קשים (רמות 4–5). המספור הוא ב־id: u04-e1, u04-e2, ... */
import { DEF_LIMIT } from './def-limit-boards.js';
import { DEF_RECURSIVE } from './def-recursive-boards.js';
export const DEF_BOARDS = [...DEF_LIMIT, ...DEF_RECURSIVE].sort((x, y) => +x.id.slice(5) - +y.id.slice(5));
