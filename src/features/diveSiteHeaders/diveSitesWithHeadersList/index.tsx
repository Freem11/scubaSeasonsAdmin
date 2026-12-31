import { useEffect } from "react";
import { useDiveSiteHeadersStore } from "../store";
import DiveSiteWithHeadersView from "./view";

export default function DiveSiteHeadersList() {
    const diveSitesWithHeaders = useDiveSiteHeadersStore((s) => s.items);
    const load = useDiveSiteHeadersStore((s) => s.load);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <DiveSiteWithHeadersView diveSitesWithHeaders={diveSitesWithHeaders} />
    )
}