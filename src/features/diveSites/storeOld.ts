import { createListStore } from '../../state/createListStore';
import { getAllDiveSiteWaits } from '../../api/supabase/diveSiteWaitSupabaseCalls';
import { DiveSite } from '../../shared/entities/diveSite';

/** The store of the tab "Dive Sites OLD": the dive sites that wait for a review. */
export const useDiveSitesOldStore = createListStore<DiveSite>({
  fetchItems: getAllDiveSiteWaits,
});
