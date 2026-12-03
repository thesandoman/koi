import { useColorScheme } from "react-native";

export const palette = {
  light: { bg: "#FBF1F0", bg2: "#F5DFE0", card: "#FFFAF8", ink: "#2A1620", body: "#6A4753", line: "#EACDCF", rose: "#C42E57", onRose: "#FFFFFF", leaf: "#3A7A62", leafSoft: "#E6F0E8", onLeaf: "#FFFFFF" },
  dark: { bg: "#1F1119", bg2: "#2A1822", card: "#331E2A", ink: "#FBEDEE", body: "#CDAAB5", line: "#4B2E3B", rose: "#F58AA8", onRose: "#2A1620", leaf: "#8FD1A8", leafSoft: "#263A30", onLeaf: "#2A1620" },
} as const;
export type Colors = { [K in keyof typeof palette.light]: string };

export function useColors(): Colors {
  return useColorScheme() === "dark" ? palette.dark : palette.light;
}

/** Font family per role and language (Thai uses Noto Sans Thai throughout). */
export const fonts = {
  en: { display: "BricolageGrotesque_800ExtraBold", head: "BricolageGrotesque_700Bold", body: "Inter_400Regular", medium: "Inter_500Medium", semi: "Inter_600SemiBold" },
  th: { display: "NotoSansThai_700Bold", head: "NotoSansThai_700Bold", body: "NotoSansThai_400Regular", medium: "NotoSansThai_400Regular", semi: "NotoSansThai_600SemiBold" },
} as const;

export const radius = { sm: 12, md: 16, lg: 24, xl: 32, full: 999 } as const;
export const MIN_TAP = 44;
