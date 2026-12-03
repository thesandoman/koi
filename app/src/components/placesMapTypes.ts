import type { AppVenue, Kind, Place } from "@/data";

export type PlacesMapProps = {
  pins: string[];
  selectedKey?: string | null;
  kindFilter?: Kind | null;
  focus?: { lat: number; lng: number; n: number } | null;
  height: number;
  onPickFeatured: (v: AppVenue) => void;
  onPickPoi: (p: Place) => void;
  onNotAllowed?: () => void;
  onFail: () => void;
};
export const MAP_PROVIDER = process.env.EXPO_PUBLIC_MAPBOX_TOKEN ? "mapbox" : "openfreemap";
