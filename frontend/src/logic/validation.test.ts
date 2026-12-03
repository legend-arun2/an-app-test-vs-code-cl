import { expect, it } from 'vitest';
import { EXAMPLES } from '../data/examples';
import { findDuplicate, isDecision, parseHistory } from './validation';

const good = { ...EXAMPLES[0], id: 1 };

it('finds duplicate names regardless of case and spaces', () => {
  expect(findDuplicate(['Rent', ' rent '])).toBe('rent');
  expect(findDuplicate(['Rent', 'Buy', '', ''])).toBeNull();
});

it('accepts every example', () => {
  EXAMPLES.forEach((e, id) => expect(isDecision({ ...e, id })).toBe(true));
});

it('skips damaged saved entries and keeps good ones', () => {
  const raw = JSON.stringify([good, null, { id: 2 }, { ...good, id: 3, options: [] }]);
  expect(parseHistory(raw)).toEqual({ items: [good], skipped: 3 });
  expect(parseHistory('{oops')).toEqual({ items: [], skipped: 1 });
  expect(parseHistory(null)).toEqual({ items: [], skipped: 0 });
});
