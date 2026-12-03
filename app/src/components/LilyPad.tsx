import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable } from "react-native";
import { fonts, useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { useReducedMotion } from "@/components/ui";

/** An interest that bobs on the water. Touch it and it ripples; it asks nothing of you. */
export function LilyPad({ label, delay, onPress }: { label: string; delay: number; onPress: (x: number, y: number) => void }) {
  const c = useColors();
  const { s } = useKoi();
  const reduce = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    const l = Animated.loop(Animated.sequence([Animated.delay(delay), Animated.timing(t, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }), Animated.timing(t, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true })]));
    l.start();
    return () => l.stop();
  }, [reduce, delay, t]);
  return (
    <Animated.View style={{ transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={(e) => onPress(e.nativeEvent.pageX, e.nativeEvent.pageY)} style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 20, borderRadius: 999, justifyContent: "center", backgroundColor: pressed ? c.leafSoft : c.card, borderWidth: 1, borderColor: c.line })}>
        <Animated.Text style={{ color: c.ink, fontFamily: fonts[s.lang].medium, fontSize: 15 }}>{label}</Animated.Text>
      </Pressable>
    </Animated.View>
  );
}
