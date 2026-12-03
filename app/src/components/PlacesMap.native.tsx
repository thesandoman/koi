import { useEffect } from "react";
import type { PlacesMapProps } from "./placesMapTypes";

/** The real map is web-only for now; native falls back to the offline schematic of the Koi picks. */
export function PlacesMap({ onFail }: PlacesMapProps) {
  useEffect(() => { onFail(); }, [onFail]);
  return null;
}
