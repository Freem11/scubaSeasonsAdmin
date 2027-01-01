import { useEffect, useState } from "react";
import { getSingleSpecies, getSpeciesPhotos } from "../../../api/supabase/speciesSupabaseCalls";
import { useSeaLifeHeadersStore } from "../store";
import SpeceisHeaderSelectionView from "./view";
import { SpeciesWithImage } from "../../../shared/entities/species";
import { Photo } from "../../../shared/entities/photo";

export default function SeaLifeHeadersEval( ) {
    // The store holds the selected species row. This component reads its name only: a string, as before the store.
    const species = useSeaLifeHeadersStore((s) => s.selected?.name ?? null);
    const [currentPhoto, setCurrentPhoto] = useState<SpeciesWithImage[]| null>(null);
    const [photoList, setPhotoList] = useState<Photo[] | null>(null);

    const getSpeciesInfo = async(headerlessSpecies: string) => {
        const species = await getSingleSpecies(headerlessSpecies)
        setCurrentPhoto(species)

        const photos = await getSpeciesPhotos(headerlessSpecies)
        setPhotoList(photos)
     };


     const getRefreshedPhotos = async(headerlessSpecies: string) => {
        const photos = await getSpeciesPhotos(headerlessSpecies)
        setPhotoList(photos)
     };


        useEffect(() => {
            if(species){
                getSpeciesInfo(species)
            }
        },[species])



        useEffect(() => {
            if(species){
                getRefreshedPhotos(species)
            }
        },[currentPhoto])


    return (
        <SpeceisHeaderSelectionView
            currentPhoto={currentPhoto}
            setCurrentPhoto={setCurrentPhoto}
            photoList={photoList}
        />

    )

}