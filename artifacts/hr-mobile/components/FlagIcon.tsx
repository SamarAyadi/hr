/**
 * FlagIcon — vector flag components drawn with react-native-svg.
 * Cross-platform: identical output on iOS, Android, and web.
 * No emoji, no image files, no external downloads.
 */
import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, {
  Rect,
  G,
  Path,
  Polygon,
  Line,
  ClipPath,
  Defs,
} from "react-native-svg";

interface FlagProps {
  width?: number;
  height?: number;
}

/* ── United Kingdom (Union Jack) ──────────────────────────────── */
export function FlagUK({ width = 28, height = 18 }: FlagProps) {
  const w = width;
  const h = height;
  const cx = w / 2;
  const cy = h / 2;

  return (
    <View style={[styles.flag, { width, height, borderRadius: 4, overflow: "hidden" }]}>
      <Svg width={w} height={h} viewBox={`0 0 60 36`}>
        <Defs>
          <ClipPath id="bounds">
            <Rect width={60} height={36} rx={0} />
          </ClipPath>
        </Defs>

        {/* Blue ground */}
        <Rect width={60} height={36} fill="#012169" />

        {/* White diagonals (St Andrew) */}
        <G clipPath="url(#bounds)">
          {/* NW→SE diagonal white band */}
          <Line x1={0} y1={0} x2={60} y2={36} stroke="#FFFFFF" strokeWidth={12} />
          {/* NE→SW diagonal white band */}
          <Line x1={60} y1={0} x2={0} y2={36} stroke="#FFFFFF" strokeWidth={12} />

          {/* Red counterchange diagonals (St Patrick) */}
          {/* NW→SE upper-left half */}
          <Path
            d="M0,0 L30,18 L0,18 Z"
            fill="#C8102E"
          />
          <Path
            d="M60,0 L30,18 L60,18 Z"
            fill="#C8102E"
          />
          <Path
            d="M0,36 L30,18 L0,18 Z"
            fill="#C8102E"
          />
          <Path
            d="M60,36 L30,18 L60,18 Z"
            fill="#C8102E"
          />

          {/* Thinner red diagonal bands */}
          <Line x1={0} y1={0} x2={60} y2={36} stroke="#C8102E" strokeWidth={4} />
          <Line x1={60} y1={0} x2={0} y2={36} stroke="#C8102E" strokeWidth={4} />

          {/* White cross (St George, wide) */}
          <Rect x={22} y={0} width={16} height={36} fill="#FFFFFF" />
          <Rect x={0} y={13} width={60} height={10} fill="#FFFFFF" />

          {/* Red cross (St George, narrow) */}
          <Rect x={25} y={0} width={10} height={36} fill="#C8102E" />
          <Rect x={0} y={15} width={60} height={6} fill="#C8102E" />
        </G>
      </Svg>
    </View>
  );
}

/* ── France (Tricolore) ───────────────────────────────────────── */
export function FlagFrance({ width = 28, height = 18 }: FlagProps) {
  const w = width;
  const h = height;
  const third = w / 3;

  return (
    <View style={[styles.flag, { width, height, borderRadius: 4, overflow: "hidden" }]}>
      <Svg width={w} height={h} viewBox="0 0 60 36">
        {/* Blue */}
        <Rect x={0} y={0} width={20} height={36} fill="#002395" />
        {/* White */}
        <Rect x={20} y={0} width={20} height={36} fill="#FFFFFF" />
        {/* Red */}
        <Rect x={40} y={0} width={20} height={36} fill="#ED2939" />
      </Svg>
    </View>
  );
}

/* ── Saudi Arabia / Arabic ───────────────────────────────────── */
export function FlagArabic({ width = 28, height = 18 }: FlagProps) {
  return (
    <View style={[styles.flag, { width, height, borderRadius: 4, overflow: "hidden" }]}>
      <Svg width={width} height={height} viewBox="0 0 60 36">
        {/* Green background */}
        <Rect width={60} height={36} fill="#006C35" />

        {/* Simplified white Arabic inscription bar */}
        <Rect x={8} y={10} width={44} height={3} fill="rgba(255,255,255,0.9)" rx={1} />
        <Rect x={12} y={14} width={36} height={2} fill="rgba(255,255,255,0.6)" rx={1} />

        {/* Simplified white sword (horizontal) */}
        <Rect x={10} y={22} width={40} height={2.5} fill="#FFFFFF" rx={1} />
        {/* Sword handle */}
        <Rect x={10} y={20} width={4} height={6.5} fill="#FFFFFF" rx={1} />
        {/* Sword tip */}
        <Path
          d="M50,22.5 L56,22 L50,25 Z"
          fill="#FFFFFF"
        />
      </Svg>
    </View>
  );
}

/* ── Convenience map ─────────────────────────────────────────── */
export type LangKey = "english" | "french" | "arabic";

export function FlagForLang({
  lang,
  width = 28,
  height = 18,
}: {
  lang: LangKey;
  width?: number;
  height?: number;
}) {
  switch (lang) {
    case "english": return <FlagUK width={width} height={height} />;
    case "french":  return <FlagFrance width={width} height={height} />;
    case "arabic":  return <FlagArabic width={width} height={height} />;
  }
}

const styles = StyleSheet.create({
  flag: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
    elevation: 2,
  },
});
