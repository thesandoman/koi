import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { BTYPES } from "@/btypes";
import { areaName } from "@/data";
import { lText, type Answered } from "@/profiles";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, T, hap } from "@/components/ui";
import { LilyPad } from "@/components/LilyPad";
import { Pond } from "@/components/Pond";
import { PromptView } from "@/components/PromptViews";
import { Ripple } from "@/components/Ripple";

export type ProfileData = {
  id: string; name: string; age?: number; area: string; typeCode?: string;
  facts: string[]; interests: string[]; deck: Answered[];
  sections?: { title: { en: string; th: string }; rows: { k: string; v: string }[] }[];
};

/**
 * One profile, one layout, everywhere (Intros, a plan, and your own preview in Me).
 * Top: who they are. Middle: a row of prompt cards you swipe through, one idea per card. Then what they enjoy, then the rest folded away.
 */
export function ProfileCard({ p, width }: { p: ProfileData; width: number }) {
  const { s, t } = useKoi();
  const c = useColors();
  const [more, setMore] = useState(false);
  const [card, setCard] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const bt = p.typeCode ? BTYPES[p.typeCode] : undefined;
  const ripple = (x: number, y: number) => { const id = Date.now() + Math.random(); hap("light"); setRipples((r) => [...r, { id, x, y }]); setTimeout(() => setRipples((r) => r.filter((q) => q.id !== id)), 2000); };
  const cw = Math.min(width - 56, 340);
  const washes = [c.bg2, c.leafSoft, c.bg2];

  return (
    <View style={{ gap: 20 }}>
      <View style={{ paddingHorizontal: 28, paddingTop: 24, minHeight: 250 }}>
        <Pond seed={p.id} h={300} />
        <Pressable accessible={false} onPress={(e) => ripple(e.nativeEvent.locationX, e.nativeEvent.locationY)}>
          <T v="small" muted>{areaName(p.area, s.lang)}</T>
          <T v="display" style={{ fontSize: 56, lineHeight: 58 }} accessibilityRole="header">{p.name}{p.age ? `, ${p.age}` : ""}</T>
        </Pressable>
        {ripples.map((r) => <Ripple key={r.id} x={r.x} y={r.y} color={c.rose} size={260} />)}
        {bt && p.typeCode && (
          <View accessible accessibilityLabel={s.lang === "th" ? bt.nameTh : bt.nameEn} style={{ marginTop: 14, gap: 8 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {p.typeCode.split("").map((ch, n) => (
                <View key={n} style={{ width: 40, height: 40, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: n % 2 ? c.leafSoft : c.card }}>
                  <T v="title" style={{ color: n % 2 ? c.leaf : c.rose, fontSize: 20 }}>{ch}</T>
                </View>
              ))}
            </View>
            <T v="title" style={{ fontSize: 22 }}>{s.lang === "th" ? bt.nameTh : bt.nameEn}</T>
            <T muted>{s.lang === "th" ? bt.tagTh : bt.tagEn}</T>
          </View>
        )}
        {p.facts.length > 0 && <T muted style={{ marginTop: 12, lineHeight: 26 }}>{p.facts.join("  ·  ")}</T>}
      </View>

      {p.deck.length > 0 && (
        <View style={{ gap: 8 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cw + 12} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: 28, columnGap: 12 }}
            onScroll={(e) => setCard(Math.round(e.nativeEvent.contentOffset.x / (cw + 12)))} scrollEventThrottle={32}>
            {p.deck.map((a, n) => (
              <View key={a.p.id} style={{ width: cw, minHeight: 190, borderRadius: 32, padding: 22, justifyContent: "center", backgroundColor: washes[n % 3] }}>
                <PromptView a={a} />
              </View>
            ))}
          </ScrollView>
          <View style={{ flexDirection: "row", justifyContent: "center", columnGap: 6 }} accessibilityLabel={`${card + 1} / ${p.deck.length}`}>
            {p.deck.map((_, n) => <View key={n} style={{ width: n === card ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: n === card ? c.rose : c.line }} />)}
          </View>
        </View>
      )}

      {p.interests.length > 0 && (
        <View style={{ paddingHorizontal: 28, flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {p.interests.map((x, i) => <LilyPad key={x} label={x} delay={i * 700} onPress={(px, py) => ripple(px - 28, py - 160)} />)}
        </View>
      )}

      {p.sections && p.sections.length > 0 && (
        <View style={{ paddingHorizontal: 28, gap: 6 }}>
          <LinkText label={more ? t("intros.less") : t("intros.more", { name: p.name })} tone="muted" onPress={() => setMore((x) => !x)} />
          {more && p.sections.map((sec) => (
            <View key={sec.title.en} style={{ gap: 2, marginBottom: 8 }}>
              <T v="label" muted>{lText(sec.title, s.lang)}</T>
              {sec.rows.map((r) => <T key={r.k}><T muted>{r.k}  </T>{r.v}</T>)}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
