import { act, cleanup, renderHook } from '@testing-library/react';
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

it('follows the Back button', () => {
  const { result } = renderHook(() => useScreen());
  act(() => {
    window.history.replaceState(null, '', '#/results');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(result.current.screen).toBe('results');
});
