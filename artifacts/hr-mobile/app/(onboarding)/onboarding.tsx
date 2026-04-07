import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { FlagForLang } from "@/components/FlagIcon";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ONBOARDING_ACCOUNT_TYPE_KEY } from "@/context/AuthContext";
import { STORAGE_KEYS } from "@/constants/storage-keys";

const { width, height } = Dimensions.get("window");

export { ONBOARDING_ACCOUNT_TYPE_KEY };

type Language = "arabic" | "english" | "french";
type AccountType = "personal" | "company";
const STEPS = ["intro", "value", "concept", "language", "account"] as const;
type Step = (typeof STEPS)[number];

const C = {
  purple: "#5334FE",
  pink: "#F530FF",
  grad: ["#5334FE", "#F530FF"] as const,
  gradMid: ["#7B5CFE", "#F530FF"] as const,
  title: "#1A1A2E",
  body: "#7B8794",
  card: "#FFFFFF",
  border: "rgba(83,52,254,0.15)",
};

// ─── Floating Chip ─────────────────────────────────────────────────────────────

function FloatingChip({
  label,
  icon,
  emoji,
  color = C.purple,
  style,
}: {
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  emoji?: string;
  color?: string;
  style?: object;
}) {
  return (
    <View style={[chip.wrap, style]}>
      {emoji ? (
        <Text style={chip.emoji}>{emoji}</Text>
      ) : icon ? (
        <Feather name={icon} size={12} color={color} />
      ) : null}
      <Text style={[chip.text, { color }]}>{label}</Text>
    </View>
  );
}

const chip = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 13,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  text: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  emoji: { fontSize: 13 },
});

// ─── Feature Card ──────────────────────────────────────────────────────────────

function FeatureCard({
  icon,
  gradColors,
  title,
  desc,
}: {
  icon: keyof typeof Feather.glyphMap;
  gradColors: readonly [string, string];
  title: string;
  desc: string;
}) {
  return (
    <View style={fc.card}>
      <LinearGradient
        colors={gradColors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={fc.iconCircle}
      >
        <Feather name={icon} size={18} color="#FFFFFF" />
      </LinearGradient>
      <View style={fc.text}>
        <Text style={fc.title}>{title}</Text>
        <Text style={fc.desc}>{desc}</Text>
      </View>
    </View>
  );
}

const fc = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.06)",
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  text: { flex: 1 },
  title: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#1A1A2E", marginBottom: 3 },
  desc: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#7B8794", lineHeight: 17 },
});

// ─── Progress Dots ─────────────────────────────────────────────────────────────

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <View style={pd.row}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            pd.dot,
            i === current ? pd.active : i < current ? pd.passed : pd.inactive,
          ]}
        />
      ))}
    </View>
  );
}

const pd = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  dot: { height: 7, borderRadius: 4 },
  active: { width: 24, backgroundColor: C.purple },
  passed: { width: 7, backgroundColor: `${C.purple}50` },
  inactive: { width: 7, backgroundColor: "rgba(83,52,254,0.15)" },
});

// ─── Gradient Button ──────────────────────────────────────────────────────────

function GradientButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    /*
     * Two-layer button pattern for cross-platform shadow:
     *   Outer View  → shadow only (no overflow:hidden, so iOS shadow isn't clipped)
     *   Inner Pressable → overflow:hidden to clip gradient to borderRadius
     */
    <View style={[btn.shadow, disabled && btn.shadowDisabled]}>
      <Pressable
        testID="onboarding-continue"
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => [
          btn.clip,
          pressed && { opacity: 0.87, transform: [{ scale: 0.985 }] },
        ]}
      >
        <LinearGradient
          colors={disabled ? (["#BEB8F9", "#F4B4FE"] as const) : C.grad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={btn.inner}
        >
          <Text style={btn.text}>{label}</Text>
          <Feather name="chevron-right" size={18} color="#FFFFFF" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const btn = StyleSheet.create({
  shadow: {
    width: "100%",
    borderRadius: 32,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 22,
    elevation: 10,
  },
  shadowDisabled: { shadowOpacity: 0.1, elevation: 2 },
  clip: {
    borderRadius: 32,
    overflow: "hidden",
    width: "100%",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    gap: 6,
  },
  text: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF", letterSpacing: 0.2 },
});

// ─── Screen 1: Intro ──────────────────────────────────────────────────────────

function IntroScreen() {
  return (
    <View style={s.screen}>
      {/* Illustration area */}
      <View style={s.introIllustration}>
        {/* Logo replaces camera icon */}
        <AnimatedLogo size={86} showGlow duration={800} />

        {/* Floating chips — positioned absolutely */}
        <FloatingChip
          label="Record"
          icon="video"
          color={C.purple}
          style={s.chipRecordTopLeft}
        />
        <FloatingChip
          label="Video Profile"
          icon="play"
          color={C.purple}
          style={s.chipVideoProfileMidRight}
        />
        <FloatingChip
          emoji="✨"
          label="Trending"
          color={C.pink}
          style={s.chipTrendingTopRight}
        />
        <FloatingChip
          label="Get Hired"
          icon="arrow-up-right"
          color={C.purple}
          style={s.chipGetHiredBotLeft}
        />
      </View>

      {/* Text block — centered */}
      <View style={s.introCopy}>
        <Text style={[s.introTitle, { textAlign: "center" }]}>
          <Text style={{ color: C.purple }}>Get Hired{"\n"}</Text>
          <Text style={s.titleDark}>Through Video,{"\n"}Not CVs</Text>
        </Text>
        <Text style={[s.body, { textAlign: "center" }]}>
          Record a short video and let companies discover the real you.
        </Text>
      </View>

      {/* Sparkle row */}
      <View style={s.sparkleRow}>
        <Text style={s.sparkle}>✦</Text>
        <Text style={s.sparkleText}>Join the next generation of hiring</Text>
      </View>
    </View>
  );
}

// ─── Screen 2: Value ─────────────────────────────────────────────────────────

function ValueScreen() {
  return (
    <View style={s.screen}>
      {/* Workshots badge — aligned right */}
      <View style={s.workhotsRow}>
        <FloatingChip label="Workshots" icon="zap" color={C.purple} />
      </View>

      {/* Title — left aligned */}
      <View style={s.valueCopy}>
        <Text style={s.valueTitle}>
          <Text style={s.titleDark}>Show recruiters{"\n"}who you </Text>
          <Text style={{ color: C.purple, fontStyle: "italic" }}>really are</Text>
        </Text>
        <Text style={s.body}>
          Introduce yourself with a short video and showcase your skills.
        </Text>
      </View>

      {/* Chat + Meetings chips */}
      <View style={s.chipRow}>
        <FloatingChip label="Chats" icon="message-circle" color={C.purple} />
        <FloatingChip label="Meetings" icon="calendar" color={C.pink} />
      </View>

      {/* Feature cards */}
      <View style={s.cards}>
        <FeatureCard
          icon="play-circle"
          gradColors={C.grad}
          title="Short Video Reels"
          desc="Create 30–60 second clips showcasing your expertise"
        />
        <FeatureCard
          icon="star"
          gradColors={["#F59E0B", "#F530FF"] as const}
          title="Skills & Experience"
          desc="Highlight your abilities and share your best work"
        />
      </View>
    </View>
  );
}

// ─── Screen 3: Concept ───────────────────────────────────────────────────────

function ConceptScreen() {
  return (
    <View style={s.screen}>
      {/* Title — centered */}
      <View style={s.conceptCopy}>
        <Text style={[s.introTitle, { textAlign: "center" }]}>
          <Text style={s.titleDark}>Hire </Text>
          <Text style={{ color: C.purple }}>Smarter{"\n"}</Text>
          <Text style={s.titleDark}>Not Harder</Text>
        </Text>
        <Text style={[s.body, { textAlign: "center" }]}>
          Review short video profiles, start conversations, and schedule
          interviews all in one place.
        </Text>
      </View>

      {/* Badge */}
      <View style={s.conceptBadgeWrap}>
        <FloatingChip label="From video to interview in minutes" icon="zap" color={C.purple} />
      </View>

      {/* Mock card */}
      <View style={s.mockCard}>
        {/* Header row */}
        <View style={s.mockHeader}>
          <LinearGradient colors={C.grad} style={s.mockAvatar} start={{ x: 0.1, y: 0 }} end={{ x: 1, y: 1 }}>
            <Feather name="user" size={14} color="#FFF" />
          </LinearGradient>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={s.mockLine} />
            <View style={[s.mockLine, { width: "50%", opacity: 0.5 }]} />
          </View>
          <View style={s.mockNewBadge}>
            <Text style={s.mockNewText}>New</Text>
          </View>
        </View>

        {/* 3 video thumbs */}
        <View style={s.mockThumbs}>
          {(["#7B5CFE", C.pink, "#F59E0B"] as const).map((c, i) => (
            <LinearGradient
              key={i}
              colors={[`${c}30`, `${c}15`]}
              style={s.mockThumb}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Feather name="play" size={13} color={c} />
            </LinearGradient>
          ))}
        </View>

        {/* Action buttons */}
        <View style={s.mockActions}>
          <LinearGradient colors={C.grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.mockActionFill}>
            <Text style={s.mockActionFillText}>Interview</Text>
          </LinearGradient>
          <View style={s.mockActionOutline}>
            <Text style={s.mockActionOutlineText}>Message</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── Screen 4: Language ───────────────────────────────────────────────────────

function LanguageScreen({ selected, onSelect }: { selected: Language; onSelect: (l: Language) => void }) {
  const langs: { id: Language; label: string }[] = [
    { id: "arabic",  label: "Arabic"  },
    { id: "english", label: "English" },
    { id: "french",  label: "French"  },
  ];

  return (
    <View style={[s.screen, s.centeredScreen]}>
      {/* Top gradient circle icon */}
      <LinearGradient colors={C.grad} style={s.topCircle} start={{ x: 0.15, y: 0 }} end={{ x: 1, y: 1 }}>
        <Text style={s.topCircleEmoji}>🌐</Text>
      </LinearGradient>

      <Text style={[s.introTitle, { textAlign: "center", marginTop: 20, marginBottom: 6 }]}>
        Choose Your{"\n"}Language
      </Text>
      <Text style={[s.body, { textAlign: "center", marginBottom: 28 }]}>
        Personalize your experience
      </Text>

      <View style={s.listGap}>
        {langs.map((l) => {
          const sel = selected === l.id;
          return (
            <Pressable
              key={l.id}
              testID={`lang-${l.id}`}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelect(l.id); }}
              style={({ pressed }) => [s.langRow, sel && s.langRowSel, pressed && { opacity: 0.85 }]}
            >
              <View style={s.langFlag}>
                <FlagForLang lang={l.id} width={32} height={22} />
              </View>
              <Text style={[s.langLabel, sel && { color: C.purple, fontFamily: "Inter_600SemiBold" }]}>
                {l.label}
              </Text>
              <View style={[s.radio, sel && s.radioSel]}>
                {sel && <Feather name="check" size={11} color="#FFF" />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ─── Screen 5: Account Type ───────────────────────────────────────────────────

function AccountScreen({ selected, onSelect }: { selected: AccountType | null; onSelect: (t: AccountType) => void }) {
  const types: { id: AccountType; icon: keyof typeof Feather.glyphMap; label: string }[] = [
    { id: "personal", icon: "user",      label: "Personal" },
    { id: "company",  icon: "briefcase", label: "Company"  },
  ];

  return (
    <View style={[s.screen, s.centeredScreen]}>
      <LinearGradient colors={C.grad} style={s.topCircle} start={{ x: 0.15, y: 0 }} end={{ x: 1, y: 1 }}>
        <Feather name="users" size={28} color="#FFF" />
      </LinearGradient>

      <Text style={[s.introTitle, { textAlign: "center", marginTop: 20, marginBottom: 6 }]}>
        Choose Your{"\n"}Account Type
      </Text>
      <Text style={[s.body, { textAlign: "center", marginBottom: 32 }]}>
        Personalize your experience
      </Text>

      <View style={s.accountRow}>
        {types.map((t) => {
          const sel = selected === t.id;
          return (
            <Pressable
              key={t.id}
              testID={`account-${t.id}`}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onSelect(t.id); }}
              style={({ pressed }) => [
                s.accountCard,
                sel && s.accountCardSel,
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
              ]}
            >
              {sel && (
                <View style={s.accountCheck}>
                  <Feather name="check" size={10} color="#FFF" />
                </View>
              )}
              <LinearGradient
                colors={sel ? C.grad : (["rgba(83,52,254,0.08)", "rgba(83,52,254,0.05)"] as const)}
                style={s.accountIconCircle}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Feather name={t.icon} size={26} color={sel ? "#FFFFFF" : C.purple} />
              </LinearGradient>
              <Text style={[s.accountLabel, sel && { color: C.purple }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("english");
  const [selectedAccount, setSelectedAccount] = useState<AccountType | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 20 : insets.bottom;
  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const btnLabel =
    stepIndex === 3 ? "Confirm & Continue" :
    isLast ? "Let's Go" : "Continue";

  const canGo = step !== "account" || selectedAccount !== null;

  const transition = (dir: "forward" | "back", cb: () => void) => {
    const out = dir === "forward" ? -width * 0.35 : width * 0.35;
    const inn = dir === "forward" ?  width * 0.35 : -width * 0.35;
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: out, duration: 170, useNativeDriver: true }),
    ]).start(() => {
      slideAnim.setValue(inn);
      cb();
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 190, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, damping: 20, stiffness: 190, useNativeDriver: true }),
      ]).start();
    });
  };

  const goPrev = () => {
    if (stepIndex === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    transition("back", () => setStepIndex((i) => i - 1));
  };

  const goNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isLast) { await finish(); return; }
    transition("forward", () => setStepIndex((i) => i + 1));
  };

  const skip = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await finish();
  };

  const finish = async () => {
    await AsyncStorage.multiSet([
      [STORAGE_KEYS.ONBOARDING_DONE, "true"],
      [STORAGE_KEYS.LANGUAGE, selectedLanguage],
      [ONBOARDING_ACCOUNT_TYPE_KEY, selectedAccount ?? "personal"],
    ]);
    router.replace("/(auth)/login");
  };

  return (
    <View style={[s.root, { paddingTop: topPad }]}>
      {/* Layered background */}
      <LinearGradient
        colors={["#EAE4FF", "#F5F2FF", "#FFF0FD", "#FFFFFF"]}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Purple blob top-left */}
      <View style={s.blobPurple} />
      {/* Pink blob bottom-right */}
      <View style={s.blobPink} />

      {/* Top bar: back (steps 2-5) + Skip */}
      <View style={s.topBar}>
        {stepIndex > 0 ? (
          <Pressable onPress={goPrev} style={s.backBtn} testID="onboarding-back">
            <View style={s.backCircle}>
              <Feather name="chevron-left" size={20} color={C.purple} />
            </View>
          </Pressable>
        ) : (
          <View style={{ width: 44 }} />
        )}
        <View style={{ flex: 1 }} />
        <Pressable testID="onboarding-skip" onPress={skip} style={s.skipBtn}>
          <Text style={s.skipText}>Skip</Text>
        </Pressable>
      </View>

      {/* Content area */}
      <Animated.View
        style={[s.content, { opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}
      >
        {step === "intro"    && <IntroScreen />}
        {step === "value"    && <ValueScreen />}
        {step === "concept"  && <ConceptScreen />}
        {step === "language" && <LanguageScreen selected={selectedLanguage} onSelect={setSelectedLanguage} />}
        {step === "account"  && <AccountScreen selected={selectedAccount} onSelect={setSelectedAccount} />}
      </Animated.View>

      {/* Footer: dots + button */}
      <View style={[s.footer, { paddingBottom: Math.max(botPad + 20, 32) }]}>
        <View style={s.dotsRow}>
          <ProgressDots total={STEPS.length} current={stepIndex} />
        </View>
        <GradientButton label={btnLabel} onPress={goNext} disabled={!canGo} />
      </View>
    </View>
  );
}

// ─── Main Styles ──────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },

  blobPurple: {
    position: "absolute",
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: width * 0.45,
    backgroundColor: "rgba(83,52,254,0.14)",
    top: -width * 0.45,
    left: -width * 0.3,
  },
  blobPink: {
    position: "absolute",
    width: width * 0.75,
    height: width * 0.75,
    borderRadius: width * 0.375,
    backgroundColor: "rgba(245,48,255,0.1)",
    bottom: -width * 0.28,
    right: -width * 0.25,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 0,
  },
  backBtn: { paddingVertical: 4 },
  backCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(83,52,254,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  skipBtn: { paddingVertical: 8, paddingHorizontal: 4 },
  skipText: { fontSize: 15, fontFamily: "Inter_500Medium", color: C.body },

  content: { flex: 1 },

  footer: {
    paddingHorizontal: 24,
    paddingTop: 20,
    gap: 20,
  },
  dotsRow: {
    alignItems: "center",
    width: "100%",
  },

  // Shared across screens
  screen: { flex: 1, paddingHorizontal: 24 },
  centeredScreen: { alignItems: "center" },

  introTitle: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    lineHeight: 40,
    letterSpacing: -0.6,
    color: C.title,
    marginBottom: 10,
  },
  titleDark: { color: C.title },
  body: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.body,
    lineHeight: 21,
  },

  // ─── Screen 1 ──────────────────────────────────
  introIllustration: {
    height: height * 0.28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    position: "relative",
  },
  introCenterIcon: {
    width: 104,
    height: 104,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.38,
    shadowRadius: 24,
    elevation: 14,
  },
  chipRecordTopLeft:      { position: "absolute", top: 0,    left: 0  },
  chipTrendingTopRight:   { position: "absolute", top: 0,    right: 0 },
  chipVideoProfileMidRight:{ position: "absolute", top: "42%",right: 0 },
  chipGetHiredBotLeft:    { position: "absolute", bottom: 0, left: 0  },

  introCopy: {
    alignItems: "center",
    paddingTop: 24,
    paddingBottom: 8,
  },
  sparkleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  sparkle: { fontSize: 13, color: C.purple },
  sparkleText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.purple,
  },

  // ─── Screen 2 ──────────────────────────────────
  workhotsRow: {
    alignItems: "flex-end",
    marginTop: 4,
    marginBottom: 18,
  },
  valueCopy: { marginBottom: 18 },
  valueTitle: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    lineHeight: 38,
    letterSpacing: -0.5,
    color: C.title,
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  cards: { gap: 12 },

  // ─── Screen 3 ──────────────────────────────────
  conceptCopy: { alignItems: "center", paddingTop: 8, marginBottom: 18 },
  conceptBadgeWrap: { alignSelf: "center", marginBottom: 18 },

  mockCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    gap: 12,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.07)",
    marginHorizontal: 4,
  },
  mockHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  mockAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  mockLine: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(83,52,254,0.15)",
    width: "75%",
  },
  mockNewBadge: {
    backgroundColor: "rgba(83,52,254,0.1)",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  mockNewText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.purple },
  mockThumbs: { flexDirection: "row", gap: 8 },
  mockThumb: {
    flex: 1,
    height: 54,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  mockActions: { flexDirection: "row", gap: 8 },
  mockActionFill: {
    flex: 1,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  mockActionFillText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  mockActionOutline: {
    flex: 1,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(83,52,254,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  mockActionOutlineText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.purple },

  // ─── Screen 4 ──────────────────────────────────
  topCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 20,
    elevation: 10,
  },
  topCircleEmoji: { fontSize: 36 },
  listGap: { gap: 12, width: "100%" },
  langRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.1)",
    paddingVertical: 15,
    paddingHorizontal: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    width: "100%",
  },
  langRowSel: {
    borderColor: C.purple,
    backgroundColor: "rgba(83,52,254,0.04)",
  },
  langFlag: {
    borderRadius: 4,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  langLabel: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: C.title,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "rgba(83,52,254,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSel: { backgroundColor: C.purple, borderColor: C.purple },

  // ─── Screen 5 ──────────────────────────────────
  accountRow: { flexDirection: "row", gap: 14, width: "100%" },
  accountCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.1)",
    paddingVertical: 28,
    paddingHorizontal: 12,
    alignItems: "center",
    gap: 14,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  accountCardSel: {
    borderColor: C.purple,
    backgroundColor: "rgba(83,52,254,0.03)",
    shadowColor: C.purple,
    shadowOpacity: 0.14,
  },
  accountIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  accountLabel: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: C.body,
    textAlign: "center",
  },
  accountCheck: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 8,
    backgroundColor: C.purple,
    alignItems: "center",
    justifyContent: "center",
  },
});
