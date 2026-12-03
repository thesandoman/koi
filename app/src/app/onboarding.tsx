import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { AREAS, areaName, type Gender } from "@/data";
import { assertAdult } from "@/rules/koi-rules";
import { fonts, radius, useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { Btn, Chip, LinkText, Private, Screen, T, hap } from "@/components/ui";
import { Welcome } from "@/components/Welcome";
import { Pond } from "@/components/Pond";
import { MapCanvas } from "@/components/MapCanvas";
import { HoursGrid } from "@/components/HoursGrid";

const GENDERS: Gender[] = ["woman", "man", "non_binary"];

export default function Onboarding() {
  const { s, t, set, pin, hour, now } = useKoi();
  const router = useRouter();
  const c = useColors();
  const [step, setStep] = useState(0);
  const [openRow, setOpenRow] = useState(0);
  const [sub, setSub] = useState(0);
  const [birth, setBirth] = useState(s.birthYear ? String(s.birthYear) : "");
  const [err, setErr] = useState("");

  const input = { borderWidth: 1, borderColor: c.line, backgroundColor: c.card, color: c.ink, borderRadius: radius.sm, minHeight: 48, paddingHorizontal: 14, fontSize: 16, fontFamily: fonts[s.lang].body } as const;
  const lang = (
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Chip label="EN" on={s.lang === "en"} onPress={() => set({ lang: "en" })} />
      <Chip label="ไทย" on={s.lang === "th"} onPress={() => set({ lang: "th" })} />
    </View>
  );
  const toggleOpen = (g: Gender | "everyone") => {
    if (g === "everyone") return set({ openTo: "everyone" });
    const cur = s.openTo === "everyone" ? [] : s.openTo;
    const nx = cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g];
    set({ openTo: nx.length ? nx : "everyone" });
  };

  const profileNext = () => {
    const y = Number(birth);
    if (!s.name.trim() || !s.gender) return setErr(t("ob.name"));
    if (!Number.isInteger(y) || y < 1930 || y > new Date(now()).getUTCFullYear()) return setErr(t("ob.birth"));
    if (!assertAdult(y, new Date(now()))) return setErr(t("ob.adult"));
    setErr(""); set({ birthYear: y }); setStep(3);
  };
  const finish = () => { set({ onboarded: true }); router.replace("/intros"); };

  if (step === 0) return <Welcome onStart={() => setStep(1)} />;
  if (step === 1) {
    const rows = [["ob.c1h", "ob.c1b"], ["ob.c2h", "ob.c2b"], ["ob.c3h", "ob.c3b"]] as const;
    return (
      <Screen>
        <T v="display" style={{ fontSize: 40, lineHeight: 42 }} accessibilityRole="header">{t("ob.consent.h")}</T>
        <T muted>{t("ob.consent.tap")}</T>
        {rows.map(([h, b], n) => (
          <Pressable key={h} accessibilityRole="button" accessibilityState={{ expanded: openRow === n }} onPress={() => { hap("light"); setOpenRow(openRow === n ? -1 : n); }} style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line, minHeight: 56, justifyContent: "center" }}>
            <T v="title" style={{ color: openRow === n ? c.leaf : c.ink }}>{t(h)}</T>
            {openRow === n && <T muted style={{ marginTop: 6 }}>{t(b)}</T>}
          </Pressable>
        ))}
        <View style={{ height: 8 }} />
        <Btn variant="ink" label={t("ob.consent.agree")} onPress={() => { set({ consent: true }); setStep(2); }} />
        <LinkText label={t("common.back")} tone="muted" onPress={() => setStep(0)} />
      </Screen>
    );
  }
  if (step === 2) {
    const total = 8;
    const next = () => {
      const y = Number(birth);
      if (sub === 0 && !s.name.trim()) return setErr(t("ob.name"));
      if (sub === 2) {
        if (!Number.isInteger(y) || y < 1930 || y > new Date(now()).getUTCFullYear()) return setErr(t("ob.birth"));
        if (!assertAdult(y, new Date(now()))) return setErr(t("ob.adult"));
        set({ birthYear: y });
      }
      if (sub === 3 && !s.gender) return setErr(t("ob.gender"));
      setErr("");
      if (sub < total - 1) return setSub(sub + 1);
      profileNext();
    };
    const q = [t("ob.q.name"), t("ob.q.area"), t("ob.q.birth"), t("ob.q.gender"), t("ob.q.open"), t("ob.q.goal"), t("ob.q.kids"), t("ob.q.pace")][sub];
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <Pond seed={`ask${sub}`} h={380} />
        <Screen>
          <View style={{ flexDirection: "row", gap: 6, marginTop: 4 }} accessibilityLabel={`${sub + 1} / ${total}`}>
            {Array.from({ length: total }).map((_, n) => <View key={n} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: n <= sub ? c.leaf : c.line }} />)}
          </View>
          <View style={{ height: 36 }} />
          <T v="display" style={{ fontSize: 44, lineHeight: 46 }} accessibilityRole="header">{q}</T>
          <View style={{ height: 8 }} />
          {sub === 0 && <TextInput autoFocus value={s.name} onChangeText={(v) => set({ name: v })} style={{ ...input, fontSize: 24, minHeight: 60 }} maxLength={30} accessibilityLabel={t("ob.name")} placeholderTextColor={c.body} onSubmitEditing={next} />}
          {sub === 1 && (<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{AREAS.map((a) => <Chip key={a.id} label={areaName(a.id, s.lang)} on={s.area === a.id} onPress={() => set({ area: a.id })} />)}</View>)}
          {sub === 2 && (<><TextInput autoFocus value={birth} onChangeText={setBirth} keyboardType="number-pad" maxLength={4} style={{ ...input, fontSize: 24, minHeight: 60 }} accessibilityLabel={t("ob.birth")} placeholder="1996" placeholderTextColor={c.body} onSubmitEditing={next} /><T v="small" muted>{t("ob.adult")}</T></>)}
          {sub === 3 && (<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{GENDERS.map((g) => <Chip key={g} label={t(`gender.${g}`)} on={s.gender === g} onPress={() => set({ gender: g })} />)}</View>)}
          {sub === 4 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              <Chip label={t("open.everyone")} on={s.openTo === "everyone"} onPress={() => toggleOpen("everyone")} />
              {GENDERS.map((g) => <Chip key={g} label={t(`open.${g}`)} on={s.openTo !== "everyone" && s.openTo.includes(g)} onPress={() => toggleOpen(g)} />)}
            </View>
          )}
          {sub === 5 && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{["long_term", "marriage", "see", "companion"].map((k) => <Chip key={k} label={t(`goal.${k}`)} on={s.goal === k} onPress={() => set({ goal: k })} />)}</View>}
          {sub === 6 && (<><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{(["want", "have_more", "have_done", "no", "open"] as const).map((k) => <Chip key={k} label={t(`kids.${k}`)} on={s.kids === k} onPress={() => set({ kids: k })} />)}</View><T v="small" muted>{t("kids.note")}</T></>)}
          {sub === 7 && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{["group_first", "steady", "soon"].map((k) => <Chip key={k} label={t(`pace.${k}`)} on={s.pace === k} onPress={() => set({ pace: k })} />)}</View>}
          {err ? <T v="small" style={{ color: c.rose }} accessibilityRole="text">{err}</T> : null}
          <View style={{ height: 8 }} />
          <Btn variant="ink" label={t("common.next")} onPress={next} />
          <LinkText label={t("common.back")} tone="muted" onPress={() => (sub === 0 ? setStep(1) : setSub(sub - 1))} />
        </Screen>
      </View>
    );
  }
  if (step === 3) {
    return (
      <Screen>
        <T v="display" style={{ fontSize: 40, lineHeight: 42 }} accessibilityRole="header">{t("ob.pins.h")}</T>
        <T muted>{t("ob.pins.p")}</T>
        <MapCanvas pins={s.pins} onToggle={pin} />
        <T v="small" muted>{s.pins.length < 3 ? t("map.min") : t("map.count", { n: s.pins.length })}</T>
        <LinkText label={t("places.duels")} tone="rose" onPress={() => router.push("/duels")} />
        <Btn variant="ink" label={t("common.next")} disabled={s.pins.length < 3} onPress={() => setStep(4)} />
      </Screen>
    );
  }
  return (
    <Screen>
      <T v="display" style={{ fontSize: 40, lineHeight: 42 }} accessibilityRole="header">{t("ob.hours.h")}</T>
      <T muted>{t("ob.hours.p")}</T>
      <HoursGrid hours={s.hours} onToggle={hour} />
      <Btn variant="primary" label={t("ob.finish")} onPress={finish} />
    </Screen>
  );
}
