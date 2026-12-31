import { useEffect } from "react";
import { useTripRequestsStore } from "../store";
import TripRequestListView from "./view";

export default function TripRequestList() {
    const tripRequests = useTripRequestsStore((s) => s.items);
    const load = useTripRequestsStore((s) => s.load);

    useEffect(() => {
        load();
    }, [load]);
    
  return (
        <TripRequestListView pendingTripRequestList={tripRequests}/>
  )
}