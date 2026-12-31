import { create } from 'zustand';
import { registerReset } from '../../../state/resetAllStores';
import { DiveSiteBasic } from '../../entities/diveSite';
import { DiveShopBasic } from '../../entities/diveShop';

// The store of the shared map. It is written by hand: its state is not a list with one selected row.
// The state has parts. Each part has a comment line with its name in `MapState`, in `MapActions`,
// in `initialState` and in the actions of the store. Add a new part below the last part, in each of the four places.

type MapState = {
  // The gold markers
  /** The dive sites that the map shows with a gold marker. A list view puts no site or one site here. */
  proposedSites: DiveSiteBasic[]
  /** The dive shops that the map shows with a gold marker. A list view puts no shop or one shop here. */
  proposedShops: DiveShopBasic[]
};

type MapActions = {
  // The gold markers
  /** Shows one dive site with a gold marker. Removes the gold marker of a dive shop. */
  showSite:      (site: DiveSiteBasic) => void
  /** Shows one dive shop with a gold marker. Removes the gold marker of a dive site. */
  showShop:      (shop: DiveShopBasic) => void
  /** Removes each gold marker. */
  clearProposed: () => void

  /** Puts each part of the store back to its first state. `resetAllStores` calls it when the session ends. */
  reset: () => void
};

const initialState: MapState = {
  // The gold markers
  proposedSites: [],
  proposedShops: [],
};

export const useMapStore = create<MapState & MapActions>()((set) => ({
  ...initialState,

  // The gold markers
  showSite:      (site) => set({ proposedSites: [site], proposedShops: [] }),
  showShop:      (shop) => set({ proposedSites: [], proposedShops: [shop] }),
  clearProposed: () => set({ proposedSites: [], proposedShops: [] }),

  reset: () => set(initialState),
}));

registerReset(() => useMapStore.getState().reset());
