/* The "Remember" lines of the idea that a question belongs to. Loaded only when a student opens a hint. */
import { PRACTICE } from './practice';
import { RULELINES } from './rulelines';

const OWNER = {};
Object.entries(PRACTICE).forEach(([id, keys]) => keys.split(' ').forEach((k) => { if (k && !OWNER[k]) OWNER[k] = id; }));
export const ruleOf = (key) => (RULELINES[OWNER[key]] || []).slice(0, 4);
