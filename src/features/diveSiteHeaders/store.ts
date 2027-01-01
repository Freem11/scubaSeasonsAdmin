import { createListStore } from '../../state/createListStore';
import { getDiveSitesWithHeaders } from '../../api/supabase/diveSiteHeadersSupabaseCalls';
import { DiveSiteWithHeader } from '../../shared/entities/diveSiteWithHeader';

export const useDiveSiteHeadersStore = createListStore<DiveSiteWithHeader>({
  fetchItems: getDiveSitesWithHeaders,
});
