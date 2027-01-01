import { useContext, useEffect, useRef } from 'react';
import { MapContext } from './mapContext';
import { useMapStore } from './useMapStore';

/**
 * Starts the read of the dive sites and the dive shops when the area of the map changes. It shows nothing.
 * Mount it one time, below `MapContextProvider`, for the full time that a user is signed in.
 *
 * The key of the effect is the text of the area, not the object. So two areas with equal corners start one read,
 * and the mount of a map starts no read.
 *
 * This is a component, and not a hook in the layout: a component that reads `MapContext` renders again
 * on each change of that context, and the layout must not do that.
 */
export function MapAreaDataLoader() {
  const { boundaries } = useContext(MapContext);
  const loadForBounds = useMapStore((s) => s.loadForBounds);

  const areaText = boundaries?.toString();
  const newestBoundaries = useRef(boundaries);
  newestBoundaries.current = boundaries;

  useEffect(() => {
    if (newestBoundaries.current) {
      loadForBounds(newestBoundaries.current);
    }
  }, [areaText, loadForBounds]);

  return null;
}
