import type { Decision } from '../types';
import { PROS_CONS, SWOT } from './lists';

/** Returns the first name used twice (ignoring case and spaces), or null. */
export function findDuplicate(names: string[]): string | null {
  const seen = new Set<string>();
  for (const name of names) {
    const key = name.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) return name.trim();
    seen.add(key);
  }
  return null;
}

type Loose = Record<string, unknown>;

const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown) => typeof v === 'string';
const isNumberIn = (v: unknown, min: number, max: number) => typeof v === 'number' && v >= min && v <= max;

/** Checks that saved or received data has everything the screen needs. */
export function isDecision(v: unknown): v is Decision {
  if (!isObject(v) || typeof v.id !== 'number') return false;
  if (![v.decision, v.context, v.summary, v.question, v.source].every(isText)) return false;

  const { criteria, options } = v;
  if (!Array.isArray(criteria) || criteria.length === 0) return false;
  if (!criteria.every((c) => isObject(c) && isText(c.name) && isNumberIn(c.weight, 0, 5))) return false;

  if (!Array.isArray(options) || options.length < 2) return false;
  return options.every(
    (o) =>
      isObject(o) &&
      isText(o.name) &&
      Array.isArray(o.scores) &&
      o.scores.length === criteria.length &&
      o.scores.every((s) => isNumberIn(s, 1, 10)) &&
      [...PROS_CONS, ...SWOT].every(({ key }) => {
        const list = o[key];
        return Array.isArray(list) && list.every(isText);
      }),
  );
}

export interface ParsedHistory {
  items: Decision[];
  /** How many saved entries were unreadable. */
  skipped: number;
}

export function parseHistory(raw: string | null): ParsedHistory {
  if (!raw) return { items: [], skipped: 0 };
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return { items: [], skipped: 1 };
    const items = data.filter(isDecision);
    return { items, skipped: data.length - items.length };
  } catch {
    return { items: [], skipped: 1 };
  }
}
