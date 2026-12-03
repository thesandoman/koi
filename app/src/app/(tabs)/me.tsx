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
import { BTYPES } from "@/btypes";
import { lText, QUESTIONS, QUESTION_IDS } from "@/profiles";
import { LEAVE_REASONS } from "@/ideas";
import { ProfileCard, type ProfileData } from "@/components/ProfileCard";
import { bankById } from "@/bank";
import type { Answered } from "@/profiles";
import { Ripple } from "@/components/Ripple";

const AXES: { en: [string, string]; th: [string, string]; l: [string, string] }[] = [
  { en: ["Buzz", "Chill"], th: ["คึกคัก", "ชิล"], l: ["B", "C"] },
  { en: ["Discover", "Familiar"], th: ["ลองของใหม่", "ร้านประจำ"], l: ["D", "F"] },
  { en: ["Move", "Savour"], th: ["ขยับตัว", "ละเมียด"], l: ["M", "S"] },
  { en: ["New scene", "Heritage"], th: ["ซีนใหม่", "เมืองเก่า"], l: ["N", "H"] },
];

/** Your story, not your stats: a name, a koi you can colour, three lines in your own words, the places you'd take someone, and when you wander. */
export default function Me() {
  const { s, t, set, hour, dating, pause, skipDay, reset } = useKoi();
  const c = useColors();
  const router = useRouter();
  const f = fonts[s.lang];
  const [confirm, setConfirm] = useState(false);
  const [pondW, setPondW] = useState(300);
  const [offAsk, setOffAsk] = useState(false);
  const [preview, setPreview] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [why, setWhy] = useState("");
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
        <View onLayout={(e) => setPondW(e.nativeEvent.layout.width)} style={{ marginTop: 28, alignItems: "flex-start" }}>
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: !s.paused }} accessibilityLabel={!s.paused ? t("me.swimming") : t("me.resting")} accessibilityHint={t("me.koiHint")} onPress={() => { pause(!s.paused); hap("light"); }}>
            <KoiFish tone={s.koiTone} awake={!s.paused} range={pondW} />
          </Pressable>
          <T style={{ marginTop: 4 }}>{!s.paused ? t("me.swimming") : t("me.resting")}</T>
          {s.paused && <T v="small" muted>{t("me.restNote")}</T>}
          <View style={{ flexDirection: "row", columnGap: 22 }}>
            <LinkText label={!s.paused ? t("me.letRest") : t("me.wake")} tone="muted" onPress={() => pause(!s.paused)} />
            <LinkText label={t("me.colour")} tone="muted" onPress={() => set({ koiTone: (s.koiTone + 1) % 4 })} />
          </View>
        </View>
      </Pressable>

      <View style={{ paddingHorizontal: 28, gap: 22, paddingBottom: 20 }}>
        <LinkText label={preview ? t("me.previewHide") : t("me.preview")} tone="rose" onPress={() => setPreview((x) => !x)} />
        {preview && (
          <View style={{ marginHorizontal: -28 }}>
            <ProfileCard width={pondW + 56} p={{
              id: "me", name: s.name || t("me.noName"), age: s.birthYear ? new Date().getUTCFullYear() - s.birthYear : undefined, area: s.area, typeCode: s.showType && s.btCode ? s.btCode : undefined, facts: [], interests: [],
              deck: s.prompts.map((txt, i) => ({ p: bankById.get(s.qs[i])!, text: { en: txt, th: txt } })).filter((a) => a.p && (a as { text: { en: string } }).text.en) as Answered[],
            } as ProfileData} />
          </View>
        )}
        <T v="title" accessibilityRole="header">{t("me.lines")}</T>
        {[0, 1, 2].map((i) => {
          const q = s.qs[i];
          return (
            <View key={i} style={{ gap: 2 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <T v="label" muted>{lText(QUESTIONS[q], s.lang)}</T>
                <LinkText label={t("me.another")} tone="muted" onPress={() => { const taken = s.qs; const next = QUESTION_IDS.find((x) => !taken.includes(x) && QUESTION_IDS.indexOf(x) > QUESTION_IDS.indexOf(q)) ?? QUESTION_IDS.find((x) => !taken.includes(x)) ?? q; const qs = [...s.qs] as [string, string, string]; qs[i] = next; set({ qs }); }} />
              </View>
              <TextInput value={s.prompts[i]} onChangeText={(v) => setPrompt(i, v)} multiline accessibilityLabel={lText(QUESTIONS[q], s.lang)} placeholder={t("me.write")} placeholderTextColor={c.body}
                style={{ color: c.ink, fontFamily: s.prompts[i] ? f.head : f.body, fontSize: s.prompts[i] ? 22 : 17, lineHeight: s.prompts[i] ? 30 : 24, paddingVertical: 6, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: c.line, minHeight: 48 }} />
            </View>
          );
        })}

        <Rule />
        <T v="title" accessibilityRole="header">{t("me.type")}</T>
        <T v="small" muted>{t("quiz.sub")}</T>
        <LinkText label={s.btCode ? t("quiz.retake") : t("quiz.take")} tone="rose" onPress={() => router.push("/quiz" as never)} />
        {BTYPES[s.btCode] && (
          <View style={{ gap: 2 }}>
            <T v="display" style={{ fontSize: 30, lineHeight: 34 }}>{s.lang === "th" ? BTYPES[s.btCode].nameTh : BTYPES[s.btCode].nameEn}</T>
            <T muted>{s.lang === "th" ? BTYPES[s.btCode].tagTh : BTYPES[s.btCode].tagEn}</T>
            <Pressable accessibilityRole="switch" accessibilityState={{ checked: s.showType }} onPress={() => set({ showType: !s.showType })} style={{ minHeight: 48, justifyContent: "center" }}>
              <T style={{ color: s.showType ? c.leaf : c.body, textDecorationLine: "underline" }}>{s.showType ? t("me.typeShown") : t("me.typeHidden")}</T>
            </Pressable>
          </View>
        )}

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
        <Rule />
        <T v="title">{t("priv.h")}</T>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: s.showToMatches }} onPress={() => { hap("light"); set({ showToMatches: !s.showToMatches }); }} style={{ minHeight: 56, justifyContent: "center", gap: 2 }}>
          <T style={{ color: s.showToMatches ? c.leaf : c.ink, textDecorationLine: "underline" }}>{s.showToMatches ? t("priv.matchesOn") : t("priv.matchesOff")}</T>
          <T v="small" muted>{t("priv.matchesNote")}</T>
        </Pressable>
        <LinkText label={t("priv.export")} tone="muted" onPress={() => {
          const data = JSON.stringify({ profile: { name: s.name, area: s.area, birthYear: s.birthYear, gender: s.gender, openTo: s.openTo, prompts: s.prompts, bangkokType: s.btCode || null, goal: s.goal, kids: s.kids, pace: s.pace }, pins: s.pins, hours: s.hours, places: s.places, been: s.been, plans: s.pinkies.map((p) => ({ id: p.id, venue: p.venueKey, startsAt: p.startsAt, messages: p.messages.length })), reports: s.reports }, null, 2);
          if (typeof document !== "undefined") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = "koi-my-data.json"; a.click(); }
        }} />
        {!offAsk ? <LinkText label={t("priv.off")} tone="muted" onPress={() => setOffAsk(true)} /> : (
          <View style={{ gap: 2 }}>
            <T>{t("priv.offBody")}</T>
            <LinkText label={t("priv.offGo")} tone="rose" onPress={() => { dating(false); setOffAsk(false); }} />
            <LinkText label={t("common.cancel")} tone="muted" onPress={() => setOffAsk(false)} />
          </View>
        )}
        {!s.datingOn && <LinkText label={t("priv.on")} onPress={() => dating(true)} />}
        {!leaving ? <LinkText label={t("leave.h")} tone="muted" onPress={() => setLeaving(true)} /> : (
          <View style={{ gap: 2 }}>
            <T v="title">{t("leave.h")}</T>
            <T v="small" muted>{t("leave.why")}</T>
            {LEAVE_REASONS.map((r) => <Pressable key={r.k} accessibilityRole="button" accessibilityState={{ selected: why === r.k }} onPress={() => setWhy(r.k)} style={{ minHeight: 44, justifyContent: "center" }}><T style={{ color: why === r.k ? c.leaf : c.body, textDecorationLine: why === r.k ? "underline" : "none" }}>{lText(r, s.lang)}</T></Pressable>)}
            <LinkText label={why ? t("leave.go") : t("leave.skip")} tone="rose" onPress={() => { reset(); router.replace("/onboarding"); }} />
            <LinkText label={t("common.cancel")} tone="muted" onPress={() => { setLeaving(false); setWhy(""); }} />
          </View>
        )}
      </View>
    </Screen>
  );
}
