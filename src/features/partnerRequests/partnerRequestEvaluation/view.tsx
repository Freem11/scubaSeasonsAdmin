import { PartnerRequest } from '../../../shared/entities/partnerRequest';
import Button from "../../../shared/ui/button";
import style from './styles.module.scss';
import MapLoader from "../../../shared/ui/googleMap";
import screenData from '../../../shared/strings.json';

interface ComponentViewProps {
  isLoading: boolean
  onReject: () => void
  onApprove: () => void
  partnerData: PartnerRequest | null
}

// A value that is not there (null, undefined or an empty text) shows the text "Not provided".
// The type has no `null`, but a row of the database can have no value in a column.
const shownValue = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || value === '') {
    return screenData.PartnerRequestEval.notProvided;
  }
  return `${value}`;
};

export default function PartnerRequestEvalView(props: ComponentViewProps) {
  const {onApprove , onReject, partnerData, isLoading} = props;

  if (!partnerData) {
    return <div>Please choose partner</div>;
  }

  // The order of the map, the texts and the buttons is the order of the old view.
  // Each value goes through `shownValue`, so a value that is not there does not show the word "null" or "undefined".
  return (
    <div className="ss-eval ss-eval--split">
      <div className={style.map}>
        <MapLoader/>
      </div>

      <div className="ss-eval_part">
        <h2 className="ss-title">
          {partnerData.businessName || 'ERROR'}
        </h2>
        <div className="ss-surface ss-card">
          <div className="ss-field ss-field--plain">
            <span className="ss-label">Contributor: </span>
            <span className="ss-value">{shownValue(partnerData.userEmail)}</span>
          </div>
          <div className={style.pair}>
            <div className="ss-field ss-field--plain">
              <span className="ss-label">Lat: </span>
              <span className="ss-value">{shownValue(partnerData.latitude)}</span>
            </div>
            <div className="ss-field ss-field--plain">
              <span className="ss-label">Lng: </span>
              <span className="ss-value">{shownValue(partnerData.longitude)}</span>
            </div>
          </div>
          <div className="ss-field">
            <span className="ss-label">Website: </span>
            <span className="ss-value">{shownValue(partnerData.webpageLink)}</span>
          </div>
        </div>

        <div className="ss-actions">
          <Button
            onClick={onApprove}
            variant="primary"
            disabled={isLoading}
          >
            Approve
          </Button>
          <Button
            onClick={onReject}
            variant="danger"
            disabled={isLoading}
          >
            Reject
          </Button>
        </div>
      </div>
    </div>
  )
}
