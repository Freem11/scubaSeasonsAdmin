import { createListStore } from '../../state/createListStore';
import { getSpecies } from '../../api/supabase/speciesSupabaseCalls';
import { Species } from '../../shared/entities/species';

export const useSeaLifeHeadersStore = createListStore<Species>({
  fetchItems: getSpecies,
});
