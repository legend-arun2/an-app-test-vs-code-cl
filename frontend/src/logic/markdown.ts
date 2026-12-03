import type { Decision } from '../types';
import { PROS_CONS, SWOT } from './lists';
import { headline, ranking } from './scoring';

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\n/g, ' ');
const bullets = (items: string[]) => (items.length ? items.map((i) => `- ${i}`).join('\n') : '- (none)');

export function toMarkdown(d: Decision): string {
  const scores = ranking(d).sort((a, b) => a.index - b.index);
  const out = [`# ${d.decision || 'Untitled decision'}`, '', `**Verdict:** ${headline(d)}`, '', d.summary];
  if (d.context) out.push('', `**Context:** ${d.context}`);
  if (d.question) out.push('', `**Question that could settle it:** ${d.question}`);

  out.push(
    '',
    '## Comparison',
    '',
    `| Criterion | Weight | ${d.options.map((o) => cell(o.name)).join(' | ')} |`,
    `|---|---|${d.options.map(() => '---|').join('')}`,
    ...d.criteria.map((c, i) => `| ${cell(c.name)} | ${c.weight} | ${d.options.map((o) => o.scores[i]).join(' | ')} |`),
    `| **Score / 100** | | ${scores.map((r) => r.score.toFixed(0)).join(' | ')} |`,
  );

  for (const option of d.options) {
    out.push('', `## ${option.name}`);
    for (const { key, title } of [...PROS_CONS, ...SWOT]) {
      out.push('', `### ${title}`, bullets(option[key]));
    }
  }
  return `${out.join('\n')}\n`;
}
