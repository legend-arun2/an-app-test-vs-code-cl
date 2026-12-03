import { useEffect, useState } from 'react';
import { analyzeDecision } from './api/analyze';
import type { Status } from './components/DecisionForm';
import { NavBar } from './components/NavBar';
import { useAuth } from './hooks/useAuth';
import { useHistory } from './hooks/useHistory';
import { useScreen, type Screen } from './hooks/useScreen';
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

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [current, setCurrent] = useState<Decision | null>(null);
  const [tab, setTab] = useState<TabId>('proscons');
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const auth = useAuth();
  const history = useHistory(auth.email);
  const { screen, go } = useScreen();
  /** Where to return after signing in. */
  const [returnTo, setReturnTo] = useState<Screen>('home');

  // Someone who is signed in has no use for the login page.
  useEffect(() => {
    if (screen === 'login' && auth.email) go(returnTo, true);
  }, [screen, auth.email, returnTo, go]);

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
    setForm({ decision: decision.decision, context: decision.context, options: decision.options.map((o) => o.name) });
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
    setStatus({ message: 'Weighing your options...', isError: false });
    try {
      const decision = await analyzeDecision(form, Date.now());
      setStatus(null);
      show(decision);
    } catch (error) {
      // The sign-in may have run out since the page was opened.
      if ((await auth.refresh().catch(() => auth.email)) === null) {
        setStatus(null);
        setCurrent(null);
        logIn();
      } else fail(error instanceof Error ? error.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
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
    go('home');
  };

  return (
    <>
      <NavBar screen={screen} onHome={startOver} onSection={showSection} onSaved={() => go('saved')}
        email={auth.email} busy={busy} onLogin={logIn} onLogout={logOut}
        isAdmin={auth.isAdmin} onAdmin={() => go('admin')} />
      <main>
        {screen === 'login' && <LoginPage onSubmit={auth.signIn} />}
        {screen === 'admin' && auth.isAdmin && <AdminPage />}
        {screen === 'home' && (
          <LandingPage question={form.decision} status={status} onQuestion={(decision) => setForm({ ...form, decision })}
            onContinue={next} />
        )}
        {screen === 'options' && (
          <OptionsPage values={form} status={status} busy={busy} onChange={setForm} onAnalyze={analyze} onManual={manual}
            onBack={() => go('home')} />
        )}
        {screen === 'results' && current && (
          <ResultsPage decision={current} tab={tab} warning={history.warning} onTab={setTab} onChange={keep}
            onBack={() => go('options')} />
        )}
        {screen === 'saved' && (
          <SavedPage items={history.items} removed={history.removed} warning={history.warning}
            onOpen={open} onDelete={remove} onUndo={history.undo} />
        )}
      </main>
    </>
  );
}
