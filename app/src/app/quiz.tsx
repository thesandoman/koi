import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { BTYPES } from "@/btypes";
import { NONE, SCENARIOS, attempt, scoreQuiz, typeName } from "@/quiz";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { Btn, LinkText, T, hap } from "@/components/ui";
import { SceneArt } from "@/components/SceneArt";
import { KoiFish } from "@/components/KoiFish";

const LETTER = { B: ["Buzz", "คึกคัก"], C: ["Chill", "ชิล"], D: ["Discover", "ลองของใหม่"], F: ["Familiar", "ร้านประจำ"], M: ["Move", "ขยับตัว"], S: ["Savour", "ละเมียด"], N: ["New scene", "ซีนใหม่"], H: ["Heritage", "เมืองเก่า"] } as Record<string, [string, string]>;

/** One painted moment per screen, in a different order every attempt. Tap what's most you; nothing fits? Say so. Answers stay on your phone. */
export default function Quiz() {
  const { s, t, set } = useKoi();
  const c = useColors();
  const router = useRouter();
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const run = useMemo(() => attempt(s.quizTakes), [s.quizTakes]);
  const done = i >= SCENARIOS.length;
  const result = useMemo(() => (done ? scoreQuiz(picks, run.order) : null), [done, picks, run]);
  const choose = (idx: number) => { hap("light"); setPicks((p) => [...p, idx]); setI((x) => x + 1); };

  if (done && result) {
    const bt = BTYPES[result.top];
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, padding: 28, gap: 12 }}>
        <T v="small" muted>{t("quiz.how")}</T>
        <KoiFish tone={result.top[0] === "B" ? 0 : 1} awake size={120} range={300} />
        <T v="display" style={{ fontSize: 46, lineHeight: 48 }} accessibilityRole="header">{s.lang === "th" ? bt.nameTh : bt.nameEn}</T>
        <T v="title" style={{ fontSize: 22 }}>{s.lang === "th" ? bt.tagTh : bt.tagEn}</T>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
          {result.top.split("").map((ch, n) => (
            <View key={n} style={{ flex: 1, borderRadius: 20, paddingVertical: 12, alignItems: "center", backgroundColor: n % 2 ? c.leafSoft : c.bg2 }}>
              <T v="display" style={{ fontSize: 30, lineHeight: 32, color: n % 2 ? c.leaf : c.rose }}>{ch}</T>
              <T v="label" muted>{LETTER[ch]?.[s.lang === "th" ? 1 : 0]}</T>
            </View>
          ))}
        </View>
        <T muted>{t("quiz.start")}</T>
        {result.rough && <T v="small" muted>{t("quiz.rough")}</T>}
        {result.range.length > 1 && <T v="small" muted>{t("quiz.close")} {result.range.slice(1).map((r) => typeName(r, s.lang)).join(", ")}</T>}
        <View style={{ flex: 1 }} />
        <Btn variant="ink" label={t("quiz.save")} onPress={() => { set({ btCode: result.top, quizTakes: s.quizTakes + 1 }); router.back(); }} />
        <LinkText label={t("quiz.retake")} tone="muted" onPress={() => { set({ quizTakes: s.quizTakes + 1 }); setI(0); setPicks([]); }} />
      </SafeAreaView>
    );
  }
  const si = run.order[i];
  const q = SCENARIOS[si];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingHorizontal: 24, paddingTop: 8, gap: 12 }}>
        <View style={{ flexDirection: "row", gap: 4 }} accessibilityLabel={`${i + 1} / ${SCENARIOS.length}`}>
          {SCENARIOS.map((_, n) => <View key={n} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: n <= i ? c.leaf : c.line }} />)}
        </View>
      </View>
      <View style={{ marginTop: 12, borderRadius: 28, overflow: "hidden", marginHorizontal: 16 }}><SceneArt id={q.id} height={150} /></View>
      <View style={{ padding: 24, gap: 12, flex: 1 }}>
        <T v="display" style={{ fontSize: 30, lineHeight: 33 }} accessibilityRole="header">{s.lang === "th" ? q.prompt.th : q.prompt.en}</T>
        <T v="small" muted>{t("quiz.tap")}</T>
        <View style={{ gap: 6 }}>
          {run.answers[si].map((idx) => (
            <Pressable key={idx} accessibilityRole="button" onPress={() => choose(idx)} style={({ pressed }) => ({ minHeight: 60, justifyContent: "center", paddingHorizontal: 18, borderRadius: 22, backgroundColor: pressed ? c.leafSoft : c.bg2 })}>
              <T>{s.lang === "th" ? q.answers[idx].text.th : q.answers[idx].text.en}</T>
            </Pressable>
          ))}
        </View>
        <LinkText label={t("quiz.none")} tone="muted" onPress={() => choose(NONE)} />
        <View style={{ flex: 1 }} />
        <LinkText label={t("common.cancel")} tone="muted" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
