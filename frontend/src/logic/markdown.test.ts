import { expect, it } from 'vitest';
import { EXAMPLES } from '../data/examples';
import { toMarkdown } from './markdown';

const rentOrBuy = () => ({ ...structuredClone(EXAMPLES[0]), id: 1 });

it('exports the verdict, table and every list', () => {
  const text = toMarkdown(rentOrBuy());
  expect(text).toContain('**Verdict:** Rent wins by 15.8 points.');
  expect(text).toContain('| Criterion | Weight | Rent | Buy |');
  expect(text).toContain('| **Score / 100** | | 68 | 53 |');
  expect(text).toContain('### Threats\n- Prices may fall');
});

it('keeps the table intact when a name contains a pipe', () => {
  const d = rentOrBuy();
  d.options[0].name = 'A | B';
  expect(toMarkdown(d)).toContain(`| A ${String.raw`\|`} B | Buy |`);
});
