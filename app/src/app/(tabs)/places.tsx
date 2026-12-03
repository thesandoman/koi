import { useCallback, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { FEATURED, KINDS, kindLabel, registerPlace, venueByKey, venueName, type AppVenue, type Kind, type Place } from "@/data";
import { fonts, radius, useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, T, hap } from "@/components/ui";
import { MapCanvas } from "@/components/MapCanvas";
import { PlacesMap } from "@/components/PlacesMap";
import { MAP_PROVIDER } from "@/components/placesMapTypes";
import { VenueSheet } from "@/components/VenueSheet";
import { searchPlaces } from "@/lib/search";

export default function Places() {
  const { s, t, pin, pinPlace } = useKoi();
  const c = useColors();
  const router = useRouter();
  const [h, setH] = useState(480);
  const [failed, setFailed] = useState(false);
  const [sel, setSel] = useState<AppVenue | null>(null);
  const [note, setNote] = useState("");
  const [kind, setKind] = useState<Kind | null>(null);
  const [focus, setFocus] = useState<{ lat: number; lng: number; n: number } | null>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [searching, setSearching] = useState(false);
  const seq = useRef(0), timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = useCallback((v: AppVenue) => { setNote(""); setSel(v); setFocus((f) => ({ lat: v.lat, lng: v.lng, n: (f?.n ?? 0) + 1 })); }, []);
  const pickPoi = useCallback((p: Place) => open(registerPlace(p)), [open]);
  const togglePin = (v: AppVenue) => {
    const on = s.pins.includes(v.key);
    if (!on && s.pins.length >= 5) return setNote(t("map.limit"));
    setNote(""); hap("light");
    if (v.featured) pin(v.key);
    else pinPlace({ key: v.key, nameEn: v.nameEn, nameTh: v.nameTh, kind: v.kind as Kind, lat: v.lat, lng: v.lng });
  };
  const surprise = () => {
    const pool = FEATURED.filter((v) => !s.pins.includes(v.key));
    open(pool[Math.floor(Math.random() * pool.length)] ?? FEATURED[0]); hap("light");
  };
  const onSearch = (text: string) => {
    setQ(text);
    if (timer.current) clearTimeout(timer.current);
    if (text.trim().length < 2) return setResults(null);
    const mine = ++seq.current;
    timer.current = setTimeout(async () => {
      try { const r = await searchPlaces(text); if (mine === seq.current) setResults(r); } catch { if (mine === seq.current) setResults([]); }
    }, 450);
  };
  const f = fonts[s.lang];
  const showReal = Platform.OS === "web" && !failed;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: Platform.OS === "web" ? 20 : 54, paddingHorizontal: 24, gap: 2 }}>
        <T v="title" accessibilityRole="header">{t("map.h")}</T>
        <T v="small" muted>{s.pins.length < 3 ? t("map.min") : t("map.count", { n: s.pins.length })}</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -24 }} contentContainerStyle={{ paddingHorizontal: 24, columnGap: 18 }}>
          {[null, ...KINDS].map((k) => (
            <Pressable key={k ?? "all"} accessibilityRole="button" accessibilityState={{ selected: kind === k }} onPress={() => setKind(k)} style={{ minHeight: 44, justifyContent: "center" }}>
              <T style={{ color: kind === k ? c.leaf : c.body, fontFamily: kind === k ? f.semi : f.body, textDecorationLine: kind === k ? "underline" : "none" }}>{k ? kindLabel[k][s.lang] : t("places.all")}</T>
            </Pressable>
          ))}
        </ScrollView>
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 20 }}>
          <LinkText label={searching ? t("sheet.close") : t("places.search")} onPress={() => { setSearching((x) => !x); setResults(null); setQ(""); }} />
          <LinkText label={t("map.surprise")} onPress={surprise} />
          <LinkText label={t("places.duels")} onPress={() => router.push("/duels")} tone="rose" />
        </View>
        {searching && (
          <View style={{ gap: 4 }}>
            <TextInput autoFocus value={q} onChangeText={onSearch} placeholder={t("places.searchHint")} placeholderTextColor={c.body} accessibilityLabel={t("places.search")}
              style={{ minHeight: 48, borderRadius: radius.full, paddingHorizontal: 18, color: c.ink, backgroundColor: c.bg2, fontFamily: f.body, fontSize: 16 }} />
            {results?.slice(0, 6).map((p) => {
              const v = venueByKey.get(p.key) ?? registerPlace(p);
              return <Pressable key={p.key} accessibilityRole="button" onPress={() => { setSearching(false); open(v); }} style={{ minHeight: 48, justifyContent: "center" }}><T>{venueName(v, s.lang)} <T muted>· {kindLabel[v.kind as Kind]?.[s.lang]}</T></T></Pressable>;
            })}
            {results && results.length === 0 && <T v="small" muted>{t("places.noResults")}</T>}
          </View>
        )}
      </View>

      <View onLayout={(e) => setH(e.nativeEvent.layout.height)} style={{ flex: 1, marginTop: 8, paddingHorizontal: 12, paddingBottom: 8 }}>
        {showReal ? (
          <PlacesMap height={Math.max(300, h - 8)} pins={s.pins} selectedKey={sel?.key} kindFilter={kind} focus={focus} onPickFeatured={open} onPickPoi={pickPoi} onNotAllowed={() => setNote(t("places.notAllowed"))} onFail={() => setFailed(true)} />
        ) : (
          <MapCanvas pins={s.pins.filter((k) => venueByKey.get(k)?.featured)} onToggle={(k) => { const v = venueByKey.get(k); if (v) open(v); }} height={Math.max(300, h - 70)} />
        )}
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 8 }} accessibilityLabel={t("places.shelf")}>
          {[0, 1, 2, 3, 4].map((n) => {
            const k = s.pins[n]; const v = k ? venueByKey.get(k) : undefined;
            return (
              <Pressable key={n} accessibilityRole="button" accessibilityLabel={v ? venueName(v, s.lang) : t("places.slot")} onPress={() => (v ? open(v) : (setSearching(true), setResults(null)))} style={{ width: 62, alignItems: "center", minHeight: 64 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: v ? c.leaf : "transparent", borderWidth: v ? 0 : 2, borderStyle: "dashed", borderColor: c.line }}>
                  <T v="label" style={{ color: v ? c.card : c.body }}>{v ? String(n + 1) : "+"}</T>
                </View>
                <T v="label" muted numberOfLines={1} style={{ marginTop: 2, maxWidth: 62, textAlign: "center" }}>{v ? venueName(v, s.lang) : ""}</T>
              </Pressable>
            );
          })}
        </View>
        {!sel && <T v="small" muted style={{ textAlign: "center", paddingTop: 6 }}>{showReal ? t("places.wander") : t("map.fine")}</T>}
        {note && !sel ? <T v="small" style={{ color: c.rose, textAlign: "center" }}>{note}</T> : null}
      </View>

      {sel && (
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
          <VenueSheet v={sel} pinned={s.pins.includes(sel.key)} note={note} onPin={() => togglePin(sel)} onClose={() => { setSel(null); setNote(""); }} />
        </View>
      )}
      <T v="label" muted style={{ paddingHorizontal: 24, paddingBottom: sel ? 0 : 8, display: sel ? "none" : "flex" }}>{showReal ? t("map.privacy", { provider: MAP_PROVIDER === "mapbox" ? "Mapbox" : "OpenFreeMap" }) : ""}</T>
    </View>
  );
}
