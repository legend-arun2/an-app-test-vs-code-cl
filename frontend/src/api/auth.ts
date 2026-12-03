/** Talks to the backend's sign-in addresses. The sign-in cookie is handled by the browser. */
import { OFFLINE } from './analyze';

export type AuthMode = 'login' | 'signup';

export interface Account {
  email: string;
  isAdmin: boolean;
}

const toAccount = (body: { email?: string | null; is_admin?: boolean } | null): Account | null =>
  body?.email ? { email: body.email, isAdmin: Boolean(body.is_admin) } : null;

/** Sends a request to the backend and returns its answer, or throws its explanation. */
export async function call(path: string, details?: object, method = details ? 'POST' : 'GET') {
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, {
      method,
      headers: details ? { 'Content-Type': 'application/json' } : undefined,
      body: details ? JSON.stringify(details) : undefined,
    });
  } catch {
    throw new Error(OFFLINE);
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof body?.detail === 'string' ? body.detail : OFFLINE);
  return body;
}

/** Whoever is signed in, or null. */
export const fetchUser = async (): Promise<Account | null> => toAccount(await call('auth/me'));

export const authenticate = async (mode: AuthMode, email: string, password: string): Promise<Account | null> =>
  toAccount(await call(`auth/${mode}`, { email, password }));

export const endSession = async (): Promise<void> => {
  await call('auth/logout', undefined, 'POST');
};
