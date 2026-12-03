import { useState, type FormEvent } from 'react';
import type { AuthMode } from '../api/auth';
import type { Status } from '../components/DecisionForm';
import { StatusMessage } from '../components/StatusMessage';
import { suggestEmail } from '../logic/email';

const TEXT = {
  login: { title: 'Log in.', button: 'Log in', other: 'New here? Create an account' },
  signup: { title: 'Sign up.', button: 'Create account', other: 'Have an account? Log in' },
};

interface Props {
  /** Why the person was sent here, if there is something to explain. */
  notice?: string;
  onSubmit: (mode: AuthMode, email: string, password: string) => Promise<void>;
}

export function LoginPage({ notice, onSubmit }: Props) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<Status | null>(notice ? { message: notice, isError: false } : null);
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const text = TEXT[mode];
  const suggestion = suggestEmail(email);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      await onSubmit(mode, email, password);
    } catch (error) {
      setStatus({ message: error instanceof Error ? error.message : 'Something went wrong. Try again.', isError: true });
    } finally {
      setBusy(false);
    }
  };

  const swap = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setStatus(null);
  };

  return (
    <div className="page login">
      <header className="centered">
        <h1 className="page-title">{text.title}</h1>
        <p className="muted">An account is needed for AI analysis.</p>
      </header>
      <form className="card" onSubmit={submit}>
        <label className="field" htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <div role="status">
          {suggestion && (
            <div className="status">
              Did you mean{' '}
              <button type="button" className="plain link inline" onClick={() => setEmail(suggestion)}>{suggestion}</button>?
            </div>
          )}
        </div>
        <label className="field" htmlFor="password">Password</label>
        <input id="password" type={visible ? 'text' : 'password'} spellCheck={false} autoCapitalize="none" required maxLength={128} minLength={mode === 'signup' ? 8 : undefined}
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password}
          onChange={(e) => setPassword(e.target.value)} />
        <button type="button" className="plain link inline" aria-controls="password" onClick={() => setVisible(!visible)}>
          {visible ? 'Hide password' : 'Show password'}
        </button>
        {mode === 'signup' && <p className="muted small">At least 8 characters.</p>}
        <button type="submit" className="primary spaced" disabled={busy}>{text.button}</button>
        <StatusMessage status={status} />
      </form>
      <button type="button" className="plain link" onClick={swap}>{text.other}</button>
    </div>
  );
}
