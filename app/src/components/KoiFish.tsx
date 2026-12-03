import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useColors } from "@/theme";
import { useReducedMotion } from "@/components/ui";

/**
 * Your koi. While you're findable it really swims: the tail wags, the body sways, and it glides across the water,
 * turns at the edge and comes back. It rests, dimmed and still, when you're hidden or when Reduce Motion is on.
 */
export function KoiFish({ tone, awake, size = 168, range = 0 }: { tone: number; awake: boolean; size?: number; range?: number }) {
  const c = useColors();
  const reduce = useReducedMotion();
  const wag = useRef(new Animated.Value(0)).current;   // tail beat, 0..1..0
  const glide = useRef(new Animated.Value(0)).current; // 0..1 swimming right, 1..2 swimming back
  const bob = useRef(new Animated.Value(0)).current;   // slow rise and fall
  const live = awake && !reduce;
  useEffect(() => {
    if (!live) { wag.setValue(0); glide.setValue(0); bob.setValue(0); return; }
    const beat = Animated.loop(Animated.sequence([
      Animated.timing(wag, { toValue: 1, duration: 420, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(wag, { toValue: 0, duration: 420, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    const swim = Animated.loop(Animated.sequence([
      Animated.timing(glide, { toValue: 1, duration: 6500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(glide, { toValue: 2, duration: 6500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(glide, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    const rise = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    beat.start(); swim.start(); rise.start();
    return () => { beat.stop(); swim.stop(); rise.stop(); };
  }, [live, wag, glide, bob]);

  const body = [c.rose, c.leaf, c.ink, c.card][tone % 4];
  const spot = [c.card, c.card, c.card, c.leaf][tone % 4];
  const travel = Math.max(0, range - size);
  const x = glide.interpolate({ inputRange: [0, 1, 2], outputRange: [0, travel, 0] });
  // Flip to face the way it swims, squashing through the turn so it looks like it rolls.
  const face = glide.interpolate({ inputRange: [0, 0.97, 1, 1.03, 1.97, 2], outputRange: [1, 1, 0.1, -1, -1, 1] });
  const w = size, h = size / 2;
  return (
    <Animated.View style={{ width: w, height: h, opacity: awake ? 1 : 0.55, transform: [{ translateX: x }, { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) }, { scaleX: face }, { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ["-2deg", "2deg"] }) }] }}>
      <Animated.View style={{ position: "absolute", left: 0, top: 0, width: w * 0.28, height: h, transformOrigin: "100% 50%", transform: [{ rotate: wag.interpolate({ inputRange: [0, 1], outputRange: ["-20deg", "20deg"] }) }] }}>
        <Svg width={w * 0.28} height={h} viewBox="0 0 34 60"><Path d="M2 30 L32 8 L32 52 Z" fill={body} opacity={0.85} /></Svg>
      </Animated.View>
      <Svg style={{ position: "absolute", left: w * 0.18, top: 0 }} width={w * 0.82} height={h} viewBox="22 0 98 60">
        <Path d="M22 30 C38 0 86 2 112 30 C86 58 38 60 22 30 Z" fill={body} stroke={c.ink} strokeWidth={1.5} strokeOpacity={0.25} />
        <Path d="M46 18 C58 12 74 15 80 24 C68 27 54 27 46 18 Z" fill={spot} opacity={0.85} />
        <Path d="M60 38 C70 36 80 40 84 46 C74 48 64 46 60 38 Z" fill={spot} opacity={0.55} />
        <Circle cx={98} cy={25} r={3} fill={tone % 4 === 2 ? c.card : c.ink} />
      </Svg>
    </Animated.View>
  );
}
