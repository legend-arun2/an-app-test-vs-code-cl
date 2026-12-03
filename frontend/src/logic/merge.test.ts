import { expect, it } from 'vitest';
import { EXAMPLES } from '../data/examples';
import { mergeSaved } from './merge';

const make = (id: number, decision = `d${id}`) => ({ ...EXAMPLES[0], id, decision });
const ids = (list: { id: number }[]) => list.map((d) => d.id);

it('keeps what both tabs added', () => {
  expect(ids(mergeSaved([], [make(2)], [make(1)], 20))).toEqual([2, 1]);
});

it('keeps deletions from either tab', () => {
  const base = [make(1), make(2), make(3)];
  expect(ids(mergeSaved(base, [base[1], base[2]], [base[0], base[1]], 20))).toEqual([2]);
});

it('keeps our edit of a decision', () => {
  const base = [make(1)];
  expect(mergeSaved(base, [make(1, 'edited')], base, 20)[0].decision).toBe('edited');
});

it('stays within the limit', () => {
  expect(ids(mergeSaved([], [make(3)], [make(2), make(1)], 2))).toEqual([3, 2]);
});
