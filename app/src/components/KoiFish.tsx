import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useColors } from "@/theme";
import { useReducedMotion } from "@/components/ui";

/** Your koi. Tap it to choose a colour; it swims while you're findable and rests when you're hidden. */
export function KoiFish({ tone, awake, size = 168 }: { tone: number; awake: boolean; size?: number }) {
  const c = useColors();
  const reduce = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!awake || reduce) { t.setValue(0); return; }
    const l = Animated.loop(Animated.timing(t, { toValue: 1, duration: 4200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }));
    l.start();
    return () => l.stop();
  }, [awake, reduce, t]);
  const body = [c.rose, c.leaf, c.ink, c.card][tone % 4];
  const spot = [c.card, c.card, c.card, c.leaf][tone % 4];
  return (
    <Animated.View style={{ width: size, height: size / 2, opacity: awake ? 1 : 0.55,
      transform: [{ translateY: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -6, 0] }) }, { rotate: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-3deg", "3deg", "-3deg"] }) }] }}>
      <Svg width={size} height={size / 2} viewBox="0 0 120 60">
        <Path d="M6 30 L30 10 L30 50 Z" fill={body} opacity={0.85} />
        <Path d="M22 30 C38 0 86 2 112 30 C86 58 38 60 22 30 Z" fill={body} stroke={c.ink} strokeWidth={1.5} strokeOpacity={0.25} />
        <Path d="M46 18 C58 12 74 15 80 24 C68 27 54 27 46 18 Z" fill={spot} opacity={0.85} />
        <Path d="M60 38 C70 36 80 40 84 46 C74 48 64 46 60 38 Z" fill={spot} opacity={0.55} />
        <Circle cx={98} cy={25} r={3} fill={tone % 4 === 2 ? c.card : c.ink} />
      </Svg>
    </Animated.View>
  );
}
