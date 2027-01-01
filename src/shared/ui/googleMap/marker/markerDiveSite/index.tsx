import { Marker } from '@react-google-maps/api';
import icon from '../../../../../assets/AnchorBlue1.png';
import iconGold from '../../../../../assets/AnchorGold.png';
import { useMapStore } from '../../useMapStore';

type MarkerDiveSiteProps = {
  id:       number
  title:    string
  position: google.maps.LatLngLiteral
};

export function MarkerDiveSite(props: MarkerDiveSiteProps) {
  // The selector gives a boolean, so the marker renders again only when its own colour changes.
  const isProposed = useMapStore((s) => s.proposedSites.some(item => item.id === props.id));

  return (
    <Marker
      icon={isProposed ? iconGold : icon}
      title={props.title}
      position={props.position}
    >
    </Marker>
  );
}
