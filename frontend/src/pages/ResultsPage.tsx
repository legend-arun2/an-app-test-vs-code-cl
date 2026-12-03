import { ExportButtons } from '../components/ExportButtons';
import { HeadToHead } from '../components/HeadToHead';
import { Highlights } from '../components/Highlights';
import { ResultTabs } from '../components/ResultTabs';
import { Verdict } from '../components/Verdict';
import { WeightDonut } from '../components/WeightDonut';
import type { Decision, TabId } from '../types';

interface Props {
  decision: Decision;
  tab: TabId;
  /** Set when the decision can't be saved. */
  warning: string;
  onTab: (tab: TabId) => void;
  onChange: (decision: Decision) => void;
  onBack: () => void;
}

export function ResultsPage({ decision, tab, warning, onTab, onChange, onBack }: Props) {
  return (
    <div className="results">
      <div className="centered">
        <button type="button" className="plain link" onClick={onBack}>‹ Edit options</button>
      </div>
      {warning && <div className="page status error" role="alert">{warning}</div>}
      <Verdict decision={decision} />
      <div className="page">
        <h2 className="section-title">Highlights. <span className="muted">The numbers that decide it.</span></h2>
        <Highlights decision={decision} />
        <HeadToHead key={decision.id} decision={decision} />
        <WeightDonut criteria={decision.criteria} />
        <h2 className="section-title">Details. <span className="muted">Go deeper.</span></h2>
        <div>
          <ResultTabs decision={decision} tab={tab} onTab={onTab} onChange={onChange} />
          <ExportButtons decision={decision} />
        </div>
      </div>
    </div>
  );
}
