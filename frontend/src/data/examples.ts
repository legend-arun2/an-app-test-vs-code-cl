/** Three hand-written sample decisions. No AI is involved. */
import type { Decision, Option } from '../types';

function option(
  name: string,
  scores: number[],
  pros: string[],
  cons: string[],
  strengths: string[],
  weaknesses: string[],
  opportunities: string[],
  threats: string[],
): Option {
  return { name, scores, pros, cons, strengths, weaknesses, opportunities, threats };
}

export const EXAMPLES: Omit<Decision, 'id'>[] = [
  {
    decision: 'Should I rent or buy my next home?',
    context: 'I may move cities within five years and have a modest down payment.',
    summary: 'Example analysis. It turns on how long you expect to stay and how much cash you want to keep free.',
    question: 'How likely is it that you will still be in this city in five years?',
    source: 'Example',
    criteria: [
      { name: 'Flexibility', weight: 4 },
      { name: 'Upfront cost', weight: 3 },
      { name: 'Long-term wealth', weight: 3 },
      { name: 'Stability', weight: 2 },
    ],
    options: [
      option('Rent', [9, 8, 4, 5],
        ['Easy to relocate', 'Low upfront cash', 'Landlord handles major repairs'],
        ['No equity', 'Rent can rise', 'Limited control over the space'],
        ['Mobility', 'Predictable short-term costs'], ['No ownership stake'],
        ['Invest the unused down payment'], ['Rent increases', 'Lease not renewed']),
      option('Buy', [3, 3, 8, 9],
        ['Builds equity', 'Freedom to renovate', 'Stable housing'],
        ['Large upfront cost', 'Maintenance is on you', 'Costly to sell early'],
        ['Ownership', 'Control'], ['Cash tied up'],
        ['Possible appreciation', 'Rent out a room'], ['Prices may fall', 'Surprise repairs']),
    ],
  },
  {
    decision: 'Which laptop should I get for work and travel?',
    context: 'I travel twice a month and do some video editing.',
    summary: 'Example analysis with generic laptop types, not specific products.',
    question: 'How often do you edit video away from a power outlet?',
    source: 'Example',
    criteria: [
      { name: 'Portability', weight: 4 },
      { name: 'Performance', weight: 4 },
      { name: 'Price', weight: 3 },
      { name: 'Battery life', weight: 3 },
    ],
    options: [
      option('Thin ultrabook', [9, 5, 6, 9],
        ['Light to carry', 'Long battery life', 'Quiet'], ['Slower video exports', 'Few ports'],
        ['Travel friendly'], ['Limited sustained power'], ['Dock it at a desk'], ['Outgrown by bigger projects']),
      option('Performance laptop', [4, 9, 5, 4],
        ['Fast editing', 'More ports', 'Often upgradeable'], ['Heavy', 'Short battery life', 'Fan noise'],
        ['Raw power'], ['Bulk'], ['Can replace a desktop'], ['Fatigue from carrying it']),
    ],
  },
  {
    decision: 'Should I accept the new job offer?',
    context: 'Higher pay, but a longer commute and an unfamiliar team.',
    summary: 'Example analysis. Growth and pay favour moving; balance and certainty favour staying.',
    question: 'If both paid the same, which would you pick?',
    source: 'Example',
    criteria: [
      { name: 'Pay', weight: 4 },
      { name: 'Career growth', weight: 4 },
      { name: 'Work-life balance', weight: 4 },
      { name: 'Security', weight: 3 },
    ],
    options: [
      option('Accept the offer', [9, 8, 5, 5],
        ['Higher salary', 'New skills'], ['Longer commute', 'Probation period'],
        ['Better pay'], ['Unknown culture'], ['Faster promotion'], ['Role may differ from the pitch']),
      option('Stay put', [5, 4, 8, 8],
        ['Known team', 'Shorter commute'], ['Slower raises', 'Less to learn'],
        ['Established reputation'], ['Plateau risk'], ['Negotiate using the offer'], ['Reorganisation']),
    ],
  },
];
