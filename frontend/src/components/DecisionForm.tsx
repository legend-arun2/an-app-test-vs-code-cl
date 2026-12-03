import type { FormValues } from '../types';
import { OptionPath } from './OptionPath';
import { StatusMessage } from './StatusMessage';

export interface Status {
  message: string;
  isError: boolean;
}

interface Props {
  values: FormValues;
  status: Status | null;
  busy: boolean;
  onChange: (values: FormValues) => void;
  onAnalyze: () => void;
  onManual: () => void;
}

export function DecisionForm({ values, status, busy, onChange, onAnalyze, onManual }: Props) {
  return (
    <section className="card">
      <span className="field">
        Your options <span className="muted small">(optional with AI; it can suggest them)</span>
      </span>
      <OptionPath options={values.options} onChange={(options) => onChange({ ...values, options })} />

      <label className="field" htmlFor="context">What matters to you?</label>
      <textarea id="context" maxLength={4000} placeholder="Budget, timeline, priorities, worries..." value={values.context}
        onChange={(e) => onChange({ ...values, context: e.target.value })} />

      <div className="row spaced">
        <button type="button" className="primary" disabled={busy} onClick={onAnalyze}>Analyze with AI</button>
        <button type="button" disabled={busy} onClick={onManual}>Fill it in myself</button>
      </div>

      <StatusMessage status={status} />
    </section>
  );
}
