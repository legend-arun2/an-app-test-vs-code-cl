import type { Decision } from '../types';

interface Props {
  items: Decision[];
  removed: Decision | null;
  warning: string;
  onOpen: (decision: Decision) => void;
  onDelete: (id: number) => void;
  onUndo: () => void;
}

const title = (d: Decision) => d.decision || 'Untitled decision';

export function SavedDecisions({ items, removed, warning, onOpen, onDelete, onUndo }: Props) {
  if (!items.length && !removed && !warning) return null;
  return (
    <section className="card history">
      <h2>Saved decisions</h2>
      {warning && <div className="status error" role="alert">{warning}</div>}
      {removed && (
        <div className="status row" role="status">
          <span>Deleted “{title(removed)}”.</span>
          <button type="button" onClick={onUndo}>Undo</button>
        </div>
      )}
      <ul>
        {items.map((d) => (
          <li key={d.id}>
            <button type="button" onClick={() => onOpen(d)}>{title(d)} ({d.source})</button>
            <button type="button" aria-label={`Delete ${title(d)}`} onClick={() => onDelete(d.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
