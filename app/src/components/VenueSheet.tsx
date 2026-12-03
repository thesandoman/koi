import { View } from "react-native";
import { areaName, kindLabel, PEOPLE, venueName, type AppVenue, type Kind } from "@/data";
import { coarseCount } from "@/rules/pinky-core";
import { useColors } from "@/theme";
import { useKoi } from "@/engine/store";
import { LinkText, T } from "@/components/ui";

/** What you see when you tap a place: no box around the content, just a soft sheet and plain words. */
export function VenueSheet({ v, pinned, onPin, onClose, note }: { v: AppVenue; pinned: boolean; onPin: () => void; onClose: () => void; note?: string }) {
  const { s, t, been } = useKoi();
  const c = useColors();
  const month = s.been[v.key];
  const likes = v.featured ? coarseCount(PEOPLE.filter((p) => p.pins.includes(v.key)).length) : null;
  const kind = kindLabel[v.kind as Kind]?.[s.lang] ?? v.kind;
  return (
    <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 8, gap: 2, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: -6 }, elevation: 12 }}>
      <T v="title" accessibilityRole="header">{venueName(v, s.lang)}</T>
      <T muted>{kind}{v.area && v.area !== "bangkok" ? ` · ${areaName(v.area, s.lang)}` : ""}</T>
      {v.precision === "area" && <T v="small" muted>{t("places.area")}</T>}
      {likes !== null && <T v="small" style={{ color: c.leaf }}>{t("places.likes")}</T>}
      {note ? <T v="small" style={{ color: c.rose }}>{note}</T> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 24, marginTop: 4 }}>
        <LinkText label={pinned ? t("sheet.unpin") : t("sheet.pin")} tone="rose" onPress={onPin} />
        <LinkText label={month ? t("sheet.beenOn", { month }) : t("sheet.been")} onPress={() => been(v.key, !month)} tone="muted" />
        <LinkText label={t("sheet.close")} onPress={onClose} tone="muted" />
      </View>
    </View>
  );
}
