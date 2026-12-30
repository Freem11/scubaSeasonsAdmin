import { useEffect } from "react";

import { deleteDiveSiteWait, grabDiveSiteWaitById } from "../../../api/supabase/diveSiteWaitSupabaseCalls";
import { useDiveSitesOldStore } from "../storeOld";
import { insertDiveSite } from "../../../api/supabase/diveSiteSupabaseCalls";
import DiveSiteEvalView from "./view";

export default function DiveSiteEval() {
    const selectedPendingDiveSite = useDiveSitesOldStore((s) => s.selected);
    const select = useDiveSitesOldStore((s) => s.select);
    // `reload`, not `load`: the read after a write sets the list with no check, as before the store.
    const reload = useDiveSitesOldStore((s) => s.reload);

    const validateDiveSite = async (id: number| undefined) => {
        if (id) {
            const diveSiteById = await grabDiveSiteWaitById(id);
            await insertDiveSite(diveSiteById && diveSiteById[0])
            await deleteDiveSiteWait(id)
            select(null)
            await reload();
        }
    };

    const rejectDiveSite = async(id: number| undefined) => {
        if (id) {
            await deleteDiveSiteWait(id);
            select(null)
            await reload();
        }
    };

    useEffect(() => {
        return () => {
            select(null);
        }
    }, [select]);
  
    return (
        <DiveSiteEvalView
            validateDiveSite={validateDiveSite}
            rejectDiveSite={rejectDiveSite}
            diveSite={selectedPendingDiveSite}
            values={{
                siteName: selectedPendingDiveSite?.name,
                latitude: selectedPendingDiveSite?.lat,
                longitude: selectedPendingDiveSite?.lng,
            }}
        />
    )
}