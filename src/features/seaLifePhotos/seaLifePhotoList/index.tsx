import { useEffect } from "react";
import { useDiveSitesOldStore } from "../../diveSites/storeOld";
import { useSeaLifePhotosStore } from "../store";
import SeaLifePhotoListView from "./view";

export default function SeaLifeHeaderList() {
    const photoRecords = useSeaLifePhotosStore((s) => s.items);
    const load = useSeaLifePhotosStore((s) => s.load);

    useEffect(() => {
        // The list of "Dive Sites OLD" becomes `null` on each mount of this list, as before the store.
        useDiveSitesOldStore.setState({ items: null });
        load();
    }, [load]);

    return (
        <SeaLifePhotoListView photoRecords={photoRecords} />
    )
}