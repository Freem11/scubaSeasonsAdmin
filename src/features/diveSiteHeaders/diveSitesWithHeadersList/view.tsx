import { KeyboardEvent } from "react";
import style from './styles.module.scss';
import { DiveSiteWithHeader } from "../../../shared/entities/diveSiteWithHeader";
import { useDiveSiteHeadersStore } from "../store";

type SeaLifeHEadersListProps = {
    diveSitesWithHeaders: DiveSiteWithHeader[] | null
  };

// Enter or Space on a row does the same as a click on the row.
const clickWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.currentTarget.click();
    }
};

export default function DiveSiteWithHeadersView(props: SeaLifeHEadersListProps) {
    const selected = useDiveSiteHeadersStore((s) => s.selected);
    const setSelectedDiveSiteWithHeaders = useDiveSiteHeadersStore((s) => s.select);

    // The root keeps `mt-4 flex-column`, and each row is a direct <div> child: the shell and the smoke runner find the rows with them.
    return (
        <div className="mt-4 flex-column ss-list">
            {props.diveSitesWithHeaders && props.diveSitesWithHeaders.map((record) => {
                const isSelected = selected?.id === record.id;

                // A dive site with no photo path has the mark `noImage` (a broken border and the gold wash).
                return (
                    <div
                        className={`ss-row ${record.photo_path ? '' : style.noImage} ${isSelected ? 'ss-row--selected' : ''}`}
                        key={record.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedDiveSiteWithHeaders(record)}
                        onKeyDown={clickWithKeyboard}
                    >
                        <div className="ss-row_text">
                            <div className="ss-row_title">{record.diveSites.name}</div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
