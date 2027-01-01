import { useEffect } from "react";
import ReveiwPhotoListView from "./view";
import { useReviewPhotosStore } from "../store";

export default function ReviewPhotoList() {
    const pendingReviewPhotos = useReviewPhotosStore((s) => s.items);
    const load = useReviewPhotosStore((s) => s.load);
    
    useEffect(() => {
        load();
    }, [load]);

      console.log('pendingReviewPhotos', pendingReviewPhotos)
    
return (
    <ReveiwPhotoListView photoRecords={pendingReviewPhotos}/>

)

}