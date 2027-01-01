import { KeyboardEvent, useCallback, useEffect } from "react";
import { useSeaLifePhotosStore } from "../store";
import { SeaLifePhoto } from "../../../shared/entities/seaLifePhoto";
import style from './styles.module.scss';

type SeaLifePhotoListProps = {
    photoRecords: SeaLifePhoto[] | null
  };

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function SeaLifePhotoListView(props: SeaLifePhotoListProps) {
    const selectedSeaLife = useSeaLifePhotosStore((s) => s.selected);
    const setSelectedSeaLife = useSeaLifePhotosStore((s) => s.select);

    const setupSeaLife = useCallback((record: SeaLifePhoto) => {
        setSelectedSeaLife(record)
    }, [setSelectedSeaLife]);

    useEffect(() => {
        if (props.photoRecords && props.photoRecords.length > 0 && !selectedSeaLife) {
            setupSeaLife(props.photoRecords[0]);
        }
    }, [props.photoRecords, selectedSeaLife, setupSeaLife]);

    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    return (
        <div className="mt-4 flex-column ss-list ss-list--grid">
            {props.photoRecords && props.photoRecords.map((record) => {
                const photoName = record.photofile.split('/').pop();
                const isSelected = selectedSeaLife?.id === record.id;

                return (
                    <div
                        className={`ss-row ss-row--tile ${isSelected ? 'ss-row--selected' : ''}`}
                        key={record.id}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        onClick={() => setupSeaLife(record)}
                        onKeyDown={clickWithKeyboard}
                    >
                        <div className="ss-media ss-media--tile">
                            <img
                                src={`https://pub-c089cae46f7047e498ea7f80125058d5.r2.dev/${photoName}`}
                                alt=""
                                loading="lazy"
                            />
                        </div>
                        <div className={`ss-row_title ${style.label}`}>
                            <div>{record.label}</div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
