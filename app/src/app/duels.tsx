import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { areaName, kindLabel, venueByKey, venueName, type Kind } from "@/data";
import { nextPair, topPlaces } from "@/engine/logic";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, T, hap } from "@/components/ui";

/** "Where would you rather go for a first date?" Two places of the same kind; tap the one you'd choose. Your answers stay on your phone. */
export default function Duels() {
  const { s, t, duel, useTop } = useKoi();
  const c = useColors();
  const router = useRouter();
  const [tick, setTick] = useState(0);
  const pair = useMemo(() => nextPair(s), [s.duels, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const top = topPlaces(s);
  const choose = (w: string, l: string) => { hap("light"); duel(w, l); };

  const Half = ({ k, other }: { k: string; other: string }) => {
    const v = venueByKey.get(k)!;
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={t("duels.choose", { name: venueName(v, s.lang) })} onPress={() => choose(k, other)}
        style={({ pressed }) => ({ flex: 1, justifyContent: "center", paddingHorizontal: 28, gap: 6, backgroundColor: pressed ? c.leafSoft : "transparent" })}>
        <T v="display" style={{ fontSize: 34, lineHeight: 38 }}>{venueName(v, s.lang)}</T>
        <T muted>{kindLabel[v.kind as Kind]?.[s.lang]}{v.area !== "bangkok" ? ` · ${areaName(v.area, s.lang)}` : ""}</T>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingHorizontal: 24, paddingTop: 8 }}>
        <T v="title" accessibilityRole="header">{t("duels.h")}</T>
        <T v="small" muted>{t("duels.sub")}</T>
      </View>
      {pair ? (
        <View style={{ flex: 1 }}>
          <Half k={pair[0]} other={pair[1]} />
          <View accessibilityElementsHidden style={{ height: 1, backgroundColor: c.line, marginHorizontal: 24 }} />
          <Half k={pair[1]} other={pair[0]} />
        </View>
      ) : <View style={{ flex: 1, padding: 24 }}><T muted>{t("duels.empty")}</T></View>}
      <View style={{ paddingHorizontal: 24, paddingBottom: 12, flexDirection: "row", flexWrap: "wrap", columnGap: 22, alignItems: "center" }}>
        <LinkText label={t("duels.skip")} tone="muted" onPress={() => setTick((x) => x + 1)} />
        {top.length >= 3 && s.duels >= 6 && <LinkText label={t("duels.use")} tone="rose" onPress={() => { useTop(); router.back(); }} />}
        <LinkText label={t("common.done")} tone="muted" onPress={() => router.back()} />
        <T v="small" muted>{t("duels.count", { n: s.duels })}</T>
      </View>
    </SafeAreaView>
  );
}
