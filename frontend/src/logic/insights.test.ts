import { describe, expect, it } from 'vitest';
import { donutGradient, pickPair, weightShares } from './insights';

describe('weightShares', () => {
  it('splits the total weight', () => {
    expect(weightShares([{ name: 'a', weight: 3 }, { name: 'b', weight: 1 }]).map((s) => s.share)).toEqual([0.75, 0.25]);
  });

  it('gives nothing when every weight is zero', () => {
    const shares = weightShares([{ name: 'a', weight: 0 }]);
    expect(shares[0].share).toBe(0);
    expect(donutGradient(shares, ['red'])).toBeNull();
  });
});

describe('donutGradient', () => {
  it('draws one slice per share', () => {
    const shares = [{ name: 'a', share: 0.75 }, { name: 'b', share: 0.25 }];
    expect(donutGradient(shares, ['red', 'blue'])).toBe('conic-gradient(red 0% 75%, blue 75% 100%)');
  });
});

describe('pickPair', () => {
  it('starts with the top two', () => {
    expect(pickPair([2, 0, 1], null, null)).toEqual([2, 0]);
  });

  it('keeps a chosen side and never repeats it', () => {
    expect(pickPair([2, 0, 1], 0, null)).toEqual([0, 2]);
    expect(pickPair([2, 0, 1], null, 2)).toEqual([0, 2]);
    expect(pickPair([2, 0, 1], 1, 1)).toEqual([1, 2]);
  });
});
