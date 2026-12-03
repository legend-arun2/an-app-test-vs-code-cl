import type { ComponentProps } from 'react';
import { DecisionForm } from '../components/DecisionForm';

type Props = ComponentProps<typeof DecisionForm> & { onBack: () => void };

export function OptionsPage({ onBack, ...form }: Props) {
  return (
    <div className="page">
      <header className="centered">
        <button type="button" className="plain link" onClick={onBack}>‹ Change question</button>
        <h1 className="page-title">{form.values.decision}</h1>
      </header>
      <DecisionForm {...form} />
    </div>
  );
}
