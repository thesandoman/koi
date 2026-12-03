import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { BTYPES } from "@/btypes";
import { QUIZ } from "@/quizdata";
import { NONE, STORIES, attempt, followUpsOf, pickFollowUps, questionsOf, scoreQuiz, typeName, type Asked, type Story } from "@/quiz";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { Btn, Chip, LinkText, T, hap } from "@/components/ui";
import { SceneArt } from "@/components/SceneArt";
import { KoiFish } from "@/components/KoiFish";

const LETTER = { B: ["Buzz", "คึกคัก"], C: ["Chill", "ชิล"], D: ["Discover", "ลองของใหม่"], F: ["Familiar", "ร้านประจำ"], M: ["Move", "ขยับตัว"], S: ["Savour", "ละเมียด"], N: ["New scene", "ซีนใหม่"], H: ["Heritage", "เมืองเก่า"] } as Record<string, [string, string]>;
const ART = ["sunday", "old", "festival", "visit", "rain", "newhood", "date", "evening", "colleague", "weekend"];
const STYLE_IDS = ["ds-place-saturday", "ds-pace-chat", "ds-ease-safe", "ds-ask-best"];

/** One painted moment per screen, in a different order every attempt. Tap what's most you; nothing fits? Say so. Answers stay on your phone. */
export default function Quiz() {
  const { s, t, set } = useKoi();
  const c = useColors();
  const router = useRouter();
  const [story, setStory] = useState<Story>(s.story);
  const [phase, setPhase] = useState<"intro" | "q" | "fu" | "style" | "done">("intro");
  const [i, setI] = useState(0);
  const [asked, setAsked] = useState<Asked[]>([]);
  const [fu, setFu] = useState<number[]>([]);
  const [style, setStyle] = useState<Record<string, string>>({});
  const qs = questionsOf(story);
  const run = useMemo(() => attempt(s.quizTakes, story), [s.quizTakes, story]);
  const result = useMemo(() => (phase === "done" ? scoreQuiz(asked) : null), [phase, asked]);
  const styleQs = QUIZ.style.filter((q) => STYLE_IDS.includes(q.id));
  const lang = s.lang === "th" ? "th" : "en";

  const answer = (types: string[], pick: number) => {
    hap("light");
    const next = [...asked, { types, pick }];
    setAsked(next);
    if (phase === "q") {
      if (i + 1 < qs.length) return setI(i + 1);
      const f = pickFollowUps(story, scoreQuiz(next));
      if (f.length) { setFu(f); setI(0); return setPhase("fu"); }
      return afterTypes();
    }
    if (i + 1 < fu.length) return setI(i + 1);
    afterTypes();
  };
  const afterTypes = () => { setI(0); setPhase(s.datingOn ? "style" : "done"); };
  const chooseStyle = (qid: string, value: string) => { hap("light"); setStyle((x) => ({ ...x, [qid]: value })); if (i + 1 < styleQs.length) setI(i + 1); else setPhase("done"); };
  const retake = () => { set({ quizTakes: s.quizTakes + 1 }); setAsked([]); setI(0); setFu([]); setStyle({}); setPhase("intro"); };

  if (phase === "intro") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, padding: 28, gap: 14 }}>
        <KoiFish tone={0} awake size={120} range={300} />
        <T v="display" style={{ fontSize: 40, lineHeight: 42 }} accessibilityRole="header">{t("quiz.q")}</T>
        <T muted>{t("quiz.intro", { n: qs.length })}</T>
        <T v="label" muted>{t("quiz.story")}</T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{STORIES.map((k) => <Chip key={k} label={t(`story.${k}`)} on={story === k} onPress={() => setStory(k)} />)}</View>
        <View style={{ flex: 1 }} />
        <Btn variant="primary" label={t("quiz.start.btn")} onPress={() => { set({ story }); setPhase("q"); }} />
        <LinkText label={t("common.cancel")} tone="muted" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  if (phase === "done" && result) {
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
        <Btn variant="ink" label={t("quiz.save")} onPress={() => { set({ btCode: result.top, story, dateStyle: { ...s.dateStyle, ...style }, quizTakes: s.quizTakes + 1 }); router.back(); }} />
        <LinkText label={t("quiz.retake")} tone="muted" onPress={retake} />
      </SafeAreaView>
    );
  }

  const total = qs.length + fu.length + (s.datingOn ? styleQs.length : 0);
  const step = phase === "q" ? i : phase === "fu" ? qs.length + i : qs.length + fu.length + i;
  const bar = (
    <View style={{ flexDirection: "row", gap: 3, paddingHorizontal: 24, paddingTop: 8 }} accessibilityLabel={`${step + 1} / ${total}`}>
      {Array.from({ length: total }).map((_, n) => <View key={n} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: n <= step ? c.leaf : c.line }} />)}
    </View>
  );

  if (phase === "style") {
    const q = styleQs[i];
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        {bar}
        <View style={{ padding: 24, gap: 12, flex: 1 }}>
          <T v="small" muted>{t("quiz.styleNote")}</T>
          <T v="display" style={{ fontSize: 30, lineHeight: 33 }} accessibilityRole="header">{q[lang]}</T>
          <View style={{ gap: 6 }}>
            {q.options.map((o) => (
              <Pressable key={o.value} accessibilityRole="button" onPress={() => chooseStyle(q.id, o.value)} style={({ pressed }) => ({ minHeight: 60, justifyContent: "center", paddingHorizontal: 18, borderRadius: 22, backgroundColor: pressed ? c.leafSoft : c.bg2 })}><T>{o[lang]}</T></Pressable>
            ))}
          </View>
          <View style={{ flex: 1 }} />
          <LinkText label={t("quiz.skipStyle")} tone="muted" onPress={() => setPhase("done")} />
        </View>
      </SafeAreaView>
    );
  }

  const q = phase === "fu" ? followUpsOf(story)[fu[i]] : qs[run.order[i]];
  const order = phase === "fu" ? [0, 1, 2, 3].filter((k) => q.answers[k]) : run.answers[run.order[i]];
  const types = q.answers.map((a) => a.type);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      {bar}
      <View style={{ marginTop: 12, borderRadius: 28, overflow: "hidden", marginHorizontal: 16 }}><SceneArt id={ART[(phase === "fu" ? 3 + i : run.order[i]) % ART.length]} height={140} /></View>
      <View style={{ padding: 24, gap: 12, flex: 1 }}>
        <T v="display" style={{ fontSize: 28, lineHeight: 31 }} accessibilityRole="header">{q[lang]}</T>
        <T v="small" muted>{t("quiz.tap")}</T>
        <View style={{ gap: 6 }}>
          {order.map((idx) => (
            <Pressable key={idx} accessibilityRole="button" onPress={() => answer(types, idx)} style={({ pressed }) => ({ minHeight: 60, justifyContent: "center", paddingHorizontal: 18, paddingVertical: 10, borderRadius: 22, backgroundColor: pressed ? c.leafSoft : c.bg2 })}>
              <T>{q.answers[idx][lang]}</T>
            </Pressable>
          ))}
        </View>
        <LinkText label={t("quiz.none")} tone="muted" onPress={() => answer(types, NONE)} />
        <View style={{ flex: 1 }} />
        <LinkText label={t("common.cancel")} tone="muted" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
