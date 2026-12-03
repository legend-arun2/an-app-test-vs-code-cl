import { useCallback, useEffect, useState } from 'react';
import { authenticate, endSession, fetchUser, type Account, type AuthMode } from '../api/auth';

/** How long to wait before asking again, in turn. The last one repeats. */
export const RETRY_MS = [2000, 5000, 15000, 30000];

/** Who is signed in. `email` is null for visitors. */
export function useAuth() {
  const [account, setAccount] = useState<Account | null>(null);
  /** False until the backend has first answered. */
  const [ready, setReady] = useState(false);
  /** True while the backend can't be asked who is signed in. */
  const [connecting, setConnecting] = useState(false);

  /** Asks the backend again, for example in case the sign-in has expired. Returns the email. */
  const refresh = useCallback(async () => {
    const found = await fetchUser();
    setAccount(found);
    return found?.email ?? null;
  }, []);

  // Until the backend answers, act as a visitor but keep asking.
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const ask = (attempt: number) => {
      refresh().then(
        () => {
          if (stopped) return;
          setReady(true);
          setConnecting(false);
        },
        () => {
          if (stopped) return;
          setConnecting(true);
          timer = setTimeout(() => ask(attempt + 1), RETRY_MS[Math.min(attempt, RETRY_MS.length - 1)]);
        },
      );
    };
    ask(0);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [refresh]);

  const signIn = async (mode: AuthMode, address: string, password: string) =>
    setAccount(await authenticate(mode, address, password));

  const logOut = async () => {
    await endSession();
    setAccount(null);
  };

  return {
    email: account?.email ?? null, isAdmin: account?.isAdmin ?? false, ready, connecting, refresh, signIn, logOut,
  };
}
