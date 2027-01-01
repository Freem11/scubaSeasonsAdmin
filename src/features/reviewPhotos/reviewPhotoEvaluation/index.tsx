import { useEffect, useState } from "react";
import { insertHeatPoint } from "../../../api/supabase/heatPointSupabaseCalls";
import { insertphoto } from "../../../api/supabase/photoSupabaseCalls";
import revertedDate from "../../../shared/helpers/revertedDate";
import { removePhoto } from "../../../api/r2/cloudflareAWSCalls";
import { getUnverifiedDiveSitesByID } from "../../../api/supabase/diveSiteSupabaseCalls";
import { useReviewPhotosStore } from "../store";
import { deleteReviewPhoto, updateDiveSitePhoto, updateWithDecision } from "../../../api/supabase/diveSiteReviewSupabaseCalls";
import { grabUserNameById } from "../../../api/supabase/accountSupabaseCalls";
import ReviewPhotoEvalView from "./view";
import { DiveSite } from "../../../shared/entities/diveSite";
import { DynamicSelectOptionsAnimals } from "../../../shared/entities/DynamicSelectOptionsAnimals";
import { ReviewPhotoWithInfo } from "../../../shared/entities/reviewPhotoWithInfo";
import { Option } from "../../../shared/ui/select";
import { toast } from "react-toastify";

export default function ReviewPhotoEval() {
  const selectedReviewPhoto = useReviewPhotosStore((s) => s.selected);
  const select = useReviewPhotosStore((s) => s.select);
  // `reload`, not `load`: the read after a write sets the list with no check, as before the store.
  const reload = useReviewPhotosStore((s) => s.reload);
    
  const [diveSite, setDiveSite] = useState<DiveSite | null>(null)
  // undefined = the read is not done; null = the profile has no user name (the page then shows the user id).
  const [submitterName, setSubmitterName] = useState<string | null | undefined>(undefined)
  const submitterId = selectedReviewPhoto?.created_by

  // The record page shows the user name of the submitter. An answer for a record that is not shown now is dropped.
  useEffect(() => {
    let current = true;
    setSubmitterName(undefined);
    if (submitterId) {
      grabUserNameById(submitterId).then((userName) => {
        if (current) setSubmitterName(userName);
      });
    }
    return () => {
      current = false;
    };
  }, [submitterId]);

  useEffect(() => {
    if(selectedReviewPhoto?.divesite_id){
      getDiveSiteData(selectedReviewPhoto?.divesite_id);
    }

  }, [selectedReviewPhoto]);

  const getDiveSiteData = async(diveSite_id: number) => {
    const diveSiteData = await getUnverifiedDiveSitesByID(diveSite_id)
    setDiveSite(diveSiteData)
  }

  const OkPhoto = async (reviewPhotoId: number) => {
      const updated = await updateWithDecision(reviewPhotoId, "Approved")
      // No updated row = the write failed (the call logs the error) or it changed no row: the user stays on the record.
      if (!updated || updated.length === 0) return;
      await reload();
      // No selection = the shell shows the list again.
      select(null)
  }

  const RejectPhoto = async (reviewPhotoId: number) => {
      await removePhoto({ fileName: selectedReviewPhoto?.photoPath });
      await deleteReviewPhoto(reviewPhotoId);
      await reload();
      select(null)
  }

  const PromoteToHeader = async (reviewPhoto: ReviewPhotoWithInfo, divesite_id: number, photoPath: string) => {
      await updateDiveSitePhoto(divesite_id, photoPath, reviewPhoto.image_id)
      await updateWithDecision(reviewPhoto.id, "Header Photo")
      await reload();
      select(null)
};

const PromoteToSighting = async (reviewPhoto: ReviewPhotoWithInfo, diveSiteInfo: DiveSite, animalLabel: Option | undefined) => {
 
  if(diveSiteInfo.is_validated === false){
      toast.warning("Cannot Promote to Sea Life Sighitng, The Dive Site is not yet Validated");
      return;
  }

  if(animalLabel && diveSiteInfo.is_validated === true) {

    if(!reviewPhoto.dive_date){
      toast.warning("Cannot Promote to Sea Life Sighitng, Not Dive Date on Story!");
      return
    }

    const monthID = reviewPhoto.dive_date.slice(5, 7);  
    const convertedDate = revertedDate(reviewPhoto.dive_date)
  
      await insertphoto({
        photoFile: reviewPhoto.photoPath,
        label: animalLabel.label,
        dateTaken: convertedDate,
        latitude: diveSiteInfo.lat,
        longitude: diveSiteInfo.lng,
        month: monthID,
        UserID: reviewPhoto.created_by,
        userName: null,
        image_id: reviewPhoto.image_id
      }, Number(monthID));
    
      await insertHeatPoint({
        lat: diveSiteInfo.lat,
        lng: diveSiteInfo.lng,
        animal: animalLabel.label,
        month: monthID,
        UserID: reviewPhoto.created_by,
        userName: null,
      });

      console.log("passing", reviewPhoto.id, "Sighting", reviewPhoto.classification)
  
      await updateWithDecision(reviewPhoto.id, "Sighting", reviewPhoto.classification)
      await reload();
      select(null)
  }
};

        return (
          <ReviewPhotoEvalView 
            photoRecord={selectedReviewPhoto}
            diveSiteInfo={diveSite}
            submitterName={submitterName}
            getMoreAnimals={DynamicSelectOptionsAnimals.getMoreOptions}
            okPhoto={OkPhoto}
            rejectPhoto={RejectPhoto}
            headerPromote={PromoteToHeader}
            sightingPromote={PromoteToSighting}
          />

        )

}