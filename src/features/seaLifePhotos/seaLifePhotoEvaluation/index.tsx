import { useEffect } from "react";
import { useSeaLifePhotosStore } from "../store";
import { deletePhotoWait } from "../../../api/supabase/photoWaitSupabaseCalls";
import { insertHeatPoint } from "../../../api/supabase/heatPointSupabaseCalls";
import readableDate from "../../../shared/helpers/readableDate";
import { insertphoto } from "../../../api/supabase/photoSupabaseCalls";
import revertedDate from "../../../shared/helpers/revertedDate";
import { removePhoto } from "../../../api/r2/cloudflareAWSCalls";
import { updateDiveSite } from "../../../api/supabase/diveSiteSupabaseCalls";
import SeaLifePhotoEvalView from "./view";
import { Form } from "./form";

export default function SeaLifePhotoEval() {
    const selectedSeaLife = useSeaLifePhotosStore((s) => s.selected);
    const select = useSeaLifePhotosStore((s) => s.select);
    // `reload`, not `load`: the read after a write sets the list with no check, as before the store.
    const reload = useSeaLifePhotosStore((s) => s.reload);

    const validatePhoto = async (id: number | undefined, formData: Form) => {

        if (id && formData.date) {
            const monthID = selectedSeaLife?.dateTaken.slice(5, 7);
            const convertedDate = revertedDate(formData.date)

            await insertHeatPoint({
                lat: formData.latitude,
                lng: formData.longitude,
                animal: formData.seaCreature,
                month: monthID,
                UserID: selectedSeaLife?.userid,
                userName: selectedSeaLife?.newusername,
            });

            await insertphoto({
                photoFile: selectedSeaLife?.photofile,
                label: formData.seaCreature,
                dateTaken: convertedDate,
                latitude: formData.latitude,
                longitude: formData.longitude,
                month: monthID,
                UserID: selectedSeaLife?.userid,
                userName: selectedSeaLife?.newusername,
            }, Number(monthID));

            await deletePhotoWait(id);
            await reload();
            select(null)
        }
    }

    const rejectPhoto = async (id: number | undefined) => {
        if (id) {
            await removePhoto({ filePath: selectedSeaLife?.label, fileName: selectedSeaLife?.photofile });
            await deletePhotoWait(id);
            await reload();
            select(null)
        }
    }

    const diveSiteHeader = async (id: number | undefined, formData: Form) => {
        if (id) {
            await updateDiveSite(formData.latitude,formData.longitude, selectedSeaLife?.photofile)
            await deletePhotoWait(id);
            await reload();
            select(null)
        }
    };

    useEffect(() => {
        return () => {
            select(null);
        }
    }, [select]);

    return (
        <SeaLifePhotoEvalView
            photoRecord={selectedSeaLife}
            validatePhoto={validatePhoto}
            rejectPhoto={rejectPhoto}
            diveSiteHeader={diveSiteHeader}
            values={{
                seaCreature: selectedSeaLife?.label,
                latitude: selectedSeaLife?.latitude,
                longitude: selectedSeaLife?.longitude,
                date: selectedSeaLife?.dateTaken && readableDate(selectedSeaLife?.dateTaken)
            }}
        />

    )

}