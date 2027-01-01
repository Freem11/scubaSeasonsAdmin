import { toast } from 'react-toastify';
import { createListStore } from '../../state/createListStore';
import { getAllItineraryRequest } from '../../api/supabase/itineraryRequestSupabaseCalls';
import { TripRequest } from '../../shared/entities/tripRequest';

export const useTripRequestsStore = createListStore<TripRequest>({
  // The read gives `{ data, error }`. With a read error, `data` is `null` and a toast shows the error.
  fetchItems: async () => {
    const records = await getAllItineraryRequest();

    if (records.error) {
      toast.error(records.error.message);
    }

    return records.data;
  },
});
