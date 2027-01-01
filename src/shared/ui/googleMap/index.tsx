import { useContext, useMemo } from 'react';
import { MapContext } from './mapContext';
import { useMapStore } from './useMapStore';
import { debounce } from '../../helpers/debounce';
import MapView from './view';


export default function MapLoader() {
  const mapContext = useContext(MapContext);
  const proposedSites = useMapStore((s) => s.proposedSites);
  const proposedShops = useMapStore((s) => s.proposedShops);
  const diveSites = useMapStore((s) => s.diveSites);
  const diveShops = useMapStore((s) => s.diveShops);

  const center = useMemo(() => ({
    lat: mapContext.initialPoint[0],
    lng: mapContext.initialPoint[1],
  }), []);

  const handleOnLoad = (map: google.maps.Map) => {
    mapContext.setMapRef(map);
  };

  const handleBoundsChange = debounce(async () => {
    if (!mapContext.mapRef) {
      return;
    }
    const boundaries = mapContext.mapRef.getBounds();
    if (boundaries) {
      mapContext.setBoundaries(boundaries);
    }
  }, 500);

  return (
    <MapView
      googleMapApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      mapConfig={mapContext.mapConfig}
      center={center}
      onLoad={handleOnLoad}
      handleBoundsChange={handleBoundsChange}
      diveSites={proposedSites.length === 0 ? [] : diveSites.items}
      diveShops={proposedShops.length === 0 ? [] : diveShops.items}
      proposedSites={proposedSites}
      proposedShops={proposedShops}
    />
  );
}
