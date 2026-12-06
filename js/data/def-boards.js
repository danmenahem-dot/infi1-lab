/* יחידה 04 · בנק התרגילים לפי סדר המפרט (עשרה) ועוד שישה קשים (רמות 4–5). המספור הוא ב־id: u04-e1, u04-e2, ... */
import { DEF_LIMIT } from './def-limit-boards.js';
import { DEF_RECURSIVE } from './def-recursive-boards.js';
import { recursiveReference } from './reference-proofs.js';
import { withProofInk } from './proof-ink.js';
import { withStageB } from './ink-stage-b.js';
import './stage-b-04.js';
export const DEF_BOARDS = [...DEF_LIMIT, ...DEF_RECURSIVE].map(board => board.id === 'u04-e6' ? recursiveReference(board) : withProofInk(board)).map(withStageB)
  .sort((x, y) => +x.id.slice(5) - +y.id.slice(5));
