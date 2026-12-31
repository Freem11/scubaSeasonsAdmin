import {KeyboardEvent, useCallback, useContext, useEffect} from "react";

import { useDiveSitesOldStore } from "../storeOld";
import { MapContext } from "../../../shared/ui/googleMap/mapContext";
import { useMapStore } from "../../../shared/ui/googleMap/useMapStore";
import { DiveSite } from "../../../shared/entities/diveSite";

type DiveSiteListProps = {
    pendingDiveSitesList: DiveSite[] | null
  };

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function DiveSiteListView(props: DiveSiteListProps) {
    const { setInitialPoint, mapRef } = useContext(MapContext);
    const selectedPendingDiveSite = useDiveSitesOldStore((s) => s.selected);
    const setSelectedPendingDiveSite = useDiveSitesOldStore((s) => s.select);
    const proposedSites = useMapStore((s) => s.proposedSites);
    const showSite = useMapStore((s) => s.showSite);
    const clearProposed = useMapStore((s) => s.clearProposed);

    const setupMap = useCallback((record: DiveSite) => {
        if(proposedSites.find(item => item.id === record.id)){
            clearProposed()
        } else {
            showSite({id: record.id, lat: record.lat, lng: record.lng, name: record.name})
            setSelectedPendingDiveSite(record)
        }

        setInitialPoint([record?.lat, record?.lng]);

        mapRef?.panTo({ lat: record?.lat, lng: record?.lng });
    }, [clearProposed, mapRef, proposedSites, setInitialPoint, setSelectedPendingDiveSite, showSite]);

    useEffect(() => {
        if (props.pendingDiveSitesList && props.pendingDiveSitesList.length > 0 && !selectedPendingDiveSite) {
            setupMap(props.pendingDiveSitesList[0]);
            setSelectedPendingDiveSite(props.pendingDiveSitesList[0]);
        }
    }, [props.pendingDiveSitesList, selectedPendingDiveSite, setSelectedPendingDiveSite, setupMap])

    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    return (
        <div className="mt-4 flex-column ss-list">
            {props.pendingDiveSitesList && props.pendingDiveSitesList.map((record: DiveSite) => {
                return (
                    <div
                        className={`ss-row ${selectedPendingDiveSite?.id === record.id ? 'ss-row--selected' : ''}`}
                        key={record.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setupMap(record)}
                        onKeyDown={clickWithKeyboard}
                    >
                        <div className="ss-row_text">
                            <div className="ss-row_title">{record.name}</div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
