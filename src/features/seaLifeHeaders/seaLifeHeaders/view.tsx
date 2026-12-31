import React from "react";
import style from './styles.module.scss';
import { SpeciesWithImage } from "../../../shared/entities/species";
import { Photo } from "../../../shared/entities/photo";
import { updateSpeciesImage } from "../../../api/supabase/speciesSupabaseCalls";

type SpeceisHeaderSelectionViewProps = {
    currentPhoto: SpeciesWithImage[] | null;
    setCurrentPhoto: React.Dispatch<React.SetStateAction<SpeciesWithImage[] | null>>
    photoList: Photo[] | null;
};

export default function SpeceisHeaderSelectionView({ currentPhoto, setCurrentPhoto, photoList }: SpeceisHeaderSelectionViewProps) {

    const updateHeaderImageSelection = async(speciesId: number, imageId: number | null) => {
        const updatedSpeciesRecord= await updateSpeciesImage(speciesId, imageId)
        setCurrentPhoto(updatedSpeciesRecord)
    };

    // The order of the headings, the photos and the names is the order of the old form.
    return (
        <div className="ss-eval">
            <div className="ss-surface ss-card">
                <h3 className="ss-heading">Selected Species Header Image</h3>
                {currentPhoto && currentPhoto[0] && currentPhoto[0].image_id&&
                    <div className={style.current} onClick={() => null}>
                        <div className={`ss-media ss-media--hero ${style.currentPhoto}`}>
                            <img
                                src={`${currentPhoto[0].public_domain}/${currentPhoto[0].md}`}
                                alt={currentPhoto[0].name}
                            />
                        </div>
                        <div className="ss-value">{currentPhoto[0].name}</div>
                    </div>}

                {!currentPhoto || !currentPhoto[0].image_id &&
                    <div className={style.current} onClick={() => null}>
                        <div className="ss-note">No Image Selected</div>
                    </div>}
            </div>

            <div className="ss-surface ss-card">
                <h3 className="ss-heading">Species Header Image Options</h3>

                <div className={style.options}>
                    {photoList && photoList.map((record) => {
                        const photoName = record.photoFile.split('/').pop();
                        const isChosen = currentPhoto !== null && currentPhoto[0].image_id === record.image_id;

                        return (
                            <div
                                className={`${style.option} ${isChosen ? style.optionChosen : ''}`}
                                key={record.id}
                                onClick={() => currentPhoto && updateHeaderImageSelection(currentPhoto[0].id, record.image_id)}
                            >
                                <div className="ss-media ss-media--tile">
                                    <img
                                        src={`https://pub-c089cae46f7047e498ea7f80125058d5.r2.dev/${photoName}`}
                                        alt={record.label}
                                    />
                                </div>
                                <div className={style.optionLabel}>{record.label}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
