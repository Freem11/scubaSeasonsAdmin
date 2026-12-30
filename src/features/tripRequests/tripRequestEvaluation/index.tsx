
import { useContext, useEffect, useState } from "react";

import { SelectedTripRequestContext } from "../../../state/tripRequestEvals/selectedTripRequestContext";
import { deleteItinerary, getItineraryByIdRequest, updateItinerary } from "../../../api/supabase/itinerarySupabaseCalls";
import { TripRequest } from "../../../shared/entities/tripRequest";
import {  approvedItineraryRequest, deleteItineraryRequest, getAllItineraryRequest } from "../../../api/supabase/itineraryRequestSupabaseCalls";
import { TripRequestsContext } from "../../../state/tripRequestEvals/tripRequestContext";
import { SessionContext } from "../../../state/sessionContext";
import { toast } from "react-toastify";
import TripRequestEvalView from "./view";
import { Form } from "./form";

export default function TripRequestEval() {
    const { selectedTripRequest, setSelectedTripRequest } = useContext(SelectedTripRequestContext)
    const { setTripRequests} = useContext(TripRequestsContext)
    const { activeSession } = useContext(SessionContext)
    const [oldTripValues, setOldTripValues] = useState<TripRequest | null>(null)

    const validateTripRequest = async (id: number | undefined, formData: Form) => {
        // Stop before the first write: an approval must record the approver.
        const approverId = activeSession?.user?.id;
        if (!approverId) {
            toast.error("Trip request not approved: no signed-in user id. Sign in again.");
            return;
        }

        await updateItinerary({
            id: formData.id || id,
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

        await approvedItineraryRequest(id || formData.id as number, approverId);

        // The request stays approved. Only "Reject" sets approved to false.
        if (id || formData.id){
            await deleteItinerary(formData);
        }
        const updatedTripRequests = await getAllItineraryRequest();
        setTripRequests(updatedTripRequests.data);
        setSelectedTripRequest(null);
    }

    const rejectTripRequest = async (id: number | undefined) => {
        if (id) {
            await deleteItineraryRequest(id);
            const updatedTripRequests = await getAllItineraryRequest();
            setTripRequests(updatedTripRequests.data);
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
            setSelectedTripRequest(null)
        }
    }, [setSelectedTripRequest]);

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