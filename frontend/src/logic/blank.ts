import type { Decision, FormValues, Option } from '../types';

function emptyOption(name: string, criteriaCount: number): Option {
  return {
    name,
    scores: Array<number>(criteriaCount).fill(5),
    pros: [],
    cons: [],
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
  };
}

/** A template for people who want to fill everything in themselves. */
export function blankDecision(form: FormValues, id: number): Decision {
  const names = form.options.map((o) => o.trim()).filter(Boolean);
  for (let code = 65; names.length < 2; code++) {
    const name = `Option ${String.fromCharCode(code)}`;
    if (!names.some((n) => n.toLowerCase() === name.toLowerCase())) names.push(name);
  }
  const criteria = ['Cost', 'Benefit', 'Risk (10 = safest)', 'Effort (10 = easiest)'].map((name) => ({ name, weight: 3 }));
  return {
    id,
    decision: form.decision.trim(),
    context: form.context.trim(),
    summary: 'Add your own pros, cons and SWOT notes, then set weights and ratings in the comparison table.',
    question: '',
    source: 'Manual',
    criteria,
    options: names.map((name) => emptyOption(name, criteria.length)),
  };
}
