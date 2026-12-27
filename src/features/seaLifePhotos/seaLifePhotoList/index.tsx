import { useContext, useEffect } from "react";
import { PendingDiveSitesContext } from "../../../state/diveSiteEvals/diveSitesContext";
import { useSeaLifePhotosStore } from "../store";
import SeaLifePhotoListView from "./view";

export default function SeaLifeHeaderList() {
    const photoRecords = useSeaLifePhotosStore((s) => s.items);
    const load = useSeaLifePhotosStore((s) => s.load);
    const { setPendingDiveSites } = useContext(PendingDiveSitesContext)

    useEffect(() => {
        setPendingDiveSites(null)
        load();
    }, [load, setPendingDiveSites]);

    return (
        <SeaLifePhotoListView photoRecords={photoRecords} />
    )
}