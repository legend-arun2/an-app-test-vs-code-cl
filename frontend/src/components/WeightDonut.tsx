import { donutGradient, weightShares } from '../logic/insights';
import type { Criterion } from '../types';

const COLORS = ['#0066cc', '#b64400', '#8e8e93', '#1d1d1f', '#00723a', '#7d2ae8'];

/** How much of the total weight each criterion carries. */
export function WeightDonut({ criteria }: { criteria: Criterion[] }) {
  const shares = weightShares(criteria);
  const total = criteria.reduce((sum, c) => sum + c.weight, 0);
  const percent = (share: number) => `${Math.round(share * 100)}%`;

  return (
    <section className="card weights">
      <div className="donut" role="img" style={{ background: donutGradient(shares, COLORS) ?? 'var(--line)' }}
        aria-label={`Share of weight: ${shares.map((s) => `${s.name} ${percent(s.share)}`).join(', ')}`}>
        <div>
          <span className="muted small">Total weight</span>
          <strong className="figure">{total}</strong>
        </div>
      </div>
      <div className="legend">
        <h2>What carries weight</h2>
        <ul>
          {shares.map((s, i) => (
            <li key={i}>
              <span className="dot" style={{ background: COLORS[i % COLORS.length] }} />
              <span>{s.name}</span>
              <strong>{percent(s.share)}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
