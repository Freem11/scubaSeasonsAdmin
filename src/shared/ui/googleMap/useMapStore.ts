import { create } from 'zustand';
import { registerReset } from '../../../state/resetAllStores';
import { getDiveShops } from '../../../api/supabase/diveShopSupabaseCalls';
import { getDiveSitesBasic } from '../../../api/supabase/diveSiteSupabaseCalls';
import { DiveSiteBasic } from '../../entities/diveSite';
import { DiveShop, DiveShopBasic } from '../../entities/diveShop';
import { GPSBubble } from '../../entities/GPSBubble';
import { PagedCollection } from '../../entities/pagedCollection';

// The store of the shared map. It is written by hand: its state is not a list with one selected row.
// The state has parts. Each part has a comment line with its name in `MapState`, in `MapActions`,
// in `initialState` and in the actions of the store. Add a new part below the last part, in each of the four places.

type MapState = {
  // The gold markers
  /** The dive sites that the map shows with a gold marker. A list view puts no site or one site here. */
  proposedSites: DiveSiteBasic[]
  /** The dive shops that the map shows with a gold marker. A list view puts no shop or one shop here. */
  proposedShops: DiveShopBasic[]

  // The data of the map area
  /** The dive sites of the area that the map shows. `items` is `null` before the first read. */
  diveSites: PagedCollection<DiveSiteBasic>
  /** The dive shops of the area that the map shows. `items` is `null` before the first read. */
  diveShops: PagedCollection<DiveShop>
};

type MapActions = {
  // The gold markers
  /** Shows one dive site with a gold marker. Removes the gold marker of a dive shop. */
  showSite:      (site: DiveSiteBasic) => void
  /** Shows one dive shop with a gold marker. Removes the gold marker of a dive site. */
  showShop:      (shop: DiveShopBasic) => void
  /** Removes each gold marker. */
  clearProposed: () => void

  // The data of the map area
  /**
   * Reads the dive sites and the dive shops of an area from the server. Each call starts one read of the shops
   * and one read of the sites. Each read writes its list when its answer comes.
   * The answer of a read is not written if a newer call or a reset came before it.
   */
  loadForBounds: (bounds: google.maps.LatLngBounds) => void

  /** Puts each part of the store back to its first state. `resetAllStores` calls it when the session ends. */
  reset: () => void
};

const initialState: MapState = {
  // The gold markers
  proposedSites: [],
  proposedShops: [],

  // The data of the map area
  diveSites: new PagedCollection<DiveSiteBasic>(),
  diveShops: new PagedCollection<DiveShop>(),
};

// The data of the map area: the number of the newest call of `loadForBounds`. Each call and each reset adds 1.
// A read keeps the number of its call. When its answer comes, the read writes the answer only if that number
// is still the newest. The number is not in the state: `reset` puts the state back, and this number must only go up.
let areaReadNumber = 0;

export const useMapStore = create<MapState & MapActions>()((set) => ({
  ...initialState,

  // The gold markers
  showSite:      (site) => set({ proposedSites: [site], proposedShops: [] }),
  showShop:      (shop) => set({ proposedSites: [], proposedShops: [shop] }),
  clearProposed: () => set({ proposedSites: [], proposedShops: [] }),

  // The data of the map area
  loadForBounds: (bounds) => {
    areaReadNumber += 1;
    const readNumber = areaReadNumber;

    set((state) => ({
      diveShops: { ...state.diveShops, isLoading: true },
      diveSites: { ...state.diveSites, isLoading: true },
    }));

    const readShops = async () => {
      // TODO: add pagination to diveshops
      const bubble = GPSBubble.createFromBoundaries(bounds);
      const items = await getDiveShops(bubble);
      if (readNumber !== areaReadNumber) {
        return;
      }
      set((state) => ({ diveShops: PagedCollection.updateItems(state.diveShops, items, true) }));
    };

    const readSites = async () => {
      const bubble = GPSBubble.createFromBoundaries(bounds);
      const items = await GPSBubble.getItemsInGpsBubble(getDiveSitesBasic, bubble);
      if (readNumber !== areaReadNumber) {
        return;
      }
      set((state) => ({ diveSites: PagedCollection.updateItems(state.diveSites, items, true) }));
    };

    // The two reads run at the same time, and no read waits for the other. The shops start first, then the sites.
    readShops();
    readSites();
  },

  reset: () => {
    // A read that is in flight must not write its answer after the reset.
    areaReadNumber += 1;
    set(initialState);
  },
}));

registerReset(() => useMapStore.getState().reset());
