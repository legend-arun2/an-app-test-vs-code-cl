export interface Note {
  message: string;
  isError: boolean;
  action?: { label: string; run: () => void };
}

/** A message at the top of any page. The wrapper stays so screen readers announce changes. */
export function Notice({ note, onDismiss }: { note: Note | null; onDismiss?: () => void }) {
  return (
    <div role="status">
      {note && (
        <div className={note.isError ? 'status error notice' : 'status notice'}>
          <span>{note.message}</span>
          {note.action && (
            <button type="button" className="plain link inline" onClick={note.action.run}>{note.action.label}</button>
          )}
          {onDismiss && <button type="button" className="plain link inline" onClick={onDismiss}>Dismiss</button>}
        </div>
      )}
    </div>
  );
}
