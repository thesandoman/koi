import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { personName, type SamplePerson } from "@/data";
import { pinkyFor, rowFor, visibleIntros } from "@/engine/logic";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, T, hap, useReducedMotion } from "@/components/ui";
import { HoldPinky } from "@/components/HoldPinky";
import { ProfileCard, type ProfileData } from "@/components/ProfileCard";
import { dayIndex, deckFor, facetsOf, lText, planLabel, rhythmLabel, sectionsFor } from "@/profiles";

/** One person is one whole screen. Their profile scrolls; the hook sits at the bottom where your thumb is. */
function Person({ p, active, h, w }: { p: SamplePerson; active: boolean; h: number; w: number }) {
  const { s, t, hook, stepBack, now } = useKoi();
  const c = useColors();
  const router = useRouter();
  const row = rowFor(s, p.id);
  const name = personName(p, s.lang);
  const pk = pinkyFor(s, p.id);
  const fx = facetsOf(p);
  const data: ProfileData = {
    id: p.id, name, age: p.age, area: p.area, typeCode: fx.type,
    facts: [rhythmLabel(fx, s.lang), planLabel(fx, s.lang), ...fx.facts.map((x) => lText(x, s.lang))],
    interests: p.interests, deck: deckFor(p, dayIndex(now())), sections: sectionsFor(p, s.lang),
  };
  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 150 }} scrollEnabled={active}>
        <ProfileCard p={data} width={w} />
      </ScrollView>
      <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 28, paddingTop: 10, paddingBottom: 6, alignItems: "center", backgroundColor: c.bg }}>
        {active && row === "none" && (
          <>
            <View style={{ transform: [{ scale: 0.68 }], marginVertical: -42 }}><HoldPinky name={name} label={t("intros.hook")} hint={t("hold.hook")} done={t("hold.hooked")} onComplete={() => hook(p.id)} /></View>
            <T v="label" muted style={{ textAlign: "center" }}>{t("intros.private")}</T>
          </>
        )}
        {row === "mine" && (
          <View style={{ gap: 2, alignSelf: "stretch" }}>
            <T v="title">{t("intros.out")}</T>
            <T muted>{t("intros.outBody")}</T>
            <LinkText label={t("intros.step")} onPress={() => stepBack(p.id)} tone="muted" />
          </View>
        )}
        {row === "mutual" && pk && (
          <View style={{ backgroundColor: c.rose, borderRadius: 28, padding: 22, gap: 4, alignSelf: "stretch" }}>
            <T v="title" style={{ color: c.onRose }}>{t("intros.mutual", { name })}</T>
            <LinkText label={t("intros.openPlan")} tone="ink" onPress={() => router.push({ pathname: "/plan/[id]", params: { id: pk.id } })} />
          </View>
        )}
      </View>
    </View>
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
            {people.map((p, n) => <View key={p.id} style={{ width: w, height: h }}><Person p={p} active={n === idx} h={h} w={w} /></View>)}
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
