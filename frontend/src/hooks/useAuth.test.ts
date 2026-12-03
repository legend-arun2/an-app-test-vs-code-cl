import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { RETRY_MS, useAuth } from './useAuth';

const reply = (body: unknown, status = 200) => new Response(status === 204 ? null : JSON.stringify(body), { status });
const server = (...replies: Response[]) => {
  const fetch = vi.fn();
  replies.forEach((r) => fetch.mockResolvedValueOnce(r));
  vi.stubGlobal('fetch', fetch);
  return fetch;
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('keeps asking when the backend cannot answer at first', async () => {
  vi.useFakeTimers();
  server(reply({ detail: 'asleep' }, 503), reply({ email: 'a@example.test' }));
  const { result } = renderHook(() => useAuth());
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(result.current.connecting).toBe(true);
  expect(result.current.ready).toBe(false);
  await act(() => vi.advanceTimersByTimeAsync(RETRY_MS[0]));
  expect(result.current.email).toBe('a@example.test');
  expect(result.current.connecting).toBe(false);
});

it('finds who is already signed in, and logs out', async () => {
  const fetch = server(reply({ email: 'a@example.test' }), reply(null, 204));
  const { result } = renderHook(() => useAuth());
  await waitFor(() => expect(result.current.email).toBe('a@example.test'));
  await act(() => result.current.logOut());
  expect(result.current.email).toBeNull();
  expect(fetch).toHaveBeenLastCalledWith('/api/auth/logout', expect.objectContaining({ method: 'POST' }));
});

it('knows whether the account is the admin', async () => {
  server(reply({ email: null }), reply({ email: 'boss@example.test', is_admin: true }));
  const { result } = renderHook(() => useAuth());
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(result.current.isAdmin).toBe(false);
  await act(() => result.current.signIn('login', 'boss@example.test', 'x'));
  expect(result.current.isAdmin).toBe(true);
});

it('passes on the reason signing in failed', async () => {
  server(reply({ email: null }), reply({ detail: 'Wrong email or password.' }, 401));
  const { result } = renderHook(() => useAuth());
  await expect(result.current.signIn('login', 'a@example.test', 'x')).rejects.toThrow('Wrong email or password.');
  expect(result.current.email).toBeNull();
});
