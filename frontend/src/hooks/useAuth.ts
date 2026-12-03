import { useCallback, useEffect, useState } from 'react';
import { authenticate, endSession, fetchUser, type Account, type AuthMode } from '../api/auth';

/** Who is signed in. `email` is null for visitors. */
export function useAuth() {
  const [account, setAccount] = useState<Account | null>(null);
  /** False until the backend has first answered, or failed to. */
  const [ready, setReady] = useState(false);

  /** Asks the backend again, for example in case the sign-in has expired. Returns the email. */
  const refresh = useCallback(async () => {
    const found = await fetchUser();
    setAccount(found);
    return found?.email ?? null;
  }, []);

  useEffect(() => {
    // If the backend is down, carry on as a visitor.
    refresh()
      .catch(() => {})
      .finally(() => setReady(true));
  }, [refresh]);

  const signIn = async (mode: AuthMode, address: string, password: string) =>
    setAccount(await authenticate(mode, address, password));

  const logOut = async () => {
    await endSession();
    setAccount(null);
  };

  return { email: account?.email ?? null, isAdmin: account?.isAdmin ?? false, ready, refresh, signIn, logOut };
}
