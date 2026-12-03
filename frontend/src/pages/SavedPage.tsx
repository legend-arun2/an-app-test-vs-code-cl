import type { ComponentProps } from 'react';
import { SavedDecisions } from '../components/SavedDecisions';

type Props = ComponentProps<typeof SavedDecisions>;

export function SavedPage(props: Props) {
  const empty = !props.items.length && !props.removed && !props.warning;
  return (
    <div className="page">
      {empty ? (
        <section className="card">
          <h2>Saved decisions</h2>
          <p className="muted">Nothing saved yet. Your decisions will appear here.</p>
        </section>
      ) : (
        <SavedDecisions {...props} />
      )}
    </div>
  );
}
