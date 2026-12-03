import type { Status } from './DecisionForm';

/** A progress or error note. The wrapper stays on screen so screen readers announce changes. */
export function StatusMessage({ status }: { status: Status | null }) {
  return (
    <div role="status">
      {status && <div className={status.isError ? 'status error' : 'status'}>{status.message}</div>}
    </div>
  );
}
