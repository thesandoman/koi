import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

/** Rings spreading on pond water, like a koi surfacing. */
export function Ripple({ x, y, color, size = 220 }: { x: number; y: number; color: string; size?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 1700, easing: Easing.out(Easing.exp), useNativeDriver: true }).start(); }, [v]);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} pointerEvents="none" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: color,
          opacity: v.interpolate({ inputRange: [0, 0.15 + i * 0.1, 1], outputRange: [0, 0.55, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.1 + i * 0.05, 1] }) }] }} />
      ))}
    </>
  );
}
