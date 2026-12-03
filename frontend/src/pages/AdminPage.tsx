import { useCallback, useEffect, useState } from 'react';
import { deleteAccount, fetchAccounts, type ListedAccount } from '../api/admin';
import type { Status } from '../components/DecisionForm';
import { StatusMessage } from '../components/StatusMessage';

const explain = (error: unknown): Status => ({
  message: error instanceof Error ? error.message : 'Something went wrong. Try again.',
  isError: true,
});

/** `onProblem` lets the app check whether the sign-in has run out. */
export function AdminPage({ onProblem }: { onProblem: () => void }) {
  const [accounts, setAccounts] = useState<ListedAccount[] | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => fetchAccounts().then(setAccounts).catch((error) => setStatus(explain(error))), []);

  useEffect(() => void load(), [load]);

  // Only a new error should trigger the check.
  useEffect(() => {
    if (status?.isError) onProblem();
  }, [status]);

  const remove = async ({ id, email }: ListedAccount) => {
    if (!window.confirm(`Delete the account ${email}? This can’t be undone.`)) return;
    setBusy(true);
    try {
      await deleteAccount(id);
      setStatus({ message: `Deleted ${email}.`, isError: false });
    } catch (error) {
      setStatus(explain(error));
    }
    await load();
    setBusy(false);
  };

  return (
    <div className="page">
      <section className="card">
        <h2>Accounts{accounts && ` (${accounts.length})`}</h2>
        <p className="muted small">Passwords can’t be shown: only scrambled versions are stored.</p>
        <StatusMessage status={status} />
        <ul className="accounts">
          {accounts?.map((account) => (
            <li key={account.id}>
              <span>{account.email}</span>
              {account.is_admin ? (
                <span className="muted small">Admin (you)</span>
              ) : (
                <button type="button" aria-label={`Delete ${account.email}`} disabled={busy}
                  onClick={() => remove(account)}>Delete</button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
