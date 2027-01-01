import { useState } from "react";
import { useForm, FieldErrors } from "react-hook-form";

import { SeaLifePhoto } from "../../../shared/entities/seaLifePhoto";
import TextInput from "../../../shared/ui/textInput";
import Button from "../../../shared/ui/button";
import style from './styles.module.scss';
import { Form, FormRules } from "./form";

type SeaLifePhotoEvalViewProps = {
    values?:           Form
    photoRecord:       SeaLifePhoto | null
    validatePhoto:     (id: number| undefined, formData: Form) => void;
    rejectPhoto:       (id: number| undefined) => void;
    diveSiteHeader:    (id: number | undefined, formData: Form) => void;
};

export default function SeaLifePhotoEvalView(props: SeaLifePhotoEvalViewProps) {
    const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<Form>({
        values: props.values,
    });

    const [buttonPressed, setButtonPressed] = useState<number>(0)
    const photoName = props.photoRecord?.photofile.split('/').pop();

    const handleError = (errors: FieldErrors<Form>) => {
        console.log(errors)
        // toast.dismiss();
        // Object.values(errors).forEach((error) => {
        //   if (error?.message) {
        //     toast.error(error.message);
        //   }
        // });
    };

    const onSubmit = (data: Form) => {
        // toast.dismiss();
        {buttonPressed === 1 &&  props.validatePhoto(props.photoRecord?.id, data)}
        {buttonPressed === 2 &&  props.rejectPhoto(props.photoRecord?.id)}
        {buttonPressed === 3 &&  props.diveSiteHeader(props.photoRecord?.id, data)}
    };

    if (!props.photoRecord) {
        return null;
    }
    
    // The order of the photo, the fields and the buttons is the order of the old form.
    return (
        <form onSubmit={handleSubmit(onSubmit, handleError)} className="ss-eval ss-eval--split">
            <div className="ss-media ss-media--hero">
                <img src={`https://pub-c089cae46f7047e498ea7f80125058d5.r2.dev/${photoName}`} alt="" />
            </div>

            <div className="ss-eval_part">
                <div className="ss-surface ss-card">
                    <TextInput
                        className={style.title}
                        aria-label="Sea life name"
                        error={errors.seaCreature}
                        {...register('seaCreature', FormRules.seaCreature)}
                    />
                    <div className="ss-field">
                        <span className="ss-label">Contributor: </span>
                        <span className="ss-value">{props.photoRecord?.newusername}</span>
                    </div>
                    <label className="ss-field">
                        <span className="ss-label">Date:</span>
                        <TextInput
                            error={errors.date}
                            {...register('date', FormRules.date)}
                        />
                    </label>
                    <h2 className={`ss-heading ${style.section}`}>Location</h2>
                    <div className={style.pair}>
                        <label className="ss-field ss-field--plain">
                            <span className="ss-label">Lat:</span>
                            <TextInput
                                error={errors.latitude}
                                {...register('latitude', FormRules.latitude)}
                            />
                        </label>
                        <label className="ss-field ss-field--plain">
                            <span className="ss-label">Lng:</span>
                            <TextInput
                                error={errors.longitude}
                                {...register('longitude', FormRules.longitude)}
                            />
                        </label>
                    </div>
                </div>

                <div className="ss-actions">
                    <Button
                        onClick={() => setButtonPressed(1)}
                        variant="primary"
                        type="submit"
                        disabled={isSubmitting}
                    >Approve</Button>

                    <Button
                        onClick={() => setButtonPressed(2)}
                        variant="danger"
                        type="submit"
                    >
                        Reject
                    </Button>

                    <Button
                        onClick={() => setButtonPressed(3)}
                        variant="secondary"
                        type="submit"
                    >
                        Dive Site Header
                    </Button>
                </div>
            </div>
        </form>
    )
}
