/** Numbers behind the weight donut and the head-to-head panel. */
import type { Criterion } from '../types';

export interface WeightShare {
  name: string;
  /** Part of the total weight, from 0 to 1. */
  share: number;
}

export function weightShares(criteria: Criterion[]): WeightShare[] {
  const total = criteria.reduce((sum, c) => sum + c.weight, 0);
  return criteria.map((c) => ({ name: c.name, share: total ? c.weight / total : 0 }));
}

/** A CSS conic gradient with one slice per share. Colors repeat if there are more shares than colors. */
export function donutGradient(shares: WeightShare[], colors: string[]): string | null {
  let end = 0;
  const slices = shares.map(({ share }, i) => {
    const start = end;
    end += share * 100;
    return `${colors[i % colors.length]} ${start}% ${end}%`;
  });
  return end > 0 ? `conic-gradient(${slices.join(', ')})` : null;
}

/**
 * The two options to show side by side. `ranked` lists option positions, best first.
 * A side with no valid choice gets the best option not already on the other side.
 */
export function pickPair(ranked: number[], left: number | null, right: number | null): [number, number] {
  const first = left !== null && ranked.includes(left) ? left : ranked.find((i) => i !== right)!;
  const second = right !== null && right !== first && ranked.includes(right) ? right : ranked.find((i) => i !== first)!;
  return [first, second];
}
