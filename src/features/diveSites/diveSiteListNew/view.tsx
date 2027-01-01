import {KeyboardEvent, useCallback, useContext, useEffect} from "react";

import { MapContext } from "../../../shared/ui/googleMap/mapContext";
import { useMapStore } from "../../../shared/ui/googleMap/useMapStore";
import { DiveSite } from "../../../shared/entities/diveSite";
import { useDiveSitesStore } from "../store";

type UnverifiedDiveSiteListProps = {
    unverifiedDiveSitesList: DiveSite[] | null
  };

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function UnverifiedDiveSiteListView(props: UnverifiedDiveSiteListProps) {
    const { setInitialPoint, mapRef } = useContext(MapContext);
    const selectedUnverifiedDiveSite = useDiveSitesStore((s) => s.selected);
    const setSelectedUnverifiedDiveSite = useDiveSitesStore((s) => s.select);
    const proposedSites = useMapStore((s) => s.proposedSites);
    const showSite = useMapStore((s) => s.showSite);
    const clearProposed = useMapStore((s) => s.clearProposed);

    const setupMap = useCallback((record: DiveSite) => {
        if(proposedSites.find(item => item.id === record.id)){
            clearProposed()
        } else {
            showSite({id: record.id, lat: record.lat, lng: record.lng, name: record.name})
            setSelectedUnverifiedDiveSite(record)
        }

        setInitialPoint([record?.lat, record?.lng]);

        mapRef?.panTo({ lat: record?.lat, lng: record?.lng });
    }, [clearProposed, mapRef, proposedSites, setInitialPoint, setSelectedUnverifiedDiveSite, showSite]);

    useEffect(() => {
        if (props.unverifiedDiveSitesList && props.unverifiedDiveSitesList.length > 0 && !selectedUnverifiedDiveSite) {
            setupMap(props.unverifiedDiveSitesList[0]);
            setSelectedUnverifiedDiveSite(props.unverifiedDiveSitesList[0]);
        }
    }, [props.unverifiedDiveSitesList,  selectedUnverifiedDiveSite, setSelectedUnverifiedDiveSite, setupMap])

    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    return (
        <div className="mt-4 flex-column ss-list">
            {props.unverifiedDiveSitesList && props.unverifiedDiveSitesList.map((record: DiveSite) => {
                return (
                    <div
                        className={`ss-row ${selectedUnverifiedDiveSite?.id === record.id ? 'ss-row--selected' : ''}`}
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
