import { KeyboardEvent, useCallback, useContext, useEffect } from 'react';

import { PartnerRequest } from '../../../shared/entities/partnerRequest';
import { MapContext } from '../../../shared/ui/googleMap/mapContext';
import { usePartnerRequestsStore } from '../store';
import { ShopsArrayContext } from '../../../state/shopsArrayContext';
import { SitesArrayContext } from '../../../state/sitesArrayContext';


type PartnerRequestListProps = {
    partnerRequestsList: PartnerRequest[] | null;
};

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function PartnerRequestListView(props: PartnerRequestListProps) {
    const { setInitialPoint, mapRef } = useContext(MapContext);
    const selectedPartnerRequest = usePartnerRequestsStore((s) => s.selected);
    const setSelectedPartnerRequest = usePartnerRequestsStore((s) => s.select);
    const { setShopsArray } = useContext(ShopsArrayContext);
    const { setSitesArray } = useContext(SitesArrayContext);

    const setupMap = useCallback((record: PartnerRequest) => {
        setShopsArray([
            {
                id: record.id,
                lat: record.latitude,
                lng: record.longitude,
                orgname: record.businessName,
            },
        ]);

        setSelectedPartnerRequest(record);
        setSitesArray([]);
        setInitialPoint([record?.latitude, record?.longitude]);
        mapRef?.panTo({ lat: record?.latitude, lng: record?.longitude });
    }, [mapRef, setInitialPoint, setSelectedPartnerRequest, setShopsArray, setSitesArray]);

    useEffect(() => {
        if (props.partnerRequestsList && props.partnerRequestsList.length > 0 && !selectedPartnerRequest) {
            setupMap(props.partnerRequestsList[0]);
            setSelectedPartnerRequest(props.partnerRequestsList[0]);
        }
    }, [props.partnerRequestsList, selectedPartnerRequest, setSelectedPartnerRequest, setupMap]);

    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    return (
        <div className="mt-4 flex-column ss-list">
            {props.partnerRequestsList &&
                props.partnerRequestsList.map((record: PartnerRequest) => {
                    return (
                        <div
                            className={`ss-row ${selectedPartnerRequest?.id === record.id ? 'ss-row--selected' : ''}`}
                            key={record.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setupMap(record)}
                            onKeyDown={clickWithKeyboard}
                        >
                            <div className="ss-row_text">
                                <div className="ss-row_title">{record.businessName}</div>
                            </div>
                        </div>
                    );
                })}
        </div>
    );
}
