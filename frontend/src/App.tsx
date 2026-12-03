import { useEffect, useState } from 'react';
import { analyzeDecision } from './api/analyze';
import type { Status } from './components/DecisionForm';
import { NavBar } from './components/NavBar';
import { Notice, type Note } from './components/Notice';
import { useAuth } from './hooks/useAuth';
import { useHistory } from './hooks/useHistory';
import { screenFromHash, useScreen, type Screen } from './hooks/useScreen';
import { blankDecision } from './logic/blank';
import { findDuplicate } from './logic/validation';
import { AdminPage } from './pages/AdminPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { OptionsPage } from './pages/OptionsPage';
import { ResultsPage } from './pages/ResultsPage';
import { SavedPage } from './pages/SavedPage';
import type { Decision, FormValues, TabId } from './types';

const EMPTY_FORM: FormValues = { decision: '', options: ['', ''], context: '' };
const WEIGHING: Status = { message: 'Weighing your options...', isError: false };
const CONNECTING: Note = {
  message: 'Connecting to the server. If you were signed in, your account will return in a moment.', isError: false,
};
const EXPIRED = 'Your sign-in ran out. Log in again.';

const formFrom = (d: Decision): FormValues => ({ decision: d.decision, context: d.context, options: d.options.map((o) => o.name) });

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [current, setCurrent] = useState<Decision | null>(null);
  const [tab, setTab] = useState<TabId>('proscons');
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const auth = useAuth();
  const history = useHistory(auth.email);
  const { screen, go, leave } = useScreen();
  /** Where to return after signing in. */
  const [returnTo, setReturnTo] = useState<Screen>('home');
  /** News about an analysis that finished while another page was open. */
  const [note, setNote] = useState<Note | null>(null);
  const [loginNotice, setLoginNotice] = useState('');

  // Someone who is signed in has no use for the login page.
  useEffect(() => {
    if (screen === 'login' && auth.email) leave(returnTo);
  }, [screen, auth.email, returnTo, leave]);

  // The admin page is only for the admin. (The backend refuses everyone else too.)
  useEffect(() => {
    if (screen === 'admin' && auth.ready && !auth.isAdmin) go('home', true);
  }, [screen, auth.ready, auth.isAdmin, go]);

  // Reloading loses what was on screen, so go back to the start if a page has nothing to show.
  useEffect(() => {
    if ((screen === 'results' && !current) || (screen === 'options' && !form.decision.trim())) go('home', true);
  }, [screen, current, form.decision, go]);

  // An error belongs to the page where it happened.
  useEffect(() => setStatus((s) => (s?.isError ? null : s)), [screen]);
  useEffect(() => {
    if (screen !== 'login') setLoginNotice('');
  }, [screen]);

  const fail = (message: string) => setStatus({ message, isError: true });

  /** Puts a decision on screen (or updates it) and saves it. */
  const keep = (decision: Decision) => {
    setCurrent(decision);
    history.upsert(decision);
  };

  const show = (decision: Decision) => {
    keep(decision);
    go('results');
  };

  const open = (decision: Decision) => {
    setForm(formFrom(decision));
    setStatus(null);
    show(decision);
  };

  /** Returns true if the form can be used, otherwise explains what is wrong. */
  const checkForm = () => {
    if (!form.decision.trim()) {
      fail('Describe your decision first.');
      return false;
    }
    const duplicate = findDuplicate(form.options);
    if (duplicate) {
      fail(`Two options are called “${duplicate}”. Make each name different.`);
      return false;
    }
    return true;
  };

  const analyze = async () => {
    if (!checkForm()) return;
    if (form.options.filter((o) => o.trim()).length === 1) {
      fail('Add a second option, or remove it and let the AI suggest some.');
      return;
    }
    if (!auth.email) return logIn();
    setBusy(true);
    setStatus(null);
    setNote(null);
    // The person may have moved to another page while waiting, so don't pull them away from it.
    const stillWaiting = () => screenFromHash(window.location.hash) === 'options';
    try {
      const decision = await analyzeDecision(form, Date.now());
      if (stillWaiting()) show(decision);
      else {
        history.upsert(decision);
        const view = { label: 'View it', run: () => { setNote(null); open(decision); } };
        setNote({ message: 'Your analysis is ready and saved.', isError: false, action: view });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong. Try again.';
      if (await hasExpired()) expired();
      else if (stillWaiting()) fail(message);
      else setNote({ message: `The analysis didn’t finish. ${message}`, isError: true });
    } finally {
      setBusy(false);
    }
  };

  /** The sign-in may have run out since the page was opened. */
  const hasExpired = async () => (await auth.refresh().catch(() => auth.email)) === null;

  const expired = () => {
    setStatus(null);
    setCurrent(null);
    setLoginNotice(EXPIRED);
    logIn();
  };

  const checkSession = async () => {
    if (await hasExpired()) expired();
  };

  /** Goes from a result to its options, even if the form has since been cleared or reused. */
  const editOptions = (decision: Decision) => {
    if (form.decision.trim() !== decision.decision) setForm(formFrom(decision));
    go('options');
  };

  const manual = () => {
    if (!checkForm()) return;
    setStatus(null);
    setTab('proscons');
    show(blankDecision(form, Date.now()));
  };

  const remove = (id: number) => {
    history.remove(id);
    if (current?.id === id) setCurrent(null);
  };

  /** Moves from the landing page to the options, once there is a question. */
  const next = () => {
    if (!form.decision.trim()) return fail('Describe your decision first.');
    setStatus(null);
    go('options');
  };

  /** The Home link starts a new decision. */
  const startOver = () => {
    if (!busy) setForm(EMPTY_FORM);
    go('home');
  };

  const showSection = (id: string) => {
    go('home');
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  /** Opens the login page, remembering where to come back to. */
  function logIn() {
    if (screen !== 'login') setReturnTo(screen);
    go('login');
  }

  /** Clears the screen too, so the next person doesn't see this account's work. */
  const logOut = async () => {
    try {
      await auth.logOut();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Couldn’t log out. Try again.');
      return;
    }
    setForm(EMPTY_FORM);
    setCurrent(null);
    setStatus(null);
    setNote(null);
    go('home');
  };

  const progress: Note | null = busy && screen !== 'options' ? WEIGHING : null;

  return (
    <>
      <NavBar screen={screen} onHome={startOver} onSection={showSection} onSaved={() => go('saved')}
        email={auth.email} busy={busy} onLogin={logIn} onLogout={logOut}
        isAdmin={auth.isAdmin} onAdmin={() => go('admin')} />
      <main>
        <Notice note={auth.connecting ? CONNECTING : (progress ?? note)}
          onDismiss={!auth.connecting && !progress ? () => setNote(null) : undefined} />
        {screen === 'login' && <LoginPage notice={loginNotice} onSubmit={auth.signIn} />}
        {screen === 'admin' && auth.isAdmin && <AdminPage onProblem={checkSession} />}
        {screen === 'home' && (
          <LandingPage question={form.decision} status={status} onQuestion={(decision) => setForm({ ...form, decision })}
            onContinue={next} />
        )}
        {screen === 'options' && (
          <OptionsPage values={form} status={busy ? WEIGHING : status} busy={busy} onChange={setForm} onAnalyze={analyze} onManual={manual}
            onBack={() => go('home')} />
        )}
        {screen === 'results' && current && (
          <ResultsPage decision={current} tab={tab} warning={history.warning} onTab={setTab} onChange={keep}
            onBack={() => editOptions(current)} />
        )}
        {screen === 'saved' && (
          <SavedPage items={history.items} removed={history.removed} warning={history.warning}
            onOpen={open} onDelete={remove} onUndo={history.undo} />
        )}
      </main>
    </>
  );
}
