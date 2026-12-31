import { PartnerRequest } from '../../../shared/entities/partnerRequest';
import Button from "../../../shared/ui/button";
import style from './styles.module.scss';
import MapLoader from "../../../shared/ui/googleMap";

interface ComponentViewProps {
  isLoading: boolean
  onReject: () => void
  onApprove: () => void
  partnerData: PartnerRequest | null
}

export default function PartnerRequestEvalView(props: ComponentViewProps) {
  const {onApprove , onReject, partnerData, isLoading} = props;

  if (!partnerData) {
    return <div>Please choose partner</div>;
  }

  // The order of the map, the texts and the buttons is the order of the old view. Each text has the same characters:
  // a value goes through a template string, as before, so a value that is not there shows the same word as before.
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
            <span className="ss-value">{`${partnerData.userEmail}`}</span>
          </div>
          <div className={style.pair}>
            <div className="ss-field ss-field--plain">
              <span className="ss-label">Lat: </span>
              <span className="ss-value">{`${partnerData.latitude}`}</span>
            </div>
            <div className="ss-field ss-field--plain">
              <span className="ss-label">Lng: </span>
              <span className="ss-value">{`${partnerData.longitude}`}</span>
            </div>
          </div>
          <div className="ss-field">
            <span className="ss-label">Website: </span>
            <span className="ss-value">{`${partnerData.webpageLink}`}</span>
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
