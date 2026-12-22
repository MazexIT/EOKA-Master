import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { createStore, resetAllData } from './storage';

const schema = z.object({ list: z.array(z.string()), key: z.string().default('j') });
const fallback = { list: [], key: 'j' };

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  resetAllData();
});

describe('saved data', () => {
  it('keeps a value between visits', () => {
    createStore('a', schema, fallback).set({ list: ['x'], key: 'k' });
    expect(createStore('a', schema, fallback).get()).toEqual({ list: ['x'], key: 'k' });
  });

  it.each(['{}', 'null', '5', '{"list":null}', '{broken'])('survives damaged data: %s', (saved) => {
    localStorage.setItem('eoka.a', saved);
    expect(createStore('a', schema, fallback).get()).toEqual(fallback);
  });

  it('fills in a field that an older version did not save', () => {
    localStorage.setItem('eoka.a', '{"list":["x"]}');
    expect(createStore('a', schema, fallback).get()).toEqual({ list: ['x'], key: 'j' });
  });

  it('works when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const store = createStore('a', schema, fallback);
    store.set({ list: ['x'], key: 'j' });
    expect(store.get().list).toEqual(['x']);
    expect(createStore('a', schema, fallback).get().list).toEqual(['x']);
  });

  it('resets only this app and tells open pages', () => {
    localStorage.setItem('other', 'keep');
    const store = createStore('a', schema, fallback);
    store.set({ list: ['x'], key: 'j' });
    const listener = vi.fn();
    store.subscribe(listener);
    resetAllData();
    expect(store.get()).toEqual(fallback);
    expect(listener).toHaveBeenCalled();
    expect(localStorage.getItem('other')).toBe('keep');
  });
});
