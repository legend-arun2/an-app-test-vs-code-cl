import { ranking } from '../logic/scoring';
import type { Decision } from '../types';

export function Highlights({ decision }: { decision: Decision }) {
  const [first, second] = ranking(decision);
  const weighted = decision.criteria.some((c) => c.weight > 0);
  const cards = [
    { title: 'Leader', value: weighted ? first.name : 'None yet' },
    { title: 'Leader’s score', value: `${first.score.toFixed(0)} / 100` },
    { title: 'Lead', value: `${(first.score - second.score).toFixed(1)} pts` },
    { title: 'Criteria', value: decision.criteria.length },
  ];

  return (
    <div className="highlights">
      {cards.map((card) => (
        <div className="tile" key={card.title}>
          <div className="muted small">{card.title}</div>
          <div className="figure">{card.value}</div>
        </div>
      ))}
    </div>
  );
}
