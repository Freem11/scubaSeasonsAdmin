import { useEffect } from "react";
import { useSeaLifeHeadersStore } from "../store";
import SeaLifeHeadersView from "./view";

export default function SeaLifeHeadersList() {
    const headerlessSpecies = useSeaLifeHeadersStore((s) => s.items);
    const load = useSeaLifeHeadersStore((s) => s.load);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <SeaLifeHeadersView headerlessSpecies={headerlessSpecies} />
    )
}