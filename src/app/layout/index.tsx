import LayoutMainView from "./view";
import { MapAreaDataLoader } from "../../shared/ui/googleMap/mapAreaDataLoader";

export default function LayoutMain() {
  return (
    <>
      <MapAreaDataLoader />
                <LayoutMainView/>
    </>
  )
}
