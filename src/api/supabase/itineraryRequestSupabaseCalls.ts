import { supabase } from './supabase';

export const getAllItineraryRequest = async () => {
  const response = await supabase
  .from('itineraryRequests')
  .select()
  .is('approved', null);

  if (response.error) {
    console.log('couldn\'t do it: itinerary edit/delete request,', response.error);
  }

  return response;
};

// The two updates below return the changed rows (.select('id')). The database lets only an admin
// change a request: for other accounts it changes 0 rows and gives no error. The caller examines the list.
export const deleteItineraryRequest = async (id: number) => {
  const response = await supabase
  .from('itineraryRequests')
  .update({
    approved: false,
    updated_at: new Date(),
  })
  .eq('id',id)
  .select('id');

  if (response.error) {
    console.log('couldn\'t do it: itinerary edit/delete request,', response.error);
  }
 
  return {data: response.data, error: response.error};
};

export const approvedItineraryRequest = async (id: number, userId: string) => {
  const response = await supabase
  .from('itineraryRequests')
  .update({
    updated_at: new Date(),
    approved: true,
    approved_by: userId, 
  })
  .eq('id',id)
  .select('id');

  if (response.error) {
    console.log('couldn\'t do it: itinerary edit/delete request,', response.error);
  }
 
  return {data: response.data, error: response.error};
}
