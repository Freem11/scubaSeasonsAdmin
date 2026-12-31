import {KeyboardEvent, useCallback, useContext, useEffect} from "react";

import { SitesArrayContext } from "../../../state/sitesArrayContext";
import { ShopsArrayContext } from '../../../state/shopsArrayContext';
import { MapContext } from "../../../shared/ui/googleMap/mapContext";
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
    const { sitesArray, setSitesArray } = useContext(SitesArrayContext);
    const { setShopsArray } = useContext(ShopsArrayContext);

    const setupMap = useCallback((record: DiveSite) => {
        if(sitesArray.find(item => item.id === record.id)){
            // const index = sitesArray.findIndex(item => item.id === record.id)
            setSitesArray([])
            // sitesArray.splice(index, 1);
        } else {
            setSitesArray([{id: record.id, lat: record.lat, lng: record.lng, name: record.name}])
            setSelectedUnverifiedDiveSite(record)
        }

        setShopsArray([])
        setInitialPoint([record?.lat, record?.lng]);

        mapRef?.panTo({ lat: record?.lat, lng: record?.lng });
    }, [mapRef, setInitialPoint, setSelectedUnverifiedDiveSite, setShopsArray, setSitesArray, sitesArray]);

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
