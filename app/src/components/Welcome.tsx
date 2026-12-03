import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { Btn, LinkText, T, hap, useReducedMotion } from "@/components/ui";
import { KoiFish } from "@/components/KoiFish";
import { Pond } from "@/components/Pond";
import { Ripple } from "@/components/Ripple";
import { Petals } from "@/components/Petals";

const PLACES = [
  { en: "Lumphini at sunrise", th: "สวนลุมตอนพระอาทิตย์ขึ้น" }, { en: "Yaowarat after dark", th: "เยาวราชหลังฟ้ามืด" }, { en: "A quiet café in Ari", th: "คาเฟ่เงียบ ๆ ในอารีย์" },
  { en: "The river boat at golden hour", th: "เรือข้ามฟากตอนแดดเย็น" }, { en: "Chatuchak with an empty tote bag", th: "จตุจักรพร้อมถุงผ้าเปล่า" }, { en: "Wat Arun before the crowds", th: "วัดอรุณก่อนคนมา" },
];

/** The first screen: a pond. A koi swims, the places you could go to drift past, and touching the water ripples. One button. */
export function Welcome({ onStart }: { onStart: () => void }) {
  const { s, t, set } = useKoi();
  const c = useColors();
  const reduce = useReducedMotion();
  const [w, setW] = useState(360), [h, setH] = useState(700);
  const [i, setI] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => { setI((n) => (n + 1) % PLACES.length); Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }).start(); });
    }, 2800);
    return () => clearInterval(id);
  }, [reduce, fade]);
  const touch = (x: number, y: number) => { const id = Date.now() + Math.random(); hap("light"); setRipples((r) => [...r, { id, x, y }]); setTimeout(() => setRipples((r) => r.filter((q) => q.id !== id)), 2000); };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} onLayout={(e) => { setW(e.nativeEvent.layout.width); setH(e.nativeEvent.layout.height); }}>
      <Pond seed="welcome" h={h * 0.75} />
      <Petals height={h} />
      <Pressable accessible={false} onPress={(e) => touch(e.nativeEvent.locationX, e.nativeEvent.locationY)} style={{ ...{ position: "absolute" as const, left: 0, right: 0, top: 0, bottom: 0 } }} />
      {ripples.map((r) => <Ripple key={r.id} x={r.x} y={r.y} color={c.rose} size={280} />)}
      <View pointerEvents="box-none" style={{ flex: 1, paddingHorizontal: 28, paddingTop: 12, paddingBottom: 24 }}>
        <View style={{ flexDirection: "row", columnGap: 18 }}>
          <LinkText label="EN" tone={s.lang === "en" ? "ink" : "muted"} onPress={() => set({ lang: "en" })} />
          <LinkText label="ไทย" tone={s.lang === "th" ? "ink" : "muted"} onPress={() => set({ lang: "th" })} />
        </View>
        <View pointerEvents="none" style={{ marginTop: 28 }}><KoiFish tone={0} awake size={150} range={w - 56} /></View>
        <View pointerEvents="none" style={{ flex: 1, justifyContent: "center", gap: 14 }}>
          <T v="display" style={{ fontSize: 58, lineHeight: 60 }} accessibilityRole="header">{t("ob.h")}</T>
          <Animated.View style={{ opacity: fade, minHeight: 64 }}><T v="title" style={{ fontSize: 24, lineHeight: 31, color: c.rose }}>{s.lang === "th" ? PLACES[i].th : PLACES[i].en}</T></Animated.View>
          <T muted>{t("ob.p")}</T>
        </View>
        <Btn variant="primary" label={t("ob.start")} onPress={onStart} />
        <T v="small" muted style={{ textAlign: "center", marginTop: 10 }}>{t("ob.sample")}</T>
      </View>
    </SafeAreaView>
  );
}
