import { useSyncExternalStore } from 'react';
import type { Store } from './storage';

export function useStore<T>(store: Store<T>): [T, Store<T>['set']] {
  return [useSyncExternalStore(store.subscribe, store.get), store.set];
}
