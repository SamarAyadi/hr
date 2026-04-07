import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSmartBack } from "@/hooks/useSmartBack";
import { useTheme, type AppMode } from "@/context/ThemeContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

const MODES: {
  key: AppMode;
  label: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  desc: string;
}[] = [
  { key: "light",  label: "Light",       icon: "sun",        desc: "Clean and bright" },
  { key: "dark",   label: "Dark",        icon: "moon",       desc: "Easy on the eyes" },
  { key: "system", label: "System Mode", icon: "smartphone", desc: "Follow device setting" },
];

function ModeCard({
  mode,
  selected,
  isDark,
  onSelect,
}: {
  mode: (typeof MODES)[0];
  selected: boolean;
  isDark: boolean;
  onSelect: () => void;
}) {
  if (selected) {
    return (
      <Pressable
        onPress={onSelect}
        style={({ pressed }) => [pressed && { opacity: 0.85 }]}
      >
        <LinearGradient
          colors={BRAND}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={c.gradientBorder}
        >
          <View style={[c.selectedInner, { backgroundColor: isDark ? "#13112A" : "#FFFFFF" }]}>
            <View style={c.iconCircleSelected}>
              <LinearGradient
                colors={BRAND}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={c.iconGrad}
              >
                <Feather name={mode.icon} size={18} color="#FFFFFF" />
              </LinearGradient>
            </View>
            <View style={c.textWrap}>
              <Text style={c.labelSelected}>{mode.label}</Text>
              <Text style={[c.desc, { color: isDark ? "rgba(255,255,255,0.45)" : "#7A7A9A" }]}>{mode.desc}</Text>
            </View>
            <View style={{ flex: 1 }} />
            <View style={c.checkCircle}>
              <LinearGradient
                colors={BRAND}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={c.checkGrad}
              >
                <Feather name="check" size={13} color="#FFFFFF" />
              </LinearGradient>
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        c.card,
        {
          backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "#FFFFFF",
          borderColor: isDark ? "rgba(255,255,255,0.08)" : "#EAEAF2",
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[
        c.iconCircle,
        {
          backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "#F0F2FA",
          borderColor: isDark ? "rgba(255,255,255,0.06)" : "#EAEAF2",
        },
      ]}>
        <Feather
          name={mode.icon}
          size={18}
          color={isDark ? "rgba(255,255,255,0.55)" : "#7A7A9A"}
        />
      </View>
      <View style={c.textWrap}>
        <Text style={[c.label, { color: isDark ? "rgba(255,255,255,0.65)" : "#1A1535" }]}>
          {mode.label}
        </Text>
        <Text style={[c.desc, { color: isDark ? "rgba(255,255,255,0.35)" : "#7A7A9A" }]}>
          {mode.desc}
        </Text>
      </View>
      <View style={{ flex: 1 }} />
      <View style={[c.emptyCheck, { borderColor: isDark ? "rgba(255,255,255,0.15)" : "#CDCDE0" }]} />
    </Pressable>
  );
}

export default function AppModeScreen() {
  const insets = useSafeAreaInsets();
  const goBack = useSmartBack("/settings");
  const { mode, setMode, effectiveScheme } = useTheme();
  const isDark = effectiveScheme === "dark";

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const bg = isDark ? "#080B1A" : "#F0F2FA";
  const headerBg = isDark ? "rgba(8,11,26,0.95)" : "rgba(240,242,250,0.95)";
  const titleColor = isDark ? "#FFFFFF" : "#1A1535";
  const backCircleBg = isDark ? "rgba(255,255,255,0.08)" : "#FFFFFF";
  const backIconColor = isDark ? "rgba(255,255,255,0.85)" : "#1A1535";
  const sectionTitleColor = isDark ? "#FFFFFF" : "#1A1535";
  const sectionSubColor = isDark ? "rgba(255,255,255,0.4)" : "#7A7A9A";

  return (
    <View style={[c.root, { paddingTop: topPad, backgroundColor: bg }]}>
      {/* Header */}
      <View style={[c.header, { backgroundColor: headerBg, paddingTop: 8 }]}>
        <Pressable onPress={goBack} style={c.backBtn} hitSlop={8}>
          <View style={[c.backCircle, { backgroundColor: backCircleBg }]}>
            <Feather name="chevron-left" size={20} color={backIconColor} />
          </View>
        </Pressable>
        <Text style={[c.headerTitle, { color: titleColor }]}>Change App Mode</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={[c.content, { paddingBottom: botPad + 40 }]}>
        <View style={c.sectionWrap}>
          <Text style={[c.sectionTitle, { color: sectionTitleColor }]}>Appearance</Text>
          <Text style={[c.sectionSubtitle, { color: sectionSubColor }]}>
            Choose a theme that's easy on your eyes or set it to change automatically.
          </Text>
        </View>

        <View style={c.cards}>
          {MODES.map((m) => (
            <ModeCard
              key={m.key}
              mode={m}
              selected={mode === m.key}
              isDark={isDark}
              onSelect={() => setMode(m.key)}
            />
          ))}
        </View>

        {/* Live preview hint */}
        <View style={[c.hint, { backgroundColor: isDark ? "rgba(83,52,254,0.12)" : "rgba(83,52,254,0.07)", borderColor: isDark ? "rgba(83,52,254,0.25)" : "rgba(83,52,254,0.15)" }]}>
          <Feather name="zap" size={14} color="#5334FE" />
          <Text style={c.hintText}>Changes apply instantly across the app</Text>
        </View>
      </View>
    </View>
  );
}

const c = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 12,
  },
  backBtn: {},
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
    gap: 24,
  },
  sectionWrap: { gap: 6 },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  cards: { gap: 12 },

  /* Selected card */
  gradientBorder: {
    borderRadius: 18,
    padding: 1.5,
  },
  selectedInner: {
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
  },

  /* Unselected card */
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    gap: 14,
  },

  iconCircleSelected: {
    width: 42,
    height: 42,
    borderRadius: 13,
    overflow: "hidden",
  },
  iconGrad: { flex: 1, alignItems: "center", justifyContent: "center" },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  textWrap: { gap: 3 },
  label: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  labelSelected: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#1A1535",
  },
  desc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    overflow: "hidden",
  },
  checkGrad: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
  },

  hint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
  },
  hintText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#5334FE",
  },
});
