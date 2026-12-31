import { createListStore } from '../../state/createListStore';
import { getAllReviewPhotosWithReviewInfo } from '../../api/supabase/diveSiteReviewSupabaseCalls';
import { ReviewPhotoWithInfo } from '../../shared/entities/reviewPhotoWithInfo';

export const useReviewPhotosStore = createListStore<ReviewPhotoWithInfo>({
  fetchItems: getAllReviewPhotosWithReviewInfo,
});
