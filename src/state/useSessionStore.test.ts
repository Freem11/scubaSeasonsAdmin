import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSession } from '../shared/entities/session';
import { createListStore } from './createListStore';
import { registerReset } from './resetAllStores';
import { useSessionStore } from './useSessionStore';

// Invented values. No real token and no real account.
const session: ActiveSession = {
  access_token:  'test-access-token',
  refresh_token: 'test-refresh-token',
  token_type:    'bearer',
  expires_in:    3600,
  user:          { id: 'test-user-id', created_at: '2026-01-01T00:00:00Z', user_metadata: {} },
};

beforeEach(() => {
  useSessionStore.setState({ session: null });
});

describe('useSessionStore', () => {
  it('starts with no session', () => {
    expect(useSessionStore.getState().session).toBeNull();
  });

  it('keeps the session that setSession gets', () => {
    useSessionStore.getState().setSession(session);

    expect(useSessionStore.getState().session).toBe(session);
  });

  it('does not reset the other stores when a session starts', () => {
    const reset = vi.fn();
    registerReset(reset);

    useSessionStore.getState().setSession(session);

    expect(reset).not.toHaveBeenCalled();
  });

  it('clears the session and each list store when the session ends', async () => {
    const useList = createListStore<{ id: number }>({ fetchItems: async () => [{ id: 1 }] });
    await useList.getState().load();
    useList.getState().select({ id: 1 });
    useSessionStore.getState().setSession(session);

    useSessionStore.getState().setSession(null);

    expect(useSessionStore.getState().session).toBeNull();
    expect(useList.getState().items).toBeNull();
    expect(useList.getState().selected).toBeNull();
  });
});
