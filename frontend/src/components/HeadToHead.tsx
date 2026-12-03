import { useState } from 'react';
import { pickPair } from '../logic/insights';
import { ranking } from '../logic/scoring';
import type { Decision } from '../types';

const SIDES = ['left', 'right'] as const;

/** Two options side by side, with their ratings growing out from the criteria in the middle. */
export function HeadToHead({ decision }: { decision: Decision }) {
  const [chosen, setChosen] = useState<[number | null, number | null]>([null, null]);
  const { options, criteria } = decision;
  const pair = pickPair(ranking(decision).map((r) => r.index), ...chosen);

  const choose = (side: number, option: number) => setChosen(side === 0 ? [option, pair[1]] : [pair[0], option]);

  const name = (side: number) =>
    options.length > 2 ? (
      <select className={`side ${SIDES[side]}`} aria-label={`${SIDES[side]} option`} value={pair[side]}
        onChange={(e) => choose(side, Number(e.target.value))}>
        {options.map((o, i) => <option key={i} value={i} disabled={i === pair[1 - side]}>{o.name}</option>)}
      </select>
    ) : (
      <span className={`side ${SIDES[side]}`}>{options[pair[side]].name}</span>
    );

  const bar = (side: number, criterion: number) => {
    const score = options[pair[side]].scores[criterion];
    return (
      <div className={`track ${SIDES[side]}`}>
        <span className={`fill ${SIDES[side]}`} style={{ width: `${score * 10}%` }}>{score}/10</span>
      </div>
    );
  };

  return (
    <section className="card head-to-head">
      <h2>Head to head</h2>
      <div className="versus-row">
        {name(0)}
        <span className="muted small">vs</span>
        {name(1)}
      </div>
      {criteria.map((c, i) => (
        <div className="versus-row" key={i}>
          {bar(0, i)}
          <span className="small">{c.name}</span>
          {bar(1, i)}
        </div>
      ))}
    </section>
  );
}
