import { createListStore } from '../../state/createListStore';
import { getAllPhotoWaits } from '../../api/supabase/photoWaitSupabaseCalls';
import { SeaLifePhoto } from '../../shared/entities/seaLifePhoto';

export const useSeaLifePhotosStore = createListStore<SeaLifePhoto>({
  fetchItems: getAllPhotoWaits,
});
