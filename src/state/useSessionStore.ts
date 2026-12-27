import { create } from 'zustand';
import { ActiveSession } from '../shared/entities/session';
import { resetAllStores } from './resetAllStores';

type SessionState = {
  session: ActiveSession | null
};

type SessionActions = {
  /** Sets the session. `null` ends the session and clears each other store. */
  setSession: (session: ActiveSession | null) => void
};

const initialState: SessionState = {
  session: null,
};

export const useSessionStore = create<SessionState & SessionActions>()((set) => ({
  ...initialState,

  setSession: (session) => {
    if (session) {
      set({ session });
      return;
    }
    set(initialState);
    resetAllStores();
  },
}));
