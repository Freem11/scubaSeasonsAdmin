
import { useEffect, useState } from "react";

import { useTripRequestsStore } from "../store";
import { deleteItinerary, getItineraryByIdRequest, updateItinerary } from "../../../api/supabase/itinerarySupabaseCalls";
import { TripRequest } from "../../../shared/entities/tripRequest";
import {  approvedItineraryRequest, deleteItineraryRequest } from "../../../api/supabase/itineraryRequestSupabaseCalls";
import { useSessionStore } from "../../../state/useSessionStore";
import { toast } from "react-toastify";
import screenData from "../../../shared/strings.json";
import TripRequestEvalView from "./view";
import { Form } from "./form";

// A write that the row rules of the database stop gives no error. It changes 0 rows.
const changedNoRows = (rows: unknown[] | null) => !rows || rows.length === 0;

export default function TripRequestEval() {
    const selectedTripRequest = useTripRequestsStore((s) => s.selected);
    const select = useTripRequestsStore((s) => s.select);
    // `reload`, not `load`: the read after a write sets the list with no check, as before the store.
    const reload = useTripRequestsStore((s) => s.reload);
    const session = useSessionStore((s) => s.session)
    const [oldTripValues, setOldTripValues] = useState<TripRequest | null>(null)

    const validateTripRequest = async (id: number | undefined, formData: Form) => {
        // Stop before the first write: an approval must record the approver.
        const approverId = session?.user?.id;
        if (!approverId) {
            toast.error("Trip request not approved: no signed-in user id. Sign in again.");
            return;
        }

        // The request write goes first. Only an admin can change a request, so an approval
        // that fails stops here, before the trip write.
        const approval = await approvedItineraryRequest(id || formData.id as number, approverId);
        if (approval.error || changedNoRows(approval.data)) {
            toast.error(`${screenData.TripRequests.notApproved} ${approval.error?.message ?? screenData.TripRequests.requestNoRows}`);
            return;
        }

        const tripChange = await updateItinerary({
            startDate: formData.startDate,
            endDate: formData.endDate,
            tripName: formData.tripName,
            siteList: formData.siteList,
            description: formData.description,
            price: formData.price,
            BookingPage: formData.BookingPage,
            created_at: new Date(),
            deleted_at: null,
            requestType: formData.requestType,
            OriginalItineraryID: formData.OriginalItineraryID
        });
        if (tripChange.error || changedNoRows(tripChange.data)) {
            // The request is approved now, so the list reload below still runs.
            toast.error(`${screenData.TripRequests.tripUpdateFailed} ${tripChange.error?.message ?? screenData.TripRequests.tripNoRows}`);
        }

        // The request stays approved. Only "Reject" sets approved to false.
        if (id || formData.id){
            await deleteItinerary(formData);
        }
        await reload();
        select(null);
    }

    const rejectTripRequest = async (id: number | undefined) => {
        if (id) {
            const rejection = await deleteItineraryRequest(id);
            // A write error or 0 changed rows: an error toast shows and the user stays on the record.
            if (rejection.error || changedNoRows(rejection.data)) {
                toast.error(`${screenData.TripRequests.notRejected} ${rejection.error?.message ?? screenData.TripRequests.requestNoRows}`);
                return;
            }
            await reload();
            // No selection = the shell shows the list again.
            select(null);
        }
    }

    useEffect(() => {
        getOldTripRequest(selectedTripRequest?.OriginalItineraryID);
    },[selectedTripRequest]);

    const getOldTripRequest = async (id: number | undefined) => {
        if(id){
            const data = await getItineraryByIdRequest(id);
            setOldTripValues(data[0]);
        }
    }

    useEffect(() => {
        return () => {
            select(null)
        }
    }, [select]);

    return (
        <TripRequestEvalView
            validateTripRequest={validateTripRequest}
            rejectTripRequest={rejectTripRequest}
            record={selectedTripRequest}
            updatedValues={{
                id: selectedTripRequest?.id,
                requestType: selectedTripRequest?.requestType,
                startDate: selectedTripRequest?.startDate,
                endDate: selectedTripRequest?.endDate,
                tripName: selectedTripRequest?.tripName,
                siteList: selectedTripRequest?.siteList,
                description: selectedTripRequest?.description,
                price: selectedTripRequest?.price,
                BookingPage: selectedTripRequest?.BookingPage,
                OriginalItineraryID: selectedTripRequest?.OriginalItineraryID
            }}
            oldValues={{
                id: oldTripValues?.id,
                startDate: oldTripValues?.startDate,
                endDate: oldTripValues?.endDate,
                tripName: oldTripValues?.tripName,
                siteList: oldTripValues?.siteList,
                description: oldTripValues?.description,
                price: oldTripValues?.price,
                BookingPage: oldTripValues?.BookingPage,
                OriginalItineraryID: oldTripValues?.OriginalItineraryID,
                requestType: oldTripValues?.requestType
            }}
        />
    )
}