import { useEffect, useState } from "react";
import { useForm, Controller, FieldErrors } from "react-hook-form";
import Button from "../../../shared/ui/button";
import { Form, FormRules } from "./form";
import style from './styles.module.scss';
import { ReviewPhotoWithInfo } from "../../../shared/entities/reviewPhotoWithInfo";
import { DiveSite } from "../../../shared/entities/diveSite";
import DynamicSelect, { GetMoreOptions } from "../../../shared/ui/dynamicSelect";
import Icon from "../../../shared/icons/Icon";
import { Option } from "../../../shared/ui/select";
import { cloudflareBucketUrl } from "../../../api/r2/globalVariables";

type SeaLifePhotoEvalViewProps = {
    values?:           Form
    photoRecord:       ReviewPhotoWithInfo | null
    diveSiteInfo:      DiveSite | null
    /** The user name of the submitter. undefined = not read yet. null = no user name: the user id shows. */
    submitterName:     string | null | undefined
    getMoreAnimals:    GetMoreOptions
    okPhoto:           (reviewPhotoId: number) => void;
    rejectPhoto:       (reviewPhotoId: number) => void;
    headerPromote:     (reviewPhoto: ReviewPhotoWithInfo, divesite_id: number, photoPath: string) => void;
    sightingPromote:   (reviewPhoto: ReviewPhotoWithInfo, diveSiteInfo: DiveSite, animalLabel: Option | undefined) => void;
};

export default function ReviewPhotoEvalView(props: SeaLifePhotoEvalViewProps) {
    const { 
        control, 
        handleSubmit, 
        reset, 
        formState: { isSubmitting, errors } 
    } = useForm<Form>({
        defaultValues: props.values,
    });

    // Sync form when photoRecord becomes available
    useEffect(() => {
        if (props.photoRecord?.classification) {
            const animalOption: Option = {
                key: props.photoRecord.classification,
                label: props.photoRecord.classification
            };
            reset({
                ...props.values,
                animal: animalOption
            });
        }
    }, [props.photoRecord, props.values, reset]);

    const [buttonPressed, setButtonPressed] = useState<number>(0);
    const photoName = props.photoRecord?.photoPath.split('/').pop();

    const handleError = (errors: FieldErrors<Form>) => {
        console.log(errors);
    };
    
    const onSubmit = (data: Form) => {
        if (buttonPressed === 1 && props.photoRecord) props.okPhoto(props.photoRecord.id);
        if (buttonPressed === 2 && props.photoRecord) props.rejectPhoto(props.photoRecord.id);
        if (buttonPressed === 3 && props.photoRecord) props.headerPromote(props.photoRecord, props.photoRecord.divesite_id, props.photoRecord.photoPath);
        if (buttonPressed === 4 && props.photoRecord && props.diveSiteInfo) props.sightingPromote(props.photoRecord, props.diveSiteInfo, data.animal);
    };
    
    // The order of the photo, the texts, the select and the buttons is the order of the old form.
    return (
        <form onSubmit={handleSubmit(onSubmit, handleError)} className="ss-eval ss-eval--split">
            <div className="ss-media ss-media--hero">
                <img src={`${cloudflareBucketUrl}${photoName}`} alt="Review" />
            </div>

            <div className="ss-eval_part">
                <div className="ss-surface ss-card">
                    <div className="ss-field ss-field--plain">
                        <span className="ss-label">Dive Date: </span>
                        <span className="ss-value">{props.photoRecord?.dive_date}</span>
                    </div>
                    <div className="ss-field">
                        <span className="ss-label">Dive Site: </span>
                        <span className="ss-value">{props.diveSiteInfo?.name}</span>
                    </div>
                    <div className={style.pair}>
                        <div className="ss-field ss-field--plain">
                            <span className="ss-label">Latitude: </span>
                            <span className="ss-value">{props.diveSiteInfo?.lat}</span>
                        </div>
                        <div className="ss-field ss-field--plain">
                            <span className="ss-label">Longitude: </span>
                            <span className="ss-value">{props.diveSiteInfo?.lng}</span>
                        </div>
                    </div>
                    <div className="ss-field">
                        <span className="ss-label">Submitter: </span>
                        <span className="ss-value">{props.submitterName === undefined ? '' : props.submitterName ?? props.photoRecord?.created_by}</span>
                    </div>
                    <div className="ss-field">
                        <span className="ss-label">Species:</span>
                <Controller
    name="animal"
    control={control}
    rules={FormRules.animal}
    render={({ field: { onChange, value } }) => {
        console.log("Current value being passed to DynamicSelect:", value);
        
        return (
            <DynamicSelect
                key={value ? value.key : 'empty'}
                value={value}
                onChange={onChange}
                allowCreate={true}
                labelInValue={true}
                modeSelectedTags="on"
                placeholder={"Please Enter Sea life Species"}
                getMoreOptions={props.getMoreAnimals}
                iconLeft={<Icon name="shark" />}
                error={errors.animal}
            />
        );
    }}
/>

                    </div>
                </div>

                <div className="ss-actions">
                    <Button onClick={() => setButtonPressed(1)} variant="primary" type="submit" disabled={isSubmitting}>Approve</Button>
                    <Button onClick={() => setButtonPressed(2)} variant="danger" type="submit">Reject</Button>
                    <Button onClick={() => setButtonPressed(3)} variant="secondary" type="submit">Dive Site Header</Button>
                    <Button onClick={() => setButtonPressed(4)} variant="secondary" type="submit">Sea Life Sighting</Button>
                </div>
            </div>
        </form>
    );
}
