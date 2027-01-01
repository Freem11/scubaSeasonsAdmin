import { afterEach, describe, expect, it, vi } from 'vitest';
import { createListStore } from './createListStore';
import { resetAllStores } from './resetAllStores';

type Row = { id: number };

/** A promise that the test completes by hand, to put two reads in a known order. */
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createListStore', () => {
  it('starts with no list and no selection', () => {
    const useStore = createListStore<Row>({ fetchItems: async () => [] });

    expect(useStore.getState().items).toBeNull();
    expect(useStore.getState().selected).toBeNull();
  });

  describe('load', () => {
    it('sets the list to the rows that the read gives', async () => {
      const useStore = createListStore<Row>({ fetchItems: async () => [{ id: 1 }, { id: 2 }] });

      await useStore.getState().load();

      expect(useStore.getState().items).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it('sets an empty list when the read gives no rows', async () => {
      const useStore = createListStore<Row>({ fetchItems: async () => [] });

      await useStore.getState().load();

      expect(useStore.getState().items).toEqual([]);
    });

    it.each([null, undefined])('keeps the old list when the read gives %s', async (noValue) => {
      const fetchItems = vi.fn<() => Promise<Row[] | null | undefined>>();
      fetchItems.mockResolvedValueOnce([{ id: 1 }]).mockResolvedValueOnce(noValue);
      const useStore = createListStore<Row>({ fetchItems });

      await useStore.getState().load();
      await useStore.getState().load();

      expect(fetchItems).toHaveBeenCalledTimes(2);
      expect(useStore.getState().items).toEqual([{ id: 1 }]);
    });

    it('logs a read error, does not throw, and keeps the old list', async () => {
      const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
      const fetchItems = vi.fn<() => Promise<Row[]>>();
      fetchItems.mockResolvedValueOnce([{ id: 1 }]).mockRejectedValueOnce(new Error('read failed'));
      const useStore = createListStore<Row>({ fetchItems });

      await useStore.getState().load();
      await expect(useStore.getState().load()).resolves.toBeUndefined();

      expect(log).toHaveBeenCalledWith({ title: 'Error', message: 'read failed' });
      expect(useStore.getState().items).toEqual([{ id: 1 }]);
    });

    it('ignores the result of an old read that completes after a newer read', async () => {
      const oldRead = deferred<Row[]>();
      const newRead = deferred<Row[]>();
      const fetchItems = vi.fn<() => Promise<Row[]>>();
      fetchItems.mockReturnValueOnce(oldRead.promise).mockReturnValueOnce(newRead.promise);
      const useStore = createListStore<Row>({ fetchItems });

      const first = useStore.getState().load();
      const second = useStore.getState().load();
      newRead.resolve([{ id: 2 }]);
      await second;
      oldRead.resolve([{ id: 1 }]);
      await first;

      expect(useStore.getState().items).toEqual([{ id: 2 }]);
    });
  });

  describe('reload', () => {
    it('sets the list to the rows that the read gives', async () => {
      const useStore = createListStore<Row>({ fetchItems: async () => [{ id: 3 }] });

      await useStore.getState().reload();

      expect(useStore.getState().items).toEqual([{ id: 3 }]);
    });

    it.each([null, undefined])('sets the list to null when the read gives %s', async (noValue) => {
      const fetchItems = vi.fn<() => Promise<Row[] | null | undefined>>();
      fetchItems.mockResolvedValueOnce([{ id: 1 }]).mockResolvedValueOnce(noValue);
      const useStore = createListStore<Row>({ fetchItems });

      await useStore.getState().load();
      await useStore.getState().reload();

      expect(useStore.getState().items).toBeNull();
    });

    it('gives a read error to the caller and keeps the old list', async () => {
      const fetchItems = vi.fn<() => Promise<Row[]>>();
      fetchItems.mockResolvedValueOnce([{ id: 1 }]).mockRejectedValueOnce(new Error('read failed'));
      const useStore = createListStore<Row>({ fetchItems });

      await useStore.getState().load();

      await expect(useStore.getState().reload()).rejects.toThrow('read failed');
      expect(useStore.getState().items).toEqual([{ id: 1 }]);
    });

    it('ignores the result of an old load that completes after the reload', async () => {
      const oldRead = deferred<Row[]>();
      const fetchItems = vi.fn<() => Promise<Row[]>>();
      fetchItems.mockReturnValueOnce(oldRead.promise).mockResolvedValueOnce([{ id: 2 }]);
      const useStore = createListStore<Row>({ fetchItems });

      const load = useStore.getState().load();
      await useStore.getState().reload();
      oldRead.resolve([{ id: 1 }]);
      await load;

      expect(useStore.getState().items).toEqual([{ id: 2 }]);
    });
  });

  describe('select', () => {
    it('sets the selection and clears it with null', () => {
      const useStore = createListStore<Row>({ fetchItems: async () => [] });

      useStore.getState().select({ id: 5 });
      expect(useStore.getState().selected).toEqual({ id: 5 });

      useStore.getState().select(null);
      expect(useStore.getState().selected).toBeNull();
    });

    it('does not change the list', async () => {
      const useStore = createListStore<Row>({ fetchItems: async () => [{ id: 1 }] });
      await useStore.getState().load();

      useStore.getState().select({ id: 1 });

      expect(useStore.getState().items).toEqual([{ id: 1 }]);
    });
  });

  describe('reset', () => {
    it('clears the list and the selection', async () => {
      const useStore = createListStore<Row>({ fetchItems: async () => [{ id: 1 }] });
      await useStore.getState().load();
      useStore.getState().select({ id: 1 });

      useStore.getState().reset();

      expect(useStore.getState().items).toBeNull();
      expect(useStore.getState().selected).toBeNull();
    });

    it('ignores the result of a read that started before the reset', async () => {
      const read = deferred<Row[]>();
      const useStore = createListStore<Row>({ fetchItems: () => read.promise });

      const load = useStore.getState().load();
      useStore.getState().reset();
      read.resolve([{ id: 1 }]);
      await load;

      expect(useStore.getState().items).toBeNull();
    });
  });

  it('registers each store, so resetAllStores clears them all', async () => {
    const useFirst = createListStore<Row>({ fetchItems: async () => [{ id: 1 }] });
    const useSecond = createListStore<Row>({ fetchItems: async () => [{ id: 2 }] });
    await useFirst.getState().load();
    await useSecond.getState().load();
    useSecond.getState().select({ id: 2 });

    resetAllStores();

    expect(useFirst.getState().items).toBeNull();
    expect(useSecond.getState().items).toBeNull();
    expect(useSecond.getState().selected).toBeNull();
  });
});
