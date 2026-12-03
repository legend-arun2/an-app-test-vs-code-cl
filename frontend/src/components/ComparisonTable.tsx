import type { Criterion } from '../types';
import type { ViewProps } from './viewProps';

export function ComparisonTable({ decision, onChange }: ViewProps) {
  const { criteria, options } = decision;

  const setCriterion = (index: number, change: Partial<Criterion>) =>
    onChange({ ...decision, criteria: criteria.map((c, i) => (i === index ? { ...c, ...change } : c)) });

  const setScore = (optionIndex: number, index: number, score: number) =>
    onChange({
      ...decision,
      options: options.map((o, n) =>
        n === optionIndex ? { ...o, scores: o.scores.map((s, i) => (i === index ? score : s)) } : o),
    });

  const addCriterion = () =>
    onChange({
      ...decision,
      criteria: [...criteria, { name: 'New criterion', weight: 3 }],
      options: options.map((o) => ({ ...o, scores: [...o.scores, 5] })),
    });

  const removeCriterion = (index: number) =>
    onChange({
      ...decision,
      criteria: criteria.filter((_, i) => i !== index),
      options: options.map((o) => ({ ...o, scores: o.scores.filter((_, i) => i !== index) })),
    });

  return (
    <>
      <p className="muted small">
        Weight: how much it matters (0 to 5). Rating: 1 to 10, where 10 is always best (cheapest, safest, easiest).
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Criterion</th>
              <th>Weight</th>
              {options.map((o, i) => <th key={i}>{o.name}</th>)}
              <th />
            </tr>
          </thead>
          <tbody>
            {criteria.map((c, i) => (
              <tr key={i}>
                <td>
                  <input type="text" aria-label="Criterion name" value={c.name}
                    onChange={(e) => setCriterion(i, { name: e.target.value })} />
                </td>
                <td>
                  <div className="row nowrap">
                    <input type="range" min={0} max={5} step={1} aria-label={`Weight for ${c.name}`} value={c.weight}
                      onChange={(e) => setCriterion(i, { weight: Number(e.target.value) })} />
                    <span>{c.weight}</span>
                  </div>
                </td>
                {options.map((o, n) => (
                  <td key={n}>
                    <select aria-label={`${o.name} rating for ${c.name}`} value={o.scores[i]}
                      onChange={(e) => setScore(n, i, Number(e.target.value))}>
                      {Array.from({ length: 10 }, (_, s) => <option key={s} value={s + 1}>{s + 1}</option>)}
                    </select>
                  </td>
                ))}
                <td>
                  <button type="button" className="icon" aria-label={`Remove criterion ${c.name}`}
                    disabled={criteria.length === 1} onClick={() => removeCriterion(i)}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="spaced" onClick={addCriterion}>+ Add criterion</button>
    </>
  );
}
