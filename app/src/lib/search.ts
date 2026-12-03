import { kindFromPoi, placeKey, type Place } from "@/data";

const TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
const BBOX = "100.30,13.50,100.95,14.05";

/** Search every public place in Bangkok. Mapbox when a token is set, otherwise OpenStreetMap's Nominatim. Only allowed kinds come back. */
export async function searchPlaces(q: string, signal?: AbortSignal): Promise<Place[]> {
  const text = q.trim();
  if (text.length < 2) return [];
  if (TOKEN) {
    const r = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(text)}.json?access_token=${TOKEN}&bbox=${BBOX}&types=poi&limit=10&language=en`, { signal });
    const j = await r.json();
    return (j.features ?? []).flatMap((f: any): Place[] => {
      const kind = kindFromPoi(f.properties?.maki, (f.properties?.category ?? "").split(",")[0]?.trim());
      const [lng, lat] = f.center ?? [];
      return kind && lat ? [{ key: placeKey(f.text, lat, lng), nameEn: f.text, nameTh: f.text, kind, lat, lng }] : [];
    });
  }
  const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text)}&format=jsonv2&limit=12&viewbox=100.30,14.05,100.95,13.50&bounded=1&namedetails=1&accept-language=en`, { signal });
  const j = await r.json();
  return (j as any[]).flatMap((x): Place[] => {
    const kind = kindFromPoi(x.type, x.type) ?? kindFromPoi(x.category, x.type);
    const lat = Number(x.lat), lng = Number(x.lon);
    const nameEn = x.namedetails?.["name:en"] ?? x.name ?? "";
    return kind && nameEn ? [{ key: placeKey(nameEn, lat, lng), nameEn, nameTh: x.namedetails?.["name:th"] ?? nameEn, kind, lat, lng }] : [];
  });
}
