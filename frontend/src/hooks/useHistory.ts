import { useCallback, useEffect, useRef, useState } from 'react';
import { parseHistory } from '../logic/validation';
import type { Decision } from '../types';

export const STORAGE_KEY = 'tiebreaker.history.v1';
export const SAVE_DELAY_MS = 600;
const MAX_ITEMS = 20;

/** Each account has its own list. Visitors who aren't signed in share the original one. */
export const storageKey = (owner: string | null) => (owner ? `${STORAGE_KEY}.user.${owner}` : STORAGE_KEY);

function load(key: string): { items: Decision[]; warning: string } {
  try {
    const raw = window.localStorage.getItem(key);
    const { items, skipped } = parseHistory(raw);
    if (!skipped || raw === null) return { items, warning: '' };
    // Keep a copy of the damaged data before it gets overwritten.
    window.localStorage.setItem(`${key}.damaged`, raw);
    return { items, warning: 'Some saved decisions were damaged and have been skipped.' };
  } catch {
    return { items: [], warning: "This browser won't allow saving, so decisions will be lost when you close the page." };
  }
}

interface Removed {
  item: Decision;
  position: number;
}

/** The list of saved decisions. Writes to the browser shortly after changes stop. */
export function useHistory(owner: string | null = null) {
  const key = storageKey(owner);
  const [initial] = useState(() => load(key));
  const [items, setItems] = useState(initial.items);
  const [warning, setWarning] = useState(initial.warning);
  const [removed, setRemoved] = useState<Removed | null>(null);
  const unsaved = useRef<Decision[] | null>(null);
  const lastWritten = useRef(initial.items);
  const shownKey = useRef(key);

  const flush = useCallback(() => {
    const pending = unsaved.current;
    if (!pending) return;
    try {
      window.localStorage.setItem(shownKey.current, JSON.stringify(pending));
      unsaved.current = null;
      lastWritten.current = pending;
      setWarning('');
    } catch {
      setWarning("Couldn't save your latest changes. Browser storage may be full or blocked.");
    }
  }, []);

  // When someone signs in or out, finish saving the old list, then show theirs.
  useEffect(() => {
    if (shownKey.current === key) return;
    flush();
    unsaved.current = null;
    shownKey.current = key;
    const next = load(key);
    lastWritten.current = next.items;
    setItems(next.items);
    setWarning(next.warning);
    setRemoved(null);
  }, [key, flush]);

  useEffect(() => {
    if (items === lastWritten.current) return;
    unsaved.current = items;
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [items, flush]);

  // Don't lose the last edit if the page closes before the timer fires.
  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [flush]);

  /** Adds a decision, or updates it, and moves it to the top. */
  const upsert = useCallback((decision: Decision) => {
    setItems((list) => [decision, ...list.filter((d) => d.id !== decision.id)].slice(0, MAX_ITEMS));
  }, []);

  const remove = (id: number) => {
    const position = items.findIndex((d) => d.id === id);
    if (position < 0) return;
    setRemoved({ item: items[position], position });
    setItems(items.filter((d) => d.id !== id));
  };

  const undo = () => {
    if (!removed) return;
    const next = items.filter((d) => d.id !== removed.item.id);
    next.splice(removed.position, 0, removed.item);
    setItems(next.slice(0, MAX_ITEMS));
    setRemoved(null);
  };

  return { items, warning, removed: removed?.item ?? null, upsert, remove, undo };
}
