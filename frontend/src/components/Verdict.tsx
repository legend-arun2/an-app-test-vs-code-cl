import { headline, ranking } from '../logic/scoring';
import type { Decision } from '../types';

export function Verdict({ decision }: { decision: Decision }) {
  return (
    <section className="card verdict" aria-live="polite">
      <div className="muted small">{decision.source} · {decision.decision || 'Untitled decision'}</div>
      <p className="headline">{headline(decision)}</p>
      {ranking(decision).map((rank) => (
        <div className="score-row" key={rank.index}>
          <span>{rank.name}</span>
          <div className="bar"><span style={{ width: `${rank.score}%` }} /></div>
          <strong>{rank.score.toFixed(0)}</strong>
        </div>
      ))}
      <p>{decision.summary}</p>
      {decision.question && (
        <p><strong>Question that could settle it: </strong>{decision.question}</p>
      )}
    </section>
  );
}
