import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { areaName, venueByKey, venueName } from "@/data";
import { graphemes } from "@/rules/koi-rules";
import { fonts, useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, Rule, Screen, T, hap } from "@/components/ui";
import { HoursGrid } from "@/components/HoursGrid";
import { KoiFish } from "@/components/KoiFish";
import { Petals } from "@/components/Petals";
import { Ripple } from "@/components/Ripple";

const PROMPTS = ["me.p1", "me.p2", "me.p3"] as const;

/** Your story, not your stats: a name, a koi you can colour, three lines in your own words, the places you'd take someone, and when you wander. */
export default function Me() {
  const { s, t, set, hour, dating, skipDay, reset } = useKoi();
  const c = useColors();
  const router = useRouter();
  const f = fonts[s.lang];
  const [confirm, setConfirm] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const touch = (x: number, y: number) => { const id = Date.now(); hap("light"); setRipples((r) => [...r, { id, x, y }]); setTimeout(() => setRipples((r) => r.filter((q) => q.id !== id)), 2000); };
  const setPrompt = (i: number, v: string) => { if (graphemes(v) > 150) return; const p = [...s.prompts] as [string, string, string]; p[i] = v; set({ prompts: p }); };

  return (
    <Screen pad={0}>
      <Pressable accessibilityRole="button" accessibilityLabel={t("me.ripple")} onPress={(e) => touch(e.nativeEvent.locationX, e.nativeEvent.locationY)} style={{ paddingHorizontal: 28, paddingTop: 28, paddingBottom: 36, minHeight: 360, overflow: "hidden" }}>
        <Petals height={360} />
        {ripples.map((r) => <Ripple key={r.id} x={r.x} y={r.y} color={c.leaf} />)}
        <T v="small" muted>{t("me.hello")}</T>
        <T v="display" style={{ fontSize: 56, lineHeight: 58, marginTop: 4 }} accessibilityRole="header">{s.name || t("me.noName")}</T>
        <T muted style={{ marginTop: 6 }}>{t("me.around", { area: areaName(s.area, s.lang) })}</T>
        <View style={{ marginTop: 28, alignItems: "flex-start" }}>
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: s.datingOn }} accessibilityLabel={s.datingOn ? t("me.swimming") : t("me.resting")} accessibilityHint={t("me.koiHint")} onPress={() => { dating(!s.datingOn); hap("light"); }}>
            <KoiFish tone={s.koiTone} awake={s.datingOn} />
          </Pressable>
          <T style={{ marginTop: 4 }}>{s.datingOn ? t("me.swimming") : t("me.resting")}</T>
          <View style={{ flexDirection: "row", columnGap: 22 }}>
            <LinkText label={s.datingOn ? t("me.letRest") : t("me.wake")} tone="muted" onPress={() => dating(!s.datingOn)} />
            <LinkText label={t("me.colour")} tone="muted" onPress={() => set({ koiTone: (s.koiTone + 1) % 4 })} />
          </View>
        </View>
      </Pressable>

      <View style={{ paddingHorizontal: 28, gap: 22, paddingBottom: 20 }}>
        <T v="title" accessibilityRole="header">{t("me.lines")}</T>
        {PROMPTS.map((k, i) => (
          <View key={k} style={{ gap: 2 }}>
            <T v="label" muted>{t(k)}</T>
            <TextInput value={s.prompts[i]} onChangeText={(v) => setPrompt(i, v)} multiline accessibilityLabel={t(k)} placeholder={t("me.write")} placeholderTextColor={c.body}
              style={{ color: c.ink, fontFamily: s.prompts[i] ? f.head : f.body, fontSize: s.prompts[i] ? 22 : 17, lineHeight: s.prompts[i] ? 30 : 24, paddingVertical: 6, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: c.line, minHeight: 48 }} />
          </View>
        ))}

        <Rule />
        <T v="title" accessibilityRole="header">{t("me.places")}</T>
        {s.pins.length === 0 ? <T muted>{t("me.noPlaces")}</T> : s.pins.map((k) => <T key={k} v="display" style={{ fontSize: 26, lineHeight: 30 }}>{venueName(venueByKey.get(k)!, s.lang)}</T>)}
        <LinkText label={t("me.changePlaces")} onPress={() => router.push("/places")} />

        <Rule />
        <T v="title" accessibilityRole="header">{t("me.wander")}</T>
        <HoursGrid hours={s.hours} onToggle={hour} />

        <Rule />
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <LinkText label="EN" tone={s.lang === "en" ? "ink" : "muted"} onPress={() => set({ lang: "en" })} />
          <Text style={{ color: c.line }}>·</Text>
          <LinkText label="ไทย" tone={s.lang === "th" ? "ink" : "muted"} onPress={() => set({ lang: "th" })} />
        </View>
        <T v="small" muted>{t("me.sample")}</T>
        <LinkText label={t("me.skip")} tone="muted" onPress={skipDay} />
        {confirm ? (
          <>
            <T v="small">{t("me.resetConfirm")}</T>
            <LinkText label={t("me.reset")} tone="rose" onPress={() => { reset(); setConfirm(false); router.replace("/onboarding"); }} />
            <LinkText label={t("common.cancel")} tone="muted" onPress={() => setConfirm(false)} />
          </>
        ) : <LinkText label={t("me.reset")} tone="muted" onPress={() => setConfirm(true)} />}
      </View>
    </Screen>
  );
}
