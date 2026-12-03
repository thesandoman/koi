import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { areaName, personName, type SamplePerson } from "@/data";
import { pinkyFor, rowFor, visibleIntros } from "@/engine/logic";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, T, hap, useReducedMotion } from "@/components/ui";
import { HoldPinky } from "@/components/HoldPinky";
import { LilyPad } from "@/components/LilyPad";
import { Pond } from "@/components/Pond";
import { BTYPES } from "@/btypes";
import { dayIndex, deckFor, facetsOf, lText, planLabel, rhythmLabel, sectionsFor } from "@/profiles";
import { PromptView } from "@/components/PromptViews";
import { Ripple } from "@/components/Ripple";

/** One person is one whole screen of pond. Touch the water, read their line a word at a time, drift to the next. */
function Person({ p, active, h }: { p: SamplePerson; active: boolean; h: number }) {
  const { s, t, hook, stepBack, now } = useKoi();
  const c = useColors();
  const router = useRouter();
  const reduce = useReducedMotion();
  const row = rowFor(s, p.id);
  const name = personName(p, s.lang);
  const pk = pinkyFor(s, p.id);
  const fx = facetsOf(p);
  const bt = BTYPES[fx.type];
  const [tagOpen, setTagOpen] = useState(false);
  const [more, setMore] = useState(false);
  const deck = deckFor(p, dayIndex(now()));
  const [shown, setShown] = useState(0);
  const words = ["x"];
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const ripple = (x: number, y: number) => { const id = Date.now() + Math.random(); hap("light"); setRipples((r) => [...r, { id, x, y }]); setTimeout(() => setRipples((r) => r.filter((q) => q.id !== id)), 2000); };
  const reveal = () => { hap("light"); setShown(1); };
  const done = shown >= 1;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ minHeight: h, paddingHorizontal: 28, paddingTop: 20, paddingBottom: 56, gap: 16 }} scrollEnabled={active}>
      <Pond seed={p.id} h={h * 0.7} />
      <Pressable accessible={false} onPress={(e) => ripple(e.nativeEvent.locationX, e.nativeEvent.locationY)} style={{ gap: 4 }}>
        <T v="small" muted>{areaName(p.area, s.lang)}</T>
        <T v="display" style={{ fontSize: 60, lineHeight: 62 }} accessibilityRole="header">{name}, {p.age}</T>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${bt.nameEn}`} accessibilityState={{ expanded: tagOpen }} onPress={() => { hap("light"); setTagOpen((x) => !x); }} style={{ alignSelf: "flex-start", minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 999, backgroundColor: c.card, borderWidth: 1, borderColor: c.line }}>
        <T v="small"><T v="label" style={{ color: c.leaf }}>{fx.type}</T>  {s.lang === "th" ? bt.nameTh : bt.nameEn}</T>
      </Pressable>
      {tagOpen && <T muted>{s.lang === "th" ? bt.tagTh : bt.tagEn}  {t("intros.typeNote")}</T>}
      {ripples.map((r) => <Ripple key={r.id} x={r.x} y={r.y} color={c.leaf} size={260} />)}

      {!done && !reduce ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t("intros.read", { name })} onPress={reveal} style={{ minHeight: 56, justifyContent: "center", marginTop: 8 }}>
          <T v="title" style={{ fontSize: 26, color: c.leaf, textDecorationLine: "underline" }}>{t("intros.read", { name })}</T>
        </Pressable>
      ) : (
        <View style={{ gap: 20, marginTop: 8 }}>{deck.map((a) => <PromptView key={a.p.id} a={a} />)}</View>
      )}

      <T muted style={{ lineHeight: 26 }}>{[rhythmLabel(fx, s.lang), planLabel(fx, s.lang), ...fx.facts.map((x) => lText(x, s.lang))].join("  ·  ")}</T>
      <LinkText label={more ? t("intros.less") : t("intros.more", { name })} tone="muted" onPress={() => setMore((x) => !x)} />
      {more && sectionsFor(p, s.lang).map((sec) => (
        <View key={sec.title.en} style={{ gap: 2 }}>
          <T v="label" muted>{lText(sec.title, s.lang)}</T>
          {sec.rows.map((r) => <T key={r.k}><T muted>{r.k}  </T>{r.v}</T>)}
        </View>
      ))}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
        {p.interests.map((x, i) => <LilyPad key={x} label={x} delay={i * 700} onPress={(px, py) => ripple(px - 28, py - 160)} />)}
      </View>

      <View style={{ flex: 1 }} />
      {active && row === "none" && (
        <View style={{ alignItems: "center", gap: 6 }}>
          <HoldPinky name={name} label={t("intros.hook")} hint={t("hold.hook")} done={t("hold.hooked")} onComplete={() => hook(p.id)} />
          <T v="small" muted style={{ textAlign: "center" }}>{t("intros.private")}</T>
        </View>
      )}
      {row === "mine" && (
        <View style={{ gap: 2 }}>
          <T v="title">{t("intros.out")}</T>
          <T muted>{t("intros.outBody")}</T>
          <LinkText label={t("intros.step")} onPress={() => stepBack(p.id)} tone="muted" />
        </View>
      )}
      {row === "mutual" && pk && (
        <View style={{ backgroundColor: c.rose, borderRadius: 28, padding: 22, gap: 4 }}>
          <T v="title" style={{ color: c.onRose }}>{t("intros.mutual", { name })}</T>
          <LinkText label={t("intros.openPlan")} tone="ink" onPress={() => router.push({ pathname: "/plan/[id]", params: { id: pk.id } })} />
        </View>
      )}
    </ScrollView>
  );
}

export default function Intros() {
  const { s, t, now } = useKoi();
  const c = useColors();
  const people = visibleIntros(s, now());
  const [w, setW] = useState(360), [h, setH] = useState(600), [i, setI] = useState(0);
  const pager = useRef<any>(null);
  const go = (n: number) => { setI(n); pager.current?.scrollTo({ x: n * w, animated: true }); };
  const idx = Math.min(i, Math.max(0, people.length - 1));

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingHorizontal: 28, paddingTop: 12 }}>
        <T v="small" muted>{!s.datingOn ? t("intros.off") : s.paused ? t("intros.paused") : people.length ? t("intros.counter", { n: idx + 1, total: people.length }) : t("intros.empty")}</T>
        <T v="label" muted>{t("intros.sample")}</T>
      </View>
      <View style={{ flex: 1 }} onLayout={(e) => { setW(e.nativeEvent.layout.width); setH(e.nativeEvent.layout.height); }}>
        {s.datingOn && !s.paused && people.length > 0 && (
          <ScrollView ref={pager} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / w))} scrollEventThrottle={32}>
            {people.map((p, n) => <View key={p.id} style={{ width: w, height: h }}><Person p={p} active={n === idx} h={h} /></View>)}
          </ScrollView>
        )}
      </View>
      {s.datingOn && !s.paused && people.length > 1 && (
        <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", paddingBottom: 6 }}>
          {people.map((p, n) => (
            <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={personName(p, s.lang)} accessibilityState={{ selected: n === idx }} onPress={() => go(n)} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
              <View style={{ width: n === idx ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: n === idx ? c.leaf : c.line }} />
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}
