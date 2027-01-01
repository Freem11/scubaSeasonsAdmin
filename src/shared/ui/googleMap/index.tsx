import { useContext, useEffect, useMemo, useState } from 'react';
import { MapContext } from './mapContext';
import { DiveSiteContext } from '../../../state/diveSiteContext';
import { DiveShopContext } from '../../../state/diveShopContext';
import { useMapStore } from './useMapStore';
import { debounce } from '../../helpers/debounce';
import MapView from './view';


export default function MapLoader() {
  const mapContext = useContext(MapContext);
  const [tempMarker, setTempMarker] = useState<{ lat: number, lng: number } | null>(null);
  const proposedSites = useMapStore((s) => s.proposedSites);
  const proposedShops = useMapStore((s) => s.proposedShops);
 
  const diveSiteContext = useContext(DiveSiteContext);
  const diveShopContext = useContext(DiveShopContext);
  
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

  useEffect(() => {
    if (mapContext.mapRef) {
      if (diveSiteContext.selectedDiveSite && !diveSiteContext.selectedDiveSite.lat) {
        setTempMarker({
          lat: diveSiteContext.selectedDiveSite.lat,
          lng: diveSiteContext.selectedDiveSite.lng,
        });
      }

      if (diveShopContext.selectedShop && !diveShopContext.selectedShop.lat) {
        setTempMarker({
          lat: diveShopContext.selectedShop.lat,
          lng: diveShopContext.selectedShop.lng,
        });
      }
    }

    setTimeout(() => {
      setTempMarker(null);
    }, 2000);
  }, [diveSiteContext.selectedDiveSite, diveShopContext.selectedShop]);


  return (
    <MapView
      googleMapApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      mapConfig={mapContext.mapConfig}
      center={center}
      tempMarker={tempMarker}
      onLoad={handleOnLoad}
      handleBoundsChange={handleBoundsChange}
      diveSites={proposedSites.length === 0 ? [] : diveSiteContext.basicCollection.items}
      diveShops={proposedShops.length === 0 ? [] : diveShopContext.collection.items}
      proposedSites={proposedSites}
      proposedShops={proposedShops}
    />
  );
}
