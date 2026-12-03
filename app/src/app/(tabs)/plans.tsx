import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { personById, personName, venueByKey, venueName } from "@/data";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, Screen, T } from "@/components/ui";
import { fmtIn, fmtTime } from "@/lib/format";
import { KoiFish } from "@/components/KoiFish";
import { Pond } from "@/components/Pond";

/** Four steps from hooked to both-in. Filled dots are done; the next one is outlined. */
function Trail({ steps, labels }: { steps: boolean[]; labels: string[] }) {
  const c = useColors();
  const next = steps.indexOf(false);
  return (
    <View accessible accessibilityLabel={labels.map((l, i) => `${l}: ${steps[i] ? "done" : "to do"}`).join(", ")} style={{ flexDirection: "row", alignItems: "flex-start", marginTop: 14 }}>
      {steps.map((on, i) => (
        <View key={i} style={{ flex: 1, alignItems: "flex-start" }}>
          <View style={{ flexDirection: "row", alignItems: "center", width: "100%" }}>
            <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: on ? c.leaf : "transparent", borderWidth: 2, borderColor: on || i === next ? c.leaf : c.line }} />
            {i < steps.length - 1 && <View style={{ flex: 1, height: 2, backgroundColor: steps[i + 1] ? c.leaf : c.line }} />}
          </View>
          <T v="label" muted style={{ marginTop: 4 }}>{labels[i]}</T>
        </View>
      ))}
    </View>
  );
}

export default function Plans() {
  const { s, t, dismiss, now } = useKoi();
  const router = useRouter();
  const c = useColors();
  const at = now();
  const labels = [t("plans.s1"), t("plans.s2"), t("plans.s3"), t("plans.s4")];
  return (
    <Screen pad={24}>
      <T v="title" accessibilityRole="header">{t("plans.h")}</T>
      {s.pinkies.length === 0 && (
        <View style={{ paddingVertical: 24, gap: 10, minHeight: 360 }}>
          <Pond seed="plans-empty" h={360} />
          <KoiFish tone={1} awake size={130} range={300} />
          <T v="display" style={{ fontSize: 34, lineHeight: 38 }}>{t("plans.quiet")}</T>
          <T muted>{t("plans.empty")}</T>
          <LinkText label={t("plans.go")} tone="rose" onPress={() => router.push("/intros")} />
        </View>
      )}
      {s.pinkies.map((pk) => {
        const p = personById.get(pk.personId)!;
        const name = personName(p, s.lang);
        if (pk.status === "closed") {
          return (
            <View key={pk.id} style={{ paddingVertical: 8 }}>
              <T v="title" muted>{name}</T><T muted>{t("close.closed")}</T>
              <LinkText label={t("common.done")} onPress={() => dismiss(pk.id)} tone="muted" />
            </View>
          );
        }
        const v = pk.venueKey ? venueByKey.get(pk.venueKey) : undefined;
        const both = pk.confMe && pk.confThem;
        return (
          <Pressable key={pk.id} accessibilityRole="button" accessibilityLabel={t("plans.with", { name })} onPress={() => router.push({ pathname: "/plan/[id]", params: { id: pk.id } })}
            style={({ pressed }) => ({ backgroundColor: both ? c.leafSoft : c.bg2, borderRadius: 32, padding: 24, transform: [{ scale: pressed ? 0.985 : 1 }] })}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
              <T v="label" muted>{t("plans.with", { name })}</T>
              {pk.startsAt && <T v="label" style={{ color: c.leaf }}>{fmtIn(pk.startsAt, at, s.lang)}</T>}
            </View>
            <T v="display" style={{ fontSize: 38, lineHeight: 40, marginTop: 6 }}>{v ? venueName(v, s.lang) : t("plan.choose")}</T>
            <T muted style={{ marginTop: 2 }}>{pk.startsAt ? fmtTime(pk.startsAt, s.lang) : t("plan.noTime")}</T>
            <Trail steps={[true, !!pk.venueKey, !!pk.startsAt, both]} labels={labels} />
          </Pressable>
        );
      })}
    </Screen>
  );
}
