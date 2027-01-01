import { useEffect } from "react";

import { deleteDiveSite, validateDiveSite } from "../../../api/supabase/diveSiteSupabaseCalls";

import { useDiveSitesStore } from "../store";
import UnverifiedDiveSiteEvalView from "./view";

export default function UnverifiedDiveSiteEval() {
    const selectedUnverifiedDiveSite = useDiveSitesStore((s) => s.selected);
    const select = useDiveSitesStore((s) => s.select);
    // `reload`, not `load`: the read after a write sets the list with no check, as before the store.
    const reload = useDiveSitesStore((s) => s.reload);

    const approveDiveSite = async (id: number| undefined) => {
        if (id) {
            await validateDiveSite(id)
            select(null)
            await reload();
        }
    };
    
    const rejectDiveSite = async(id: number| undefined) => {
        if (id) {
            await deleteDiveSite(id);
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
        <UnverifiedDiveSiteEvalView
            approveDiveSite={approveDiveSite}
            rejectDiveSite={rejectDiveSite}
            diveSite={selectedUnverifiedDiveSite}
            values={{
                siteName: selectedUnverifiedDiveSite?.name,
                latitude: selectedUnverifiedDiveSite?.lat,
                longitude: selectedUnverifiedDiveSite?.lng,
            }}
        />
    )
}