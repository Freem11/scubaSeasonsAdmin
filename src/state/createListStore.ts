import { create } from 'zustand';
import { registerReset } from './resetAllStores';

export type ListState<T> = {
  /** `null` = not read yet, or `reload` got no value. */
  items: T[] | null
  selected: T | null
};

export type ListActions<T> = {
  /** Reads the list from the server. Keeps the old list when the read gives no value. Logs a read error. */
  load: () => Promise<void>
  /**
   * Reads the list again after a write. Sets the list to the result with no check: no value gives `null`.
   * Does not catch a read error: the caller gets it, and the lines after the call do not run.
   */
  reload: () => Promise<void>
  select: (item: T | null) => void
  reset: () => void
};

export type ListStore<T> = ListState<T> & ListActions<T>;

type ListStoreOptions<T> = {
  fetchItems: () => Promise<T[] | null | undefined>
};

export function createListStore<T>({ fetchItems }: ListStoreOptions<T>) {
  let lastRequest = 0;

  const useListStore = create<ListStore<T>>()((set) => ({
    items: null,
    selected: null,

    load: async () => {
      const request = ++lastRequest;
      try {
        const items = await fetchItems();
        if (request !== lastRequest) return; // a newer read or a reset came after this one
        if (items) set({ items });
      } catch (e) {
        console.log({ title: 'Error', message: (e as Error).message });
      }
    },

    reload: async () => {
      const request = ++lastRequest;
      const items = await fetchItems();
      if (request !== lastRequest) return; // a newer read or a reset came after this one
      set({ items: items ?? null });
    },

    select: (item) => set({ selected: item }),

    reset: () => {
      lastRequest++;
      set({ items: null, selected: null });
    },
  }));

  registerReset(() => useListStore.getState().reset());

  return useListStore;
}
