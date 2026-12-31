import { KeyboardEvent } from "react";
import style from './styles.module.scss';
import { Species } from "../../../shared/entities/species";
import { useSeaLifeHeadersStore } from "../store";

type SeaLifeHEadersListProps = {
    headerlessSpecies: Species[] | null
  };

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function SeaLifeHeadersView(props: SeaLifeHEadersListProps) {
    const selected = useSeaLifeHeadersStore((s) => s.selected);
    const select = useSeaLifeHeadersStore((s) => s.select);

    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    return (
        <div className="mt-4 flex-column ss-list">
            {props.headerlessSpecies && props.headerlessSpecies.map((record) => {
                const isSelected = selected?.id === record.id;

                // A species with no header image has the mark `noImage` (a broken border and the gold wash).
                return (
                    <div
                        className={`ss-row ${record.image_id ? '' : style.noImage} ${isSelected ? 'ss-row--selected' : ''}`}
                        key={record.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => select(record)}
                        onKeyDown={clickWithKeyboard}
                    >
                        <div className="ss-row_text">
                            <div className="ss-row_title">{record.name}</div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
