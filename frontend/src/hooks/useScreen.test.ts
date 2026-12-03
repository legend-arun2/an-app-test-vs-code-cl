import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { screenFromHash, useScreen } from './useScreen';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('reads the page from the address', () => {
  expect(screenFromHash('#/saved')).toBe('saved');
  expect(screenFromHash('')).toBe('home');
  expect(screenFromHash('#/nonsense')).toBe('home');
});

it('writes the page into the address', () => {
  const { result } = renderHook(() => useScreen());
  act(() => result.current.go('options'));
  expect(window.location.hash).toBe('#/options');
  act(() => result.current.go('home'));
  expect(window.location.hash).toBe('');
  expect(result.current.screen).toBe('home');
});

it('leaves a finished page without adding a second copy of the one before', async () => {
  const { result } = renderHook(() => useScreen());
  act(() => result.current.go('options'));
  act(() => result.current.go('login'));
  const back = vi.spyOn(window.history, 'back');
  act(() => result.current.leave('options'));
  expect(back).toHaveBeenCalled();
  await waitFor(() => expect(result.current.screen).toBe('options'));
});

it('redirects when the finished page was opened from somewhere else', () => {
  const { result } = renderHook(() => useScreen());
  act(() => result.current.go('login'));
  act(() => result.current.leave('admin'));
  expect(result.current.screen).toBe('admin');
});

it('follows the Back button', () => {
  const { result } = renderHook(() => useScreen());
  act(() => {
    window.history.replaceState(null, '', '#/results');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(result.current.screen).toBe('results');
});
