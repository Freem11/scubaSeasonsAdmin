import { useEffect } from "react";
import DiveSiteListView from "./view";
import { useDiveSitesOldStore } from "../storeOld";

export default function DiveSiteList() {
    const pendingDiveSites = useDiveSitesOldStore((s) => s.items);
    const load = useDiveSitesOldStore((s) => s.load);

    useEffect(() => {
        load();
    }, [load]);
    
return (
    <DiveSiteListView pendingDiveSitesList={pendingDiveSites}/>

)

}