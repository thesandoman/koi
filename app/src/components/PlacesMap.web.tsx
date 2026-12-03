import { useEffect, useRef, useState } from "react";
import { useColorScheme } from "react-native";
import "maplibre-gl/dist/maplibre-gl.css";
import "mapbox-gl/dist/mapbox-gl.css";
import { BANGKOK, FEATURED, kindFromPoi, placeKey, venueByKey } from "@/data";
import { palette } from "@/theme";
import { MAP_PROVIDER, type PlacesMapProps } from "./placesMapTypes";

const TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
// Map-data classes Koi offers (see kindFromPoi); everything else on the map is never pinnable.
const OMT_PLACES = ["park", "museum", "library", "place_of_worship", "attraction", "zoo", "garden"];
const OMT_FOOD = ["cafe", "restaurant", "fast_food"];

const pinSvg = (fill: string, stroke: string, dot: string) =>
  `<svg width="28" height="37" viewBox="122 7 28 37" aria-hidden="true"><path d="M136 42 C128 32 124 27 124 21 A12 12 0 1 1 148 21 C148 27 144 32 136 42 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/><circle cx="136" cy="21" r="4.5" fill="${dot}"/></svg>`;

/**
 * The real Bangkok map. With EXPO_PUBLIC_MAPBOX_TOKEN set it is Mapbox GL; without it, MapLibre on free OpenFreeMap tiles.
 * Koi picks are pins; any other public place (park, café, museum, market, temple...) can be tapped. Your own location is never used.
 */
export function PlacesMap({ pins, selectedKey, kindFilter, focus, height, onPickFeatured, onPickPoi, onNotAllowed, onFail }: PlacesMapProps) {
  const dark = useColorScheme() === "dark";
  const c = dark ? palette.dark : palette.light;
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<{ map: any; lib: any; markers: any[] } | null>(null);
  const [ready, setReady] = useState(0);
  const cb = useRef({ onPickFeatured, onPickPoi, onNotAllowed, onFail });
  cb.current = { onPickFeatured, onPickPoi, onNotAllowed, onFail };

  // Create the map once per colour scheme.
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const mod: any = await (TOKEN ? import("mapbox-gl") : import("maplibre-gl"));
        const lib: any = mod.default ?? mod;
        if (dead || !box.current) return;
        if (TOKEN) lib.accessToken = TOKEN;
        const map = new lib.Map({
          container: box.current,
          style: TOKEN ? (dark ? "mapbox://styles/mapbox/dark-v11" : "mapbox://styles/mapbox/light-v11") : "https://tiles.openfreemap.org/styles/positron",
          center: BANGKOK.center, zoom: 10.4, minZoom: 9.5, maxBounds: [[BANGKOK.bounds[0][0] - 0.2, BANGKOK.bounds[0][1] - 0.2], [BANGKOK.bounds[1][0] + 0.2, BANGKOK.bounds[1][1] + 0.2]],
          dragRotate: false, pitchWithRotate: false, attributionControl: false, cooperativeGestures: false,
        });
        map.touchZoomRotate?.disableRotation?.();
        map.addControl(new lib.AttributionControl({ compact: true }), "bottom-right");
        const lats = FEATURED.map((v) => v.lat), lngs = FEATURED.map((v) => v.lng);
        // Fit every Koi pick on screen, leaving room for the floating controls on top and the pin shelf below.
        const fit = () => map.fitBounds([[Math.min(...lngs) - 0.01, Math.min(...lats) - 0.01], [Math.max(...lngs) + 0.01, Math.max(...lats) + 0.01]], { padding: { top: 170, bottom: 150, left: 28, right: 28 }, duration: 0 });
        // Keep every pick framed while the layout is still settling; stop the moment the person touches the map.
        let touched = false;
        const settle = () => { map.resize(); if (!touched && box.current && box.current.clientHeight > 300) fit(); };
        box.current?.addEventListener("pointerdown", () => { touched = true; }, { once: true });
        box.current?.addEventListener("wheel", () => { touched = true; }, { once: true });
        settle();
        live.current = { map, lib, markers: [] };
        (window as any).__koiMap = map; // handy for tests and debugging
        if (typeof ResizeObserver !== "undefined" && box.current) { const ro = new ResizeObserver(() => settle()); ro.observe(box.current); (map as any).__ro = ro; }
        setReady((n) => n + 1);
        let failed = false, loadedOnce = false;
        const fail = () => { if (!failed && !loadedOnce) { failed = true; cb.current.onFail(); } };
        // Style-level failures (no tile or source attached) before the first load mean the map can't work; fall back to the schematic.
        map.on("error", (e: any) => { if (!e?.tile && !e?.sourceId) fail(); });
        setTimeout(fail, 20000);
        map.on("zoom", () => {
          const z = map.getZoom();
          live.current?.markers.forEach((m: any) => { const el = m.getElement() as HTMLElement; const lab = el.querySelector("[data-label]") as HTMLElement | null; const pinned = el.getAttribute("aria-pressed") === "true"; if (lab) lab.style.display = z >= 12.2 || pinned ? "block" : "none"; const svg = el.querySelector("svg") as SVGElement | null; if (svg) svg.style.transform = z >= 12.2 ? "none" : "scale(.7)"; });
        });
        map.on("load", () => {
          loadedOnce = true;
          if (!TOKEN) {
            const places = ["any", ["in", ["get", "class"], ["literal", OMT_PLACES]], ["==", ["get", "subclass"], "marketplace"]];
            const food = ["in", ["get", "class"], ["literal", OMT_FOOD]];
            const dot = (r: number) => ({ "circle-radius": r, "circle-color": c.leaf, "circle-stroke-color": c.card, "circle-stroke-width": 1.6 });
            // Parks, museums, temples and markets at city scale; cafés and restaurants only when you zoom right in.
            map.addLayer({ id: "koi-poi-dots", type: "circle", source: "openmaptiles", "source-layer": "poi", minzoom: 14.6, filter: places, paint: dot(5) });
            map.addLayer({ id: "koi-poi-food", type: "circle", source: "openmaptiles", "source-layer": "poi", minzoom: 16, filter: food, paint: dot(4.5) });
            map.addLayer({ id: "koi-poi-names", type: "symbol", source: "openmaptiles", "source-layer": "poi", minzoom: 15, filter: ["any", places, food], layout: { "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]], "text-font": ["Noto Sans Regular"], "text-size": 11, "text-offset": [0, 0.9], "text-anchor": "top", "text-optional": true }, paint: { "text-color": c.body, "text-halo-color": c.card, "text-halo-width": 1.3 } });
          }
        });
        map.on("click", (e: any) => {
          const ids = (TOKEN ? ["poi-label"] : ["koi-poi-dots", "koi-poi-food", "koi-poi-names"]).filter((id) => map.getLayer(id));
          const pad = 14;
          const f = map.queryRenderedFeatures([[e.point.x - pad, e.point.y - pad], [e.point.x + pad, e.point.y + pad]], { layers: ids })[0];
          if (!f) return;
          const p = f.properties ?? {};
          const nameEn = String(p["name:en"] ?? p.name_en ?? p.name ?? "").trim();
          if (!nameEn) return;
          const kind = kindFromPoi(p.maki ?? p.class, p.subclass ?? p.type);
          if (!kind) { cb.current.onNotAllowed?.(); return; }
          const [lng, lat] = f.geometry.coordinates as [number, number];
          cb.current.onPickPoi({ key: placeKey(nameEn, lat, lng), nameEn, nameTh: String(p["name:th"] ?? p.name_th ?? nameEn), kind, lat, lng });
        });
        map.on("mouseenter", TOKEN ? "poi-label" : "koi-poi-dots", () => { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", TOKEN ? "poi-label" : "koi-poi-dots", () => { map.getCanvas().style.cursor = ""; });
      } catch { cb.current.onFail(); }
    })();
    return () => { dead = true; live.current?.markers.forEach((m) => m.remove()); (live.current?.map as any)?.__ro?.disconnect(); live.current?.map.remove(); live.current = null; };
  }, [dark]); // eslint-disable-line react-hooks/exhaustive-deps

  // Koi picks and the user's other pins, redrawn whenever pins, selection or filter change.
  useEffect(() => {
    const cur = live.current;
    if (!cur) return;
    cur.markers.forEach((m) => m.remove());
    cur.markers = [];
    const keys = new Set<string>([...FEATURED.map((v) => v.key), ...pins]);
    keys.forEach((k) => {
      const v = venueByKey.get(k);
      if (!v) return;
      const on = pins.includes(k), picked = selectedKey === k, dim = !!kindFilter && v.kind !== kindFilter && !on;
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-pressed", String(on));
      // The marker root is positioned by the map (it sets its transform); never transition or scale it, or pins lag behind while you pan.
      el.style.cssText = "all:unset;position:absolute;top:0;left:0;cursor:pointer;min-width:44px;min-height:44px;display:flex;align-items:flex-end;justify-content:center;will-change:transform;";
      const inner = document.createElement("span");
      inner.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:1px;opacity:${dim ? 0.3 : 1};transform:${picked ? "scale(1.18)" : "none"};transform-origin:50% 100%;transition:transform .18s,opacity .18s;`;
      inner.innerHTML = pinSvg(on ? c.leaf : v.featured ? c.card : c.leafSoft, on ? c.leaf : c.body, on ? c.card : c.body);
      if (v.precision === "area") (inner.firstElementChild as SVGElement).style.cssText = "stroke-dasharray:3 2";
      const t = document.createElement("span");
      t.dataset.label = "1";
      t.textContent = v.nameEn;
      t.style.cssText = `font:600 11px/1.15 Inter Koi,system-ui,sans-serif;max-width:104px;text-align:center;color:${on ? c.leaf : c.ink};text-shadow:0 0 3px ${c.card},0 0 3px ${c.card},0 0 3px ${c.card};`;
      inner.appendChild(t);
      el.appendChild(inner);
      // Names appear only when zoomed in, and the pin shrinks at city scale, so the map stays calm instead of a pile of overlapping words.
      const z0 = cur.map.getZoom(); t.style.display = z0 >= 12.2 || picked || on ? "block" : "none"; inner.firstElementChild && ((inner.firstElementChild as SVGElement).style.transform = z0 >= 12.2 ? "none" : "scale(.7)");
      el.addEventListener("click", (e) => { e.stopPropagation(); cb.current.onPickFeatured(v); });
      const mk = new cur.lib.Marker({ element: el, anchor: "bottom", offset: [0, 18] }).setLngLat([v.lng, v.lat]).addTo(cur.map);
      el.setAttribute("aria-label", on ? `${v.nameEn}, pinned` : v.nameEn); // the library sets a generic "Map marker" label; give it the real name
      cur.markers.push(mk);
    });
  }, [pins, selectedKey, kindFilter, dark, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (focus && live.current) live.current.map.flyTo({ center: [focus.lng, focus.lat], zoom: Math.max(live.current.map.getZoom(), 14), speed: 0.9 });
  }, [focus?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={box} role="application" aria-label={`Map of Bangkok (${MAP_PROVIDER})`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: 0, overflow: "hidden", background: c.card }} />;
}
