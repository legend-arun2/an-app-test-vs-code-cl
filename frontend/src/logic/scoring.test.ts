import { describe, expect, it } from 'vitest';
import { EXAMPLES } from '../data/examples';
import type { Decision } from '../types';
import { blankDecision } from './blank';
import { headline, ranking } from './scoring';

const rentOrBuy = (): Decision => ({ ...structuredClone(EXAMPLES[0]), id: 1 });
const blank = (options: string[]) => blankDecision({ decision: 'x', options, context: '' }, 1);

describe('scoring', () => {
  it('ranks options by weighted score', () => {
    const [first, second] = ranking(rentOrBuy());
    expect(first.name).toBe('Rent');
    expect(first.score).toBeCloseTo(68.33, 1);
    expect(second.score).toBeCloseTo(52.5, 1);
    expect(headline(rentOrBuy())).toBe('Rent wins by 15.8 points.');
  });

  it('follows the weights', () => {
    const d = rentOrBuy();
    d.criteria.forEach((c, i) => (c.weight = i === 3 ? 5 : 0));
    expect(ranking(d)[0].name).toBe('Buy');
  });

  it('reports ties and missing weights', () => {
    const d = blank([]);
    expect(headline(d)).toMatch(/^Dead heat/);
    d.criteria.forEach((c) => (c.weight = 0));
    expect(headline(d)).toBe('Give at least one criterion some weight.');
  });

  it('never gives a blank template two options with the same name', () => {
    expect(blank(['option a']).options.map((o) => o.name)).toEqual(['option a', 'Option B']);
    expect(blank(['Option B']).options.map((o) => o.name)).toEqual(['Option B', 'Option A']);
  });
});
