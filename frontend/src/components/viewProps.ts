import type { Decision, ListKey } from '../types';

/** What each of the three result views receives. */
export interface ViewProps {
  decision: Decision;
  onChange: (decision: Decision) => void;
}

/** A copy of the decision with one option's list replaced. */
export function withList(decision: Decision, optionIndex: number, key: ListKey, items: string[]): Decision {
  return {
    ...decision,
    options: decision.options.map((o, i) => (i === optionIndex ? { ...o, [key]: items } : o)),
  };
}
