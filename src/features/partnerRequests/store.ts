import { createListStore } from '../../state/createListStore';
import { partnerRequests } from '../../api/supabase/partnerRequestSupabaseCalls';
import { PartnerRequest } from '../../shared/entities/partnerRequest';

export const usePartnerRequestsStore = createListStore<PartnerRequest>({
  // The read gives `{ data, error }`. With a read error, `data` is `null` and the error goes to the console.
  fetchItems: async () => {
    const response = await partnerRequests();

    if (response.error) {
      console.log({ title: 'Error', message: response.error.message });
    }

    return response.data;
  },
});
