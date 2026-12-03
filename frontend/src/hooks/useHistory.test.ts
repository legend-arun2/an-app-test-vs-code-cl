import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EXAMPLES } from '../data/examples';
import { SAVE_DELAY_MS, STORAGE_KEY, storageKey, useHistory } from './useHistory';

const make = (id: number) => ({ ...EXAMPLES[0], id });
const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as { id: number }[];
const wait = () => act(() => void vi.advanceTimersByTime(SAVE_DELAY_MS));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('saves only after changes stop', () => {
  const write = vi.spyOn(Storage.prototype, 'setItem');
  const { result } = renderHook(() => useHistory());
  for (const decision of ['a', 'ab', 'abc']) act(() => result.current.upsert({ ...make(1), decision }));
  expect(write).not.toHaveBeenCalled();
  wait();
  expect(write).toHaveBeenCalledTimes(1);
  expect(stored()).toHaveLength(1);
});

it('saves at once when the page closes', () => {
  const { result } = renderHook(() => useHistory());
  act(() => result.current.upsert(make(1)));
  act(() => void window.dispatchEvent(new Event('pagehide')));
  expect(stored()).toHaveLength(1);
});

it('keeps a separate list for each account', () => {
  const { result, rerender } = renderHook((owner: string | null) => useHistory(owner), { initialProps: null as string | null });
  act(() => result.current.upsert(make(1)));
  rerender('a@example.test'); // signs in before the visitor's change was written
  expect(stored().map((d) => d.id)).toEqual([1]);
  expect(result.current.items).toEqual([]);
  act(() => result.current.upsert(make(2)));
  wait();
  rerender(null);
  expect(result.current.items.map((d) => d.id)).toEqual([1]);
  expect(localStorage.getItem(storageKey('a@example.test'))).toContain('"id":2');
});

it('can undo a delete', () => {
  const { result } = renderHook(() => useHistory());
  act(() => result.current.upsert(make(1)));
  act(() => result.current.upsert(make(2)));
  act(() => result.current.remove(1));
  expect(result.current.items.map((d) => d.id)).toEqual([2]);
  act(() => result.current.undo());
  wait();
  expect(stored().map((d) => d.id)).toEqual([2, 1]);
});

it('warns about damaged data and keeps a copy', () => {
  localStorage.setItem(STORAGE_KEY, '{oops');
  const { result } = renderHook(() => useHistory());
  expect(result.current.warning).toMatch(/damaged/);
  expect(localStorage.getItem(`${STORAGE_KEY}.damaged`)).toBe('{oops');
});

it('does not erase what another tab saved', () => {
  const first = renderHook(() => useHistory());
  const second = renderHook(() => useHistory());
  act(() => first.result.current.upsert(make(1)));
  wait();
  act(() => second.result.current.upsert(make(2)));
  wait();
  expect(stored().map((d) => d.id)).toEqual([2, 1]);
});

it('shows what another tab saved', () => {
  const { result } = renderHook(() => useHistory());
  const newValue = JSON.stringify([make(7)]);
  localStorage.setItem(STORAGE_KEY, newValue);
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue })));
  expect(result.current.items.map((d) => d.id)).toEqual([7]);
});

it('warns when saving fails', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('full');
  });
  const { result } = renderHook(() => useHistory());
  act(() => result.current.upsert(make(1)));
  wait();
  expect(result.current.warning).toMatch(/Couldn't save/);
});
