import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import { optText } from "@/bank";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { T, useReducedMotion } from "@/components/ui";
import { lText, type Answered } from "@/profiles";

/** One answered prompt, drawn the way its kind wants to be read: a line, a dot on a track, five dots, a pick, chips, or a ranked list. */
export function PromptView({ a }: { a: Answered }) {
  const { s } = useKoi();
  const c = useColors();
  const reduce = useReducedMotion();
  const lang = s.lang;
  const grow = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => { if (!reduce) Animated.timing(grow, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [grow, reduce]);
  const label = <T v="label" muted>{lText(a.p.q, lang)}</T>;

  if (a.p.kind === "text" && "text" in a) return <View style={{ gap: 2 }}>{label}<T v="title" style={{ fontSize: 22, lineHeight: 29 }}>“{lText(a.text, lang)}”</T></View>;

  if (a.p.kind === "slider" && "value" in a) {
    const pct = (a.value - a.p.min) / (a.p.max - a.p.min);
    return (
      <View style={{ gap: 6 }}>
        {label}
        <View accessible accessibilityLabel={`${lText(a.p.q, lang)}: ${a.value}`} style={{ height: 28, justifyContent: "center" }}>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: c.line }} />
          <Animated.View style={{ position: "absolute", left: grow.interpolate({ inputRange: [0, 1], outputRange: ["50%", `${pct * 100}%`] }), marginLeft: -9, width: 18, height: 18, borderRadius: 9, backgroundColor: c.leaf, borderWidth: 3, borderColor: c.card }} />
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <T v="small" muted>{lText(a.p.ends[0], lang)}</T><T v="small" muted>{lText(a.p.ends[1], lang)}</T>
        </View>
      </View>
    );
  }

  if (a.p.kind === "scale" && "value" in a) {
    return (
      <View style={{ gap: 6 }}>
        {label}
        <View accessible accessibilityLabel={`${lText(a.p.q, lang)}: ${a.value} of 5`} style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 6 }}>
          {[1, 2, 3, 4, 5].map((n) => <View key={n} style={{ width: n === a.value ? 20 : 12, height: n === a.value ? 20 : 12, borderRadius: 10, backgroundColor: n === a.value ? c.leaf : c.line, alignSelf: "center" }} />)}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <T v="small" muted>{lText(a.p.ends[0], lang)}</T><T v="small" muted>{lText(a.p.ends[1], lang)}</T>
        </View>
      </View>
    );
  }

  if (a.p.kind === "choice" && "pick" in a) {
    return (
      <View style={{ gap: 4 }}>
        {label}
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 18 }}>
          {a.p.opts.map((o) => { const on = o.k === a.pick; return <T key={o.k} style={{ color: on ? c.leaf : c.body, opacity: on ? 1 : 0.55, fontSize: on ? 22 : 17, textDecorationLine: on ? "underline" : "none" }}>{optText(o, lang)}</T>; })}
        </View>
      </View>
    );
  }

  if (a.p.kind === "multi" && "picks" in a) {
    return (
      <View style={{ gap: 6 }}>
        {label}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {a.p.opts.filter((o) => a.picks.includes(o.k)).map((o) => <View key={o.k} style={{ paddingHorizontal: 14, minHeight: 36, justifyContent: "center", borderRadius: 999, backgroundColor: c.leafSoft }}><T v="small">{optText(o, lang)}</T></View>)}
        </View>
      </View>
    );
  }

  if (a.p.kind === "rank" && "order" in a) {
    return (
      <View style={{ gap: 2 }}>
        {label}
        {a.order.map((k, i) => { const o = a.p.opts.find((x) => x.k === k)!; return <T key={k} style={{ opacity: 1 - i * 0.17 }}>{i + 1}.  {optText(o, lang)}</T>; })}
      </View>
    );
  }
  return null;
}
