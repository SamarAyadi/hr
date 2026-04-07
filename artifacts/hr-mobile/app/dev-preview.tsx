/**
 * DEV PREVIEW NAVIGATOR — development only, not part of production flow.
 * Gives quick access to every screen and simulates auth/profile states.
 */
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import type { UserProfile } from "@/context/AuthContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG   = "#09081F";
const CARD = "rgba(255,255,255,0.05)";

/* ── Mock users ─────────────────────────────────────────────── */
const MOCK_EMPLOYEE: UserProfile = {
  id: "dev_employee_001",
  email: "amel.yahyaoui@hirereel.dev",
  role: "employee",
  fullName: "Amel Yahyaoui",
  headline: "Senior UX/UI Designer",
  bio: "Passionate UX/UI designer based in Tunis with 6+ years of experience crafting intuitive digital products for startups and enterprise. Specialised in design systems, user research, and mobile-first experiences.",
  skills: ["UX Research", "UI Design", "Figma", "Design Systems", "Prototyping", "Mobile Design"],
  location: "Tunis, Tunisia",
  createdAt: new Date().toISOString(),
};

const MOCK_COMPANY: UserProfile = {
  id: "dev_company_001",
  email: "hire@techcorp.dev",
  role: "company",
  companyName: "TechCorp",
  industry: "Technology",
  description: "A leading technology company building the future of work. We ship fast, move deliberately, and care deeply about our people.",
  website: "https://techcorp.dev",
  location: "New York, NY",
  createdAt: new Date().toISOString(),
};

/* ── Types ──────────────────────────────────────────────────── */
interface ScreenItem {
  label: string;
  path: string;
  icon: keyof typeof Feather.glyphMap;
  note?: string;
}

interface Section {
  title: string;
  color: string;
  icon: keyof typeof Feather.glyphMap;
  items: ScreenItem[];
}

interface SimState {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  user: UserProfile | null;
  profileComplete: boolean;
  navigateTo: string;
}

/* ── Screen catalogue ───────────────────────────────────────── */
const SECTIONS: Section[] = [
  {
    title: "Onboarding",
    color: "#A594FF",
    icon: "star",
    items: [
      { label: "Onboarding Flow", path: "/onboarding", icon: "play-circle", note: "All 5 steps" },
    ],
  },
  {
    title: "Auth",
    color: "#F530FF",
    icon: "lock",
    items: [
      { label: "Login",            path: "/login",            icon: "log-in" },
      { label: "Sign Up",          path: "/signup",           icon: "user-plus" },
      { label: "Forgot Password",  path: "/forgot-password",  icon: "key" },
      { label: "OTP Verification", path: "/otp-verification", icon: "shield" },
      { label: "Auth Success",     path: "/auth-success",     icon: "check-circle" },
    ],
  },
  {
    title: "Profile Setup",
    color: "#38BDF8",
    icon: "user-check",
    items: [
      { label: "Employee Profile Setup", path: "/profile-setup/employee", icon: "user" },
      { label: "Company Profile Setup",  path: "/profile-setup/company",  icon: "briefcase" },
    ],
  },
  {
    title: "Employee",
    color: "#5334FE",
    icon: "user",
    items: [
      { label: "Employee Home",       path: "/(employee)",              icon: "play" },
      { label: "Discover",            path: "/(employee)/discover",     icon: "search" },
      { label: "Chats",               path: "/(employee)/chats",        icon: "message-circle" },
      { label: "Applied",             path: "/(employee)/applications", icon: "file-text" },
      { label: "Employee Profile",    path: "/(employee)/profile",      icon: "user" },
    ],
  },
  {
    title: "Company",
    color: "#F59E0B",
    icon: "briefcase",
    items: [
      { label: "Company Dashboard", path: "/(company)",          icon: "grid" },
      { label: "Talent",            path: "/(company)/talent",   icon: "users" },
      { label: "Jobs",              path: "/(company)/jobs",     icon: "briefcase" },
      { label: "Company Profile",   path: "/(company)/profile",  icon: "aperture" },
    ],
  },
  {
    title: "Profile & Edit",
    color: "#22C55E",
    icon: "edit-2",
    items: [
      { label: "Edit Profile",   path: "/edit-profile",   icon: "edit-2" },
      { label: "Add Skill",      path: "/add-skill",      icon: "zap" },
      { label: "Add Experience", path: "/add-experience", icon: "briefcase" },
      { label: "Add Education",  path: "/add-education",  icon: "book" },
    ],
  },
  {
    title: "Chat",
    color: "#EC4899",
    icon: "message-circle",
    items: [
      { label: "Chat Conversation", path: "/chat-conversation", icon: "message-square" },
    ],
  },
];

/* ── State simulator configs ────────────────────────────────── */
const SIM_STATES: SimState[] = [
  {
    label: "Employee\n(Full Profile)",
    icon: "user",
    user: MOCK_EMPLOYEE,
    profileComplete: true,
    navigateTo: "/(employee)",
  },
  {
    label: "Employee\n(No Profile)",
    icon: "user-x",
    user: { ...MOCK_EMPLOYEE, fullName: undefined, headline: undefined, bio: undefined, skills: [] },
    profileComplete: false,
    navigateTo: "/profile-setup/employee",
  },
  {
    label: "Company\n(Full Profile)",
    icon: "briefcase",
    user: MOCK_COMPANY,
    profileComplete: true,
    navigateTo: "/(company)",
  },
  {
    label: "Company\n(No Profile)",
    icon: "x-square",
    user: { ...MOCK_COMPANY, description: undefined, industry: undefined },
    profileComplete: false,
    navigateTo: "/profile-setup/company",
  },
  {
    label: "Signed\nOut",
    icon: "log-out",
    user: null,
    profileComplete: false,
    navigateTo: "/login",
  },
];

/* ── Sub-components ─────────────────────────────────────────── */
function SimCard({
  sim,
  active,
  onPress,
}: {
  sim: SimState;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.simCard,
        active && styles.simCardActive,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Feather name={sim.icon} size={18} color={active ? "#5334FE" : "rgba(255,255,255,0.5)"} />
      <Text style={[styles.simCardLabel, active && { color: "#A594FF" }]}>{sim.label}</Text>
      {active && (
        <View style={styles.simActiveDot} />
      )}
    </Pressable>
  );
}

function ScreenRow({ item, color }: { item: ScreenItem; color: string }) {
  const navigate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(item.path as any);
  };
  return (
    <Pressable
      onPress={navigate}
      style={({ pressed }) => [styles.screenRow, pressed && { opacity: 0.75, backgroundColor: "rgba(255,255,255,0.07)" }]}
    >
      <View style={[styles.screenIconBox, { backgroundColor: `${color}18` }]}>
        <Feather name={item.icon} size={15} color={color} />
      </View>
      <View style={styles.screenRowBody}>
        <Text style={styles.screenRowLabel}>{item.label}</Text>
        {item.note && <Text style={styles.screenRowNote}>{item.note}</Text>}
      </View>
      <Text style={styles.screenRowPath}>{item.path}</Text>
      <Feather name="chevron-right" size={14} color="rgba(255,255,255,0.2)" />
    </Pressable>
  );
}

function SectionBlock({ section }: { section: Section }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <View style={styles.sectionBlock}>
      <Pressable
        onPress={() => setCollapsed((c) => !c)}
        style={styles.sectionHeader}
      >
        <View style={[styles.sectionIconBox, { backgroundColor: `${section.color}20` }]}>
          <Feather name={section.icon} size={14} color={section.color} />
        </View>
        <Text style={[styles.sectionTitle, { color: section.color }]}>
          {section.title}
        </Text>
        <View style={styles.sectionCount}>
          <Text style={styles.sectionCountText}>{section.items.length}</Text>
        </View>
        <Feather
          name={collapsed ? "chevron-down" : "chevron-up"}
          size={14}
          color="rgba(255,255,255,0.3)"
        />
      </Pressable>
      {!collapsed && (
        <View style={styles.sectionItems}>
          {section.items.map((item) => (
            <ScreenRow key={item.path} item={item} color={section.color} />
          ))}
        </View>
      )}
    </View>
  );
}

/* ── Main screen ─────────────────────────────────────────────── */
export default function DevPreviewScreen() {
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, profileSetupComplete, devSetUser } = useAuth();
  const [activeSim, setActiveSim] = useState<number | null>(null);
  const [applying, setApplying] = useState(false);

  const topPad = Platform.OS === "web" ? 40 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const applySim = async (sim: SimState, index: number) => {
    if (applying) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setApplying(true);
    setActiveSim(index);
    await devSetUser(sim.user, sim.profileComplete);
    setApplying(false);
    router.push(sim.navigateTo as any);
  };

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["#0D0B2A", "#09081F"]}
        style={StyleSheet.absoluteFill}
      />
      {/* Glow blobs */}
      <View style={styles.blobPurple} />
      <View style={styles.blobPink} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 40 }]}
      >
        {/* ── Header ─────────────────────────────────────────── */}
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="x" size={20} color="rgba(255,255,255,0.7)" />
          </Pressable>
          <View style={styles.titleWrap}>
            <View style={styles.devBadge}>
              <Text style={styles.devBadgeText}>DEV</Text>
            </View>
            <Text style={styles.title}>Preview Navigator</Text>
          </View>
        </View>

        {/* ── Current auth state ──────────────────────────────── */}
        <View style={styles.statusBar}>
          <View style={[styles.statusDot, { backgroundColor: isAuthenticated ? "#22C55E" : "#EF4444" }]} />
          <Text style={styles.statusText}>
            {isAuthenticated
              ? `${user?.role === "company" ? "Company" : "Employee"} · ${user?.email ?? ""} · Profile ${profileSetupComplete ? "✓" : "✗"}`
              : "Not authenticated"}
          </Text>
        </View>

        {/* ── State simulator ─────────────────────────────────── */}
        <View style={styles.simSection}>
          <Text style={styles.simSectionLabel}>Simulate State</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.simScroll}
          >
            {SIM_STATES.map((sim, i) => (
              <SimCard
                key={sim.label}
                sim={sim}
                active={activeSim === i}
                onPress={() => applySim(sim, i)}
              />
            ))}
          </ScrollView>
          <Text style={styles.simHint}>Tap to apply state and navigate to that section</Text>
        </View>

        {/* ── Screen sections ─────────────────────────────────── */}
        <Text style={styles.screenCatalogueLabel}>Screen Catalogue</Text>
        {SECTIONS.map((section) => (
          <SectionBlock key={section.title} section={section} />
        ))}

        {/* ── Footer note ─────────────────────────────────────── */}
        <View style={styles.footer}>
          <Feather name="info" size={13} color="rgba(255,255,255,0.2)" />
          <Text style={styles.footerText}>
            This screen is only visible in development builds.
            It does not appear in production.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  blobPurple: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(83,52,254,0.1)",
    top: -80,
    right: -80,
  },
  blobPink: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(245,48,255,0.07)",
    bottom: 100,
    left: -60,
  },

  scroll: { paddingHorizontal: 16 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrap: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  devBadge: {
    backgroundColor: "#F59E0B",
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  devBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#000", letterSpacing: 1 },
  title: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#FFFFFF" },

  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: CARD,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.5)", flex: 1 },

  simSection: { marginBottom: 24 },
  simSectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.35)",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  simScroll: { gap: 10, paddingRight: 4, paddingBottom: 4 },
  simCard: {
    width: 90,
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 8,
    backgroundColor: CARD,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    gap: 8,
    position: "relative",
  },
  simCardActive: {
    backgroundColor: "rgba(83,52,254,0.12)",
    borderColor: "rgba(83,52,254,0.35)",
  },
  simActiveDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#5334FE",
  },
  simCardLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
    lineHeight: 16,
  },
  simHint: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.2)",
    marginTop: 8,
    fontStyle: "italic",
  },

  screenCatalogueLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.35)",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 10,
  },

  sectionBlock: {
    backgroundColor: CARD,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    marginBottom: 10,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
  },
  sectionIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  sectionCount: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 7,
  },
  sectionCountText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.5)" },

  sectionItems: { borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  screenRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.04)",
  },
  screenIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  screenRowBody: { flex: 1 },
  screenRowLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.85)",
  },
  screenRowNote: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.3)",
    marginTop: 1,
  },
  screenRowPath: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.2)",
    marginRight: 2,
  },

  footer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 24,
    padding: 16,
    backgroundColor: "rgba(255,255,255,0.02)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
  },
  footerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.2)",
    lineHeight: 18,
  },
});
