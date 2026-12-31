import { KeyboardEvent } from "react";
import { useSeaLifePhotosStore } from "../../seaLifePhotos/store";
import { useDiveSitesOldStore } from "../../diveSites/storeOld";
import { usePartnerRequestsStore } from '../../partnerRequests/store';
import { useTripRequestsStore } from "../../tripRequests/store";
import { ReviewPhotoWithInfo } from "../../../shared/entities/reviewPhotoWithInfo";
import { useReviewPhotosStore } from "../store";
import { cloudflareBucketUrl } from "../../../api/r2/globalVariables";

type ReviewPhotoListProps = {
    photoRecords: ReviewPhotoWithInfo[] | null
  };

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function ReviewPhotoListView(props: ReviewPhotoListProps) {
    const setSelectedSeaLife = useSeaLifePhotosStore((s) => s.select);
    const setSelectedPendingDiveSite = useDiveSitesOldStore((s) => s.select);
    const setSelectedPartnerRequest = usePartnerRequestsStore((s) => s.select);
    const setSelectedTripRequest = useTripRequestsStore((s) => s.select);
    const selectedReviewPhoto = useReviewPhotosStore((s) => s.selected);
    const setSelectedReviewPhoto = useReviewPhotosStore((s) => s.select);
    
       
    const setupReviewPhoto = (record: ReviewPhotoWithInfo) => {
        setSelectedReviewPhoto(record)
        setSelectedSeaLife(null)
        setSelectedPendingDiveSite(null)
        setSelectedPartnerRequest(null)
        setSelectedTripRequest(null)
    };

    console.log(props.photoRecords)
    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    return (
        <div className="mt-4 flex-column ss-list ss-list--grid">
            {props.photoRecords && props.photoRecords.map((record) => {
                const photoName = record.photoPath.split('/').pop();

                return (
                    <div
                        className={`ss-row ss-row--tile ${selectedReviewPhoto?.id === record.id ? 'ss-row--selected' : ''}`}
                        key={record.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setupReviewPhoto(record)}
                        onKeyDown={clickWithKeyboard}
                    >
                        <div className="ss-media ss-media--tile">
                            <img src={`${cloudflareBucketUrl}${photoName}`} alt="" loading="lazy" />
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
