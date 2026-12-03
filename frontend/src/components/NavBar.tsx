import { CONTACT_EMAIL } from '../data/contact';
import type { Screen } from '../hooks/useScreen';

interface Props {
  screen: Screen;
  onHome: () => void;
  onSection: (id: 'about' | 'contact') => void;
  onSaved: () => void;
  /** Null for visitors. */
  email: string | null;
  /** True while an analysis is running. */
  busy: boolean;
  onLogin: () => void;
  onLogout: () => void;
  isAdmin: boolean;
  onAdmin: () => void;
}

export function NavBar({ screen, onHome, onSection, onSaved, email, busy, onLogin, onLogout, isAdmin, onAdmin }: Props) {
  return (
    <nav className="navbar" aria-label="Main">
      <div className="navbar-inner">
        <button type="button" className="plain brand" onClick={onHome}>The Tiebreaker</button>
        <div className="row">
          <button type="button" className="plain" onClick={() => onSection('about')}>About</button>
          {CONTACT_EMAIL && (
            <button type="button" className="plain" onClick={() => onSection('contact')}>Contact</button>
          )}
          <button type="button" className="plain" aria-current={screen === 'saved' ? 'page' : undefined}
            onClick={onSaved}>Saved Decisions</button>
          {isAdmin && (
            <button type="button" className="plain" aria-current={screen === 'admin' ? 'page' : undefined}
              onClick={onAdmin}>Admin</button>
          )}
          {email ? (
            <>
              <span className="account muted">{email}</span>
              <button type="button" className="plain" disabled={busy} onClick={onLogout}>Log out</button>
            </>
          ) : (
            <button type="button" className="plain" aria-current={screen === 'login' ? 'page' : undefined}
              onClick={onLogin}>Log in</button>
          )}
        </div>
      </div>
    </nav>
  );
}
