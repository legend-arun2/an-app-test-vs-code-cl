import type { Decision, TabId } from '../types';
import { ComparisonTable } from './ComparisonTable';
import { ProsCons } from './ProsCons';
import { Swot } from './Swot';

const TABS: { id: TabId; label: string }[] = [
  { id: 'proscons', label: 'Pros & Cons' },
  { id: 'table', label: 'Comparison Table' },
  { id: 'swot', label: 'SWOT' },
];

const VIEWS = { proscons: ProsCons, table: ComparisonTable, swot: Swot };

interface Props {
  decision: Decision;
  tab: TabId;
  onTab: (tab: TabId) => void;
  onChange: (decision: Decision) => void;
}

export function ResultTabs({ decision, tab, onTab, onChange }: Props) {
  const View = VIEWS[tab];
  return (
    <>
      <nav className="tabs" role="tablist">
        {TABS.map(({ id, label }) => (
          <button type="button" role="tab" key={id} aria-selected={tab === id} onClick={() => onTab(id)}>{label}</button>
        ))}
      </nav>
      <section className="card" role="tabpanel">
        <View key={decision.id} decision={decision} onChange={onChange} />
      </section>
    </>
  );
}
