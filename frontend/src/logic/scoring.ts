import type { Analysis } from '../types';

export interface Rank {
  /** Position of the option in analysis.options. */
  index: number;
  name: string;
  /** Weighted score out of 100. */
  score: number;
}

export function ranking(analysis: Analysis): Rank[] {
  const totalWeight = analysis.criteria.reduce((sum, c) => sum + c.weight, 0);
  return analysis.options
    .map((option, index) => {
      const weighted = analysis.criteria.reduce((sum, c, i) => sum + c.weight * option.scores[i], 0);
      return { index, name: option.name, score: totalWeight ? (weighted / totalWeight) * 10 : 0 };
    })
    .sort((a, b) => b.score - a.score);
}

export function headline(analysis: Analysis): string {
  if (!analysis.criteria.some((c) => c.weight > 0)) return 'Give at least one criterion some weight.';
  const [first, second] = ranking(analysis);
  const gap = first.score - second.score;
  if (gap < 0.05) return `Dead heat between ${first.name} and ${second.name}.`;
  if (gap < 4) return `Too close to call: ${first.name} edges ${second.name} by ${gap.toFixed(1)} points.`;
  return `${first.name} wins by ${gap.toFixed(1)} points.`;
}
