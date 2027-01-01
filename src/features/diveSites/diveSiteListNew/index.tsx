import { useEffect } from "react";

import UnverifiedDiveSiteListView from "./view";
import { useDiveSitesStore } from "../store";

export default function UnverfiedDiveSiteList() {
    const unverifiedDiveSites = useDiveSitesStore((s) => s.items);
    const load = useDiveSitesStore((s) => s.load);

    useEffect(() => {
        load();
    }, [load]);
    
return (
    <UnverifiedDiveSiteListView unverifiedDiveSitesList={unverifiedDiveSites}/>

)

}