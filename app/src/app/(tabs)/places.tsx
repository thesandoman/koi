import { useCallback, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { FEATURED, KINDS, kindLabel, registerPlace, venueByKey, venueName, type AppVenue, type Kind, type Place } from "@/data";
import { fonts, radius, useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, T, hap } from "@/components/ui";
import { MapCanvas } from "@/components/MapCanvas";
import { PlacesMap } from "@/components/PlacesMap";
import { MAP_PROVIDER } from "@/components/placesMapTypes";
import { VenueSheet } from "@/components/VenueSheet";
import { searchPlaces } from "@/lib/search";

/** The whole screen is the map. Everything else floats on it: search and kinds on top, your five pins at the bottom. */
export default function Places() {
  const { s, t, pin, pinPlace } = useKoi();
  const c = useColors();
  const router = useRouter();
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
  const surprise = () => { const pool = FEATURED.filter((v) => !s.pins.includes(v.key)); open(pool[Math.floor(Math.random() * pool.length)] ?? FEATURED[0]); hap("light"); };
  const onSearch = (text: string) => {
    setQ(text);
    if (timer.current) clearTimeout(timer.current);
    if (text.trim().length < 2) return setResults(null);
    const mine = ++seq.current;
    timer.current = setTimeout(async () => { try { const r = await searchPlaces(text); if (mine === seq.current) setResults(r); } catch { if (mine === seq.current) setResults([]); } }, 450);
  };
  const f = fonts[s.lang];
  const showReal = Platform.OS === "web" && !failed;
  const glass = { backgroundColor: c.card, borderRadius: radius.full, shadowColor: "#4A182C", shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 6 } as const;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg2 }}>
      {showReal ? (
        <PlacesMap height={0} pins={s.pins} selectedKey={sel?.key} kindFilter={kind} focus={focus} onPickFeatured={open} onPickPoi={pickPoi} onNotAllowed={() => setNote(t("places.notAllowed"))} onFail={() => setFailed(true)} />
      ) : (
        <View style={{ flex: 1, paddingTop: 120 }}><MapCanvas pins={s.pins.filter((k) => venueByKey.get(k)?.featured)} onToggle={(k) => { const v = venueByKey.get(k); if (v) open(v); }} height={420} /></View>
      )}

      <SafeAreaView pointerEvents="box-none" edges={["top"]} style={{ position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: 14, gap: 8, zIndex: 20 }}>
        <View pointerEvents="box-none" style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          {searching ? (
            <TextInput autoFocus value={q} onChangeText={onSearch} placeholder={t("places.searchHint")} placeholderTextColor={c.body} accessibilityLabel={t("places.search")}
              style={{ ...glass, flex: 1, minHeight: 48, paddingHorizontal: 18, color: c.ink, fontFamily: f.body, fontSize: 16 }} />
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={t("places.search")} onPress={() => setSearching(true)} style={{ ...glass, flex: 1, minHeight: 48, paddingHorizontal: 18, justifyContent: "center" }}>
              <T muted numberOfLines={1}>{t("places.searchShort")}</T>
            </Pressable>
          )}
          {searching
            ? <Pressable accessibilityRole="button" accessibilityLabel={t("sheet.close")} onPress={() => { setSearching(false); setResults(null); setQ(""); }} style={{ ...glass, minHeight: 48, paddingHorizontal: 16, justifyContent: "center" }}><T>{t("sheet.close")}</T></Pressable>
            : <>
                <Pressable accessibilityRole="button" accessibilityLabel={t("map.surprise")} onPress={surprise} style={{ ...glass, minHeight: 48, paddingHorizontal: 16, justifyContent: "center" }}><T style={{ fontFamily: f.semi }}>{t("map.surprise")}</T></Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={t("places.duels")} onPress={() => router.push("/duels")} style={{ ...glass, backgroundColor: c.rose, minHeight: 48, paddingHorizontal: 16, justifyContent: "center" }}><T style={{ fontFamily: f.semi, color: c.onRose }}>{t("places.duels")}</T></Pressable>
              </>}
        </View>
        {searching && results && (
          <View style={{ backgroundColor: c.card, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 6, shadowColor: "#4A182C", shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } }}>
            {results.slice(0, 6).map((p) => {
              const v = venueByKey.get(p.key) ?? registerPlace(p);
              return <Pressable key={p.key} accessibilityRole="button" onPress={() => { setSearching(false); setResults(null); setQ(""); open(v); }} style={{ minHeight: 48, justifyContent: "center" }}><T>{venueName(v, s.lang)} <T muted>· {kindLabel[v.kind as Kind]?.[s.lang]}</T></T></Pressable>;
            })}
            {results.length === 0 && <T v="small" muted style={{ paddingVertical: 12 }}>{t("places.noResults")}</T>}
          </View>
        )}
        {!searching && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -14 }} contentContainerStyle={{ paddingHorizontal: 14, columnGap: 8 }}>
            {[null, ...KINDS].map((k) => (
              <Pressable key={k ?? "all"} accessibilityRole="button" accessibilityState={{ selected: kind === k }} onPress={() => setKind(k)} style={{ ...glass, minHeight: 40, paddingHorizontal: 16, justifyContent: "center", backgroundColor: kind === k ? c.leafSoft : c.card }}>
                <T v="small" style={{ color: kind === k ? c.leaf : c.body, fontFamily: kind === k ? f.semi : f.body }}>{k ? kindLabel[k][s.lang] : t("places.all")}</T>
              </Pressable>
            ))}
          </ScrollView>
        )}
        {note && !sel ? <View style={{ ...glass, alignSelf: "flex-start", paddingHorizontal: 16, paddingVertical: 10 }}><T v="small" style={{ color: c.rose }}>{note}</T></View> : null}
      </SafeAreaView>

      {sel ? (
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 30 }}>
          <VenueSheet v={sel} pinned={s.pins.includes(sel.key)} note={note} onPin={() => togglePin(sel)} onClose={() => { setSel(null); setNote(""); }} />
        </View>
      ) : (
        <View pointerEvents="box-none" style={{ position: "absolute", left: 14, right: 14, bottom: 44, zIndex: 20 }}>
          <View style={{ ...glass, borderRadius: 28, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 10, paddingVertical: 4 }} accessibilityLabel={t("places.shelf")}>
            {[0, 1, 2, 3, 4].map((n) => {
              const k = s.pins[n]; const v = k ? venueByKey.get(k) : undefined;
              return (
                <Pressable key={n} accessibilityRole="button" accessibilityLabel={v ? venueName(v, s.lang) : t("places.slot")} onPress={() => (v ? open(v) : (setSearching(true), setResults(null)))} style={{ width: 58, alignItems: "center", minHeight: 52, justifyContent: "center" }}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: v ? c.leaf : "transparent", borderWidth: v ? 0 : 2, borderStyle: "dashed", borderColor: c.line }}>
                    <T v="label" style={{ color: v ? c.card : c.body }}>{v ? String(n + 1) : "+"}</T>
                  </View>
                  <T v="label" muted numberOfLines={1} style={{ marginTop: 2, maxWidth: 58, textAlign: "center" }}>{v ? venueName(v, s.lang) : ""}</T>
                </Pressable>
              );
            })}
          </View>
          {showReal && <T v="label" muted numberOfLines={2} style={{ textAlign: "center", marginTop: 4, backgroundColor: c.bg, paddingHorizontal: 8, borderRadius: 10, alignSelf: "center" }}>{t("map.privacy", { provider: MAP_PROVIDER === "mapbox" ? "Mapbox" : "OpenFreeMap" })}</T>}
        </View>
      )}
    </View>
  );
}
