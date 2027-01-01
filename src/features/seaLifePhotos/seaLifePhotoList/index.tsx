import { useEffect } from "react";
import { useSeaLifePhotosStore } from "../store";
import SeaLifePhotoListView from "./view";

export default function SeaLifeHeaderList() {
    const photoRecords = useSeaLifePhotosStore((s) => s.items);
    const load = useSeaLifePhotosStore((s) => s.load);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <SeaLifePhotoListView photoRecords={photoRecords} />
    )
}