import style from './styles.module.scss';
import { TripRequest } from "../../../shared/entities/tripRequest";
import { useTripRequestsStore } from "../store";
import { KeyboardEvent, useEffect } from 'react';

type TripRequestListProps = {
    pendingTripRequestList: TripRequest[] | null
  };

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function TripRequestListView(props: TripRequestListProps) {
    const selectedTripRequest = useTripRequestsStore((s) => s.selected);
    const setSelectedTripRequest = useTripRequestsStore((s) => s.select);

    const setupTripRequest = (record: TripRequest) => {
        setSelectedTripRequest(record)
        console.log("record", record)
    };

    useEffect(() => {
        if (props.pendingTripRequestList && props.pendingTripRequestList.length > 0 && !selectedTripRequest) {
            setSelectedTripRequest(props.pendingTripRequestList[0])
        }
    }, [props.pendingTripRequestList, selectedTripRequest, setSelectedTripRequest]);
    
    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    // The text of a row gives the type of the request. A "Delete" request has a mark at its left edge also.
    return (
        <div className="mt-4 flex-column ss-list">
            {props.pendingTripRequestList && props.pendingTripRequestList.map((record: TripRequest) => {
                return (
                    <div
                        className={`ss-row ${record.requestType === "Delete" ? style.deleteRequest : ''} ${selectedTripRequest?.id === record.id ? 'ss-row--selected' : ''}`}
                        key={record.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setupTripRequest(record)}
                        onKeyDown={clickWithKeyboard}
                    >
                        <div className="ss-row_text">
                            <div className="ss-row_title">{record.tripName.length > 40 ? record.tripName.slice(0, 40) + "..." : record.tripName} - {record.requestType} </div>
                        </div>
                    </div>
                )})
            }
        </div>
    )
}
