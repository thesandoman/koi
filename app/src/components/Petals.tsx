import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import { useColors } from "@/theme";
import { useReducedMotion } from "@/components/ui";

const PETALS = [{ x: 0.1, d: 0, s: 14 }, { x: 0.28, d: 2400, s: 10 }, { x: 0.52, d: 900, s: 16 }, { x: 0.7, d: 3600, s: 11 }, { x: 0.86, d: 1700, s: 13 }];

/** A few petals drifting up the page. Quiet, slow, and absent when the user asked for reduced motion. */
export function Petals({ height }: { height: number }) {
  const c = useColors();
  const reduce = useReducedMotion();
  if (reduce) return null;
  return <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height, overflow: "hidden" }}>{PETALS.map((p, i) => <Petal key={i} {...p} color={c.rose} height={height} />)}</View>;
}
function Petal({ x, d, s, color, height }: { x: number; d: number; s: number; color: string; height: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.delay(d), Animated.timing(t, { toValue: 1, duration: 11000, easing: Easing.inOut(Easing.sin), useNativeDriver: true })])); l.start(); return () => l.stop(); }, [t, d]);
  return (
    <Animated.View style={{ position: "absolute", left: `${x * 100}%`, top: height - 20, width: s, height: s * 1.4, borderTopLeftRadius: s, borderBottomRightRadius: s, borderTopRightRadius: s * 0.3, borderBottomLeftRadius: s * 0.3, backgroundColor: color,
      opacity: t.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.32, 0.22, 0] }),
      transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -height * 0.9] }) }, { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 22, -10] }) }, { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "200deg"] }) }] }} />
  );
}
