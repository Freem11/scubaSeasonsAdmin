import { useState } from "react";
import { useForm, FieldErrors } from "react-hook-form";
import { DiveSite } from "../../../shared/entities/diveSite";
import Button from "../../../shared/ui/button";
import TextInput from "../../../shared/ui/textInput";
import MapLoader from "../../../shared/ui/googleMap";
import style from './styles.module.scss';
import { Form, FormRules } from "./form";

type SeaLifePhotoEvalViewProps = {
    values?:           Form
    diveSite:          DiveSite | null
    validateDiveSite:  (id: number | undefined, formData: Form) => void;
    rejectDiveSite:    (id: number | undefined) => void;
  };   

export default function DiveSiteEvalView(props: SeaLifePhotoEvalViewProps) {
    const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<Form>({
        values: props.values,
      });

    const [buttonPressed, setButtonPressed] = useState<number>(0)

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
        {buttonPressed === 1 &&  props.validateDiveSite(props.diveSite?.id, data)} 
        {buttonPressed === 2 &&  props.rejectDiveSite(props.diveSite?.id)}
      };

    if (!props.diveSite) {
        return null;
    }

    // The order of the map, the fields and the buttons is the order of the old form.
    return (
        <form onSubmit={handleSubmit(onSubmit, handleError)} className="ss-eval ss-eval--split">
            <div className={style.map}>
                <MapLoader/>
            </div>

            <div className="ss-eval_part">
                <div className="ss-surface ss-card">
                    <TextInput
                        className={style.title}
                        aria-label="Dive site name"
                        error={errors.siteName}
                        {...register('siteName', FormRules.siteName)}
                    />
                    <div className="ss-field">
                        <span className="ss-label">Contributor: </span>
                        <span className="ss-value">{props.diveSite?.newusername}</span>
                    </div>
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
                    >
                        Approve
                    </Button>
                    <Button
                        onClick={() => setButtonPressed(2)}
                        variant="danger"
                        type="submit"
                    >
                        Reject
                    </Button>
                </div>
            </div>
        </form>
    )
}
