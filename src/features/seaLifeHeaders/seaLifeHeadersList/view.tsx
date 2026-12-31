import style from './styles.module.scss';
import { Species } from "../../../shared/entities/species";
import { useSeaLifeHeadersStore } from "../store";

type SeaLifeHEadersListProps = {
    headerlessSpecies: Species[] | null
  };

export default function SeaLifeHeadersView(props: SeaLifeHEadersListProps) {
    const select = useSeaLifeHeadersStore((s) => s.select);


    return (
        <div className="mt-4 flex-column">
            {props.headerlessSpecies && props.headerlessSpecies.map((record) => {

                return (
                    <div className={record.image_id ? style.cardMain : style.cardMainAlt} key={record.id} onClick={() => select(record)}>
                        <div className="full-height flex-column">
                            <div>{record.name}</div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}