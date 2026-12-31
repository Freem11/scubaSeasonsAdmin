import { Marker } from '@react-google-maps/api';
import icon from '../../../../../assets/DiveCentre24x24.png';
import iconGold from '../../../../../assets/AnchorGold.png';
import { useMapStore } from '../../useMapStore';

type MarkerDiveShopProps = {
  id:       number
  title:    string
  position: google.maps.LatLngLiteral
};

export function MarkerDiveShop(props: MarkerDiveShopProps) {
  // The selector gives a boolean, so the marker renders again only when its own colour changes.
  const isProposed = useMapStore((s) => s.proposedShops.some(item => item.id === props.id));

  return (
    <Marker
      icon={isProposed ? iconGold : icon}
      title={props.title}
      position={props.position}
    >
    </Marker>
  );
}
