import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { BTYPES } from "@/btypes";
import { NONE, SCENARIOS, scoreQuiz, typeName } from "@/quiz";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { Btn, LinkText, T, hap } from "@/components/ui";

/** One scenario per screen. Tap what's most you; nothing fits? Say so. Your answers stay on your phone. */
export default function Quiz() {
  const { s, t, set } = useKoi();
  const c = useColors();
  const router = useRouter();
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const done = i >= SCENARIOS.length;
  const result = useMemo(() => (done ? scoreQuiz(picks) : null), [done, picks]);
  // The answers of each scenario are shown in a fixed shuffled order, so the same type isn't always first.
  const order = (n: number) => [0, 1, 2, 3].map((k) => (k * 3 + n) % 4).filter((v, idx, a) => a.indexOf(v) === idx);
  const choose = (idx: number) => { hap("light"); setPicks((p) => [...p, idx]); setI((x) => x + 1); };

  if (done && result) {
    const bt = BTYPES[result.top];
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, padding: 28, gap: 12 }}>
        <T v="small" muted>{t("quiz.how")}</T>
        <T v="display" style={{ fontSize: 46, lineHeight: 48 }} accessibilityRole="header">{s.lang === "th" ? bt.nameTh : bt.nameEn}</T>
        <T v="title" style={{ fontSize: 22 }}>{s.lang === "th" ? bt.tagTh : bt.tagEn}</T>
        <T muted>{t("quiz.start")}</T>
        {result.rough && <T v="small" muted>{t("quiz.rough")}</T>}
        {result.range.length > 1 && <T v="small" muted>{t("quiz.close")} {result.range.slice(1).map((r) => typeName(r, s.lang)).join(", ")}</T>}
        <View style={{ flex: 1 }} />
        <Btn variant="ink" label={t("quiz.save")} onPress={() => { set({ btCode: result.top }); router.back(); }} />
        <LinkText label={t("quiz.retake")} tone="muted" onPress={() => { setI(0); setPicks([]); }} />
      </SafeAreaView>
    );
  }
  const q = SCENARIOS[i];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, padding: 24, gap: 14 }}>
      <View style={{ flexDirection: "row", gap: 4 }} accessibilityLabel={`${i + 1} / ${SCENARIOS.length}`}>
        {SCENARIOS.map((_, n) => <View key={n} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: n <= i ? c.leaf : c.line }} />)}
      </View>
      <T v="small" muted>{t("quiz.tap")}</T>
      <T v="display" style={{ fontSize: 34, lineHeight: 37 }} accessibilityRole="header">{s.lang === "th" ? q.prompt.th : q.prompt.en}</T>
      <View style={{ gap: 4 }}>
        {order(i).map((idx) => (
          <Pressable key={idx} accessibilityRole="button" onPress={() => choose(idx)} style={({ pressed }) => ({ minHeight: 64, justifyContent: "center", paddingHorizontal: 18, borderRadius: 22, backgroundColor: pressed ? c.leafSoft : c.bg2 })}>
            <T>{s.lang === "th" ? q.answers[idx].text.th : q.answers[idx].text.en}</T>
          </Pressable>
        ))}
      </View>
      <LinkText label={t("quiz.none")} tone="muted" onPress={() => choose(NONE)} />
      <View style={{ flex: 1 }} />
      <LinkText label={t("common.cancel")} tone="muted" onPress={() => router.back()} />
    </SafeAreaView>
  );
}
