import { View } from "react-native";
import { useColors } from "@/theme";

/** Soft shapes behind a person, placed from their id so every card feels like its own bit of pond. Never rose. */
export function Pond({ seed, h }: { seed: string; h: number }) {
  const c = useColors();
  let n = 0;
  for (const ch of seed) n = (n * 31 + ch.charCodeAt(0)) % 997;
  const r = (i: number) => ((n * (i + 3) * 37) % 100) / 100;
  const blobs = [0, 1, 2].map((i) => ({ size: 180 + r(i) * 160, left: -60 + r(i + 4) * 260, top: -40 + r(i + 7) * (h * 0.55), color: i === 1 ? c.leafSoft : c.bg2 }));
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, overflow: "hidden" }}>
      {blobs.map((b, i) => <View key={i} style={{ position: "absolute", width: b.size, height: b.size, left: b.left, top: b.top, borderRadius: b.size / 2, backgroundColor: b.color, opacity: 0.85 }} />)}
    </View>
  );
}
