import { ComponentProps, useState } from "react";
import { Form } from "./form";
import { TripRequest } from "../../../shared/entities/tripRequest";
import styles from './styles.module.scss';
import {  Label } from "reactstrap";
import Button from "../../../shared/ui/button";
import { useForm, FieldErrors } from "react-hook-form";
import Icon from "../../../shared/icons/Icon";
import SiteSelector from "../../../shared/ui/siteSelector";

type TripRequestEvalViewProps = {
    updatedValues?: Form
    oldValues?: Form
    record: TripRequest | null
    validateTripRequest: (id: number | undefined, formData: Form) => void
    rejectTripRequest: (id: number | undefined) => void
  };

// One line of the form: an icon, then the label above its value. `changed` gives the value the mark of a changed value.
type LineProps = {
    icon: ComponentProps<typeof Icon>['name']
    label: string
    value: string | undefined
    changed?: boolean
};

function Line(props: LineProps) {
    return (
        <div className={styles.line}>
            <div className={styles.icons}>
                <Icon name={props.icon} width={24} height={24} color="currentColor" />
            </div>
            <div className="ss-field ss-field--plain">
                <span className="ss-label">{props.label}</span>
                <span className={`ss-value ${props.changed ? 'ss-value--changed' : ''}`}>{props.value}</span>
            </div>
        </div>
    );
}

export default function TripRequestEvalView(props: TripRequestEvalViewProps) {
    const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<Form>({
        values: props.updatedValues,
    });

    const [buttonPressed, setButtonPressed] = useState<number>(0)      
    const onSubmit = (data: Form) => {
        {buttonPressed === 1 &&  props.validateTripRequest(props.record?.id, data)} 
        {buttonPressed === 2 &&  props.rejectTripRequest(props.record?.id)}
    };

    const handleError = (errors: FieldErrors<Form>) => {
        console.log(errors)
      };

    if (!props.record) {
        return null;
    }

    // True when the two columns show a different value. With no original data, no value has the mark.
    const isChanged = (updated: string | undefined, original: string | undefined) =>
        props.oldValues !== undefined && (updated ?? '') !== (original ?? '');

    // The order of the texts, the text boxes and the buttons is the order of the old form.
    return (
        <>
        {props.record?.requestType === "Edit" ?
        <form onSubmit={handleSubmit(onSubmit, handleError)} className="ss-eval">
            {/* "Updated Data" and "Original Data": side by side in a wide window, one below the other in a narrow window. */}
            <div className="ss-columns">
                <div className="ss-surface ss-card">
                    <h3 className="ss-heading">Updated Data</h3>
                    <Line icon="store" label="TripName: " value={props.record?.tripName} changed={isChanged(props.record?.tripName, props.oldValues?.tripName)} />
                    <Line icon="link" label="Booking Page URL: " value={props.record?.BookingPage} changed={isChanged(props.record?.BookingPage, props.oldValues?.BookingPage)} />
                    <Line icon="currency-usd" label="Price: " value={props.record?.price} changed={isChanged(props.record?.price, props.oldValues?.price)} />
                    <Line icon="calendar-start" label="Start Date: " value={props.record?.startDate} changed={isChanged(props.record?.startDate, props.oldValues?.startDate)} />
                    <Line icon="calendar-end" label="End Date: " value={props.record?.endDate} changed={isChanged(props.record?.endDate, props.oldValues?.endDate)} />
                    <div className={styles.sites}>
                        <div className={styles.sitesHead}>
                            <div className={styles.icons}>
                                <Icon name="anchor" width={24} height={24} color="currentColor" />
                            </div>
                            <span className="ss-label">Dive Sites:</span>
                        </div>
                        <SiteSelector error={false} siteIds={props.record?.siteList || []}/>
                    </div>
                    <Label label="Details" className={`ss-field ${styles.details}`}>
                        <textarea
                            className={`${styles.textarea} ${errors.siteList ? styles.textareaError : ''}`}
                            placeholder="What divers need to know about this trip..."
                            aria-label="Details"
                            value={props.record?.description}
                            readOnly
                        />
                    </Label>
                </div>

                <div className="ss-surface ss-card">
                    <h3 className="ss-heading">Original Data</h3>
                    <Line icon="store" label="TripName: " value={props.oldValues?.tripName} />
                    <Line icon="link" label="Booking Page URL: " value={props.oldValues?.BookingPage} />
                    <Line icon="currency-usd" label="Price: " value={props.oldValues?.price} />
                    <Line icon="calendar-start" label="Start Date: " value={props.oldValues?.startDate} />
                    <Line icon="calendar-end" label="End Date: " value={props.oldValues?.endDate} />
                    <div className={styles.sites}>
                        <div className={styles.sitesHead}>
                            <div className={styles.icons}>
                                <Icon name="anchor" width={24} height={24} color="currentColor" />
                            </div>
                            <span className="ss-label">Dive Sites:</span>
                        </div>
                        <SiteSelector error={false} siteIds={props.oldValues?.siteList || []}/>
                    </div>
                    <Label label="Details" className={`ss-field ${styles.details}`}>
                        <textarea
                            className={`${styles.textarea} ${errors.siteList ? styles.textareaError : ''}`}
                            placeholder="What divers need to know about this trip..."
                            aria-label="Details"
                            value={props.oldValues?.description}
                            readOnly
                        />
                    </Label>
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
                >Reject</Button>
            </div>
        </form>
            :
            <form onSubmit={handleSubmit(onSubmit, handleError)} className="ss-eval">
                <div className="ss-columns">
                    <div className="ss-surface ss-card">
                        <Line icon="store" label="TripName: " value={props.record?.tripName} />
                        <Line icon="link" label="Booking Page URL: " value={props.record?.BookingPage} />
                        <Line icon="currency-usd" label="Price: " value={props.record?.price} />
                        <Line icon="calendar-start" label="Start Date: " value={props.record?.startDate} />
                        <Line icon="calendar-end" label="End Date: " value={props.record?.endDate} />
                    </div>

                    <div className="ss-surface ss-card">
                        <div className={`${styles.sites} ${styles.sitesFirst}`}>
                            <div className={styles.sitesHead}>
                                <div className={styles.icons}>
                                    <Icon name="anchor" width={24} height={24} color="currentColor" />
                                </div>
                                <span className="ss-label">Dive Sites:</span>
                            </div>
                            <SiteSelector error={false} siteIds={props.record?.siteList || []}/>
                        </div>
                    </div>
                </div>
                <div className="ss-surface ss-card">
                    <Label label="Details" className={`ss-field ss-field--plain ${styles.details}`}>
                        <textarea
                            className={`${styles.textarea} ${errors.siteList ? styles.textareaError : ''}`}
                            placeholder="What divers need to know about this trip..."
                            aria-label="Details"
                            {...register('description', )}
                        />
                    </Label>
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
                    >Reject</Button>
                </div>
            </form>
        }
        </>
    )
}
