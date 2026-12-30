import { createListStore } from '../../state/createListStore';
import { getUnverifiedDiveSites } from '../../api/supabase/diveSiteSupabaseCalls';
import { DiveSite } from '../../shared/entities/diveSite';

/** The store of the tab "Dive Sites": the dive sites that are not verified. */
export const useDiveSitesStore = createListStore<DiveSite>({
  fetchItems: getUnverifiedDiveSites,
});
