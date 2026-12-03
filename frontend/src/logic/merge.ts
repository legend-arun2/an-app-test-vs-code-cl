import type { Decision } from '../types';

/**
 * Combines two sets of changes to the saved list: ours (this tab) and theirs (another tab).
 * `base` is the list both started from. What we added or edited goes first, and what we deleted stays deleted.
 */
export function mergeSaved(base: Decision[], mine: Decision[], theirs: Decision[], limit: number): Decision[] {
  const before = new Map(base.map((d) => [d.id, JSON.stringify(d)]));
  const kept = new Set(mine.map((d) => d.id));
  const changed = mine.filter((d) => before.get(d.id) !== JSON.stringify(d));
  const changedIds = new Set(changed.map((d) => d.id));
  const others = theirs.filter((d) => !changedIds.has(d.id) && (kept.has(d.id) || !before.has(d.id)));
  return [...changed, ...others].slice(0, limit);
}
