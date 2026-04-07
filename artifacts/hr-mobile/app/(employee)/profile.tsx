import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

/* ── Constants ────────────────────────────────────────────────── */
const TAB_BAR_H = Platform.OS === "web" ? 84 : 60;
const BRAND: [string, string] = ["#5334FE", "#F530FF"];
// eslint-disable-next-line @typescript-eslint/no-require-imports
const DEMO_AVATAR = require("../../assets/images/profile-amel.png");

/* Light theme tokens matching Figma */
const BG      = "#F0F2FA";
const CARD    = "#FFFFFF";
const TEXT1   = "#1A1535";
const TEXT2   = "#7A7A9A";
const TEXT3   = "#A0A0BC";
const BORDER  = "#EAEAF2";
const PURPLE  = "#5334FE";
const GREEN   = "#27AE60";

/* Storage keys */
const EXP_KEY   = "@hirereel_experience";
const EDU_KEY   = "@hirereel_education";

/* ── Types ────────────────────────────────────────────────────── */
export type Experience = {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  currentJob: boolean;
  description: string;
};

export type Education = {
  id: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  currentlyStudying: boolean;
  description: string;
};

/* ── Mock data ────────────────────────────────────────────────── */
const STATS = [
  { label: "Followers", value: "258" },
  { label: "Following", value: "535" },
  { label: "View",      value: "754" },
];

type Workshot = {
  id: string;
  title: string;
  duration: string;
  views: number;
  isVideo: boolean;
  colors: [string, string];
};

const MOCK_WORKSHOTS: Workshot[] = [
  { id: "1", title: "UI Design Process", duration: "1:24", views: 1280, isVideo: true,  colors: ["#5334FE", "#7B5FFF"] },
  { id: "2", title: "Figma Workflow",     duration: "0:58", views:  892, isVideo: true,  colors: ["#F530FF", "#9B59B6"] },
  { id: "3", title: "App Redesign",       duration: "2:12", views: 2100, isVideo: true,  colors: ["#11998E", "#38EF7D"] },
  { id: "4", title: "UX Research",        duration: "1:05", views:  554, isVideo: false, colors: ["#FF6B6B", "#FF8E53"] },
];

type Tab = "about" | "workshots" | "information";
const TABS: { key: Tab; label: string }[] = [
  { key: "about",       label: "About" },
  { key: "workshots",   label: "WorkShots" },
  { key: "information", label: "Information" },
];

/* ── Availability Pill ────────────────────────────────────────── */
function AvailabilityPill() {
  return (
    <View style={pill.wrap}>
      <View style={pill.dot} />
      <Text style={pill.text}>Available to hire</Text>
    </View>
  );
}
const pill = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "rgba(39,174,96,0.35)",
    backgroundColor: "rgba(39,174,96,0.07)",
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: GREEN,
  },
  text: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: GREEN,
  },
});

/* ── Tab Bar ──────────────────────────────────────────────────── */
function ProfileTabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  const T = useHireReelTheme();
  return (
    <View style={[tb.container, { backgroundColor: T.card }]}>
      {TABS.map((t) => {
        const isActive = active === t.key;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            style={tb.item}
            testID={`tab-${t.key}`}
          >
            {isActive ? (
              <LinearGradient
                colors={BRAND}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            ) : null}
            <Text style={[tb.label, { color: T.text2 }, isActive && tb.labelActive]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const tb = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  item: {
    flex: 1,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: TEXT2,
    zIndex: 1,
  },
  labelActive: {
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    zIndex: 1,
  },
});

/* ── Info Section Card ────────────────────────────────────────── */
function InfoSection({
  title,
  iconName,
  iconColor = PURPLE,
  onAdd,
  addLabel = "Add",
  children,
  isEmpty,
  emptyMsg,
}: {
  title: string;
  iconName: React.ComponentProps<typeof Feather>["name"];
  iconColor?: string;
  onAdd?: () => void;
  addLabel?: string;
  children?: React.ReactNode;
  isEmpty?: boolean;
  emptyMsg?: string;
}) {
  const T = useHireReelTheme();
  const [open, setOpen] = useState(true);
  return (
    <View style={[inf.card, { backgroundColor: T.card }]}>
      {/* Header */}
      <View style={inf.header}>
        <View style={[inf.iconWrap, { backgroundColor: `${iconColor}1A` }]}>
          <Feather name={iconName} size={16} color={iconColor} />
        </View>
        <Text style={[inf.title, { color: T.text1 }]}>{title}</Text>
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => setOpen((o) => !o)} hitSlop={8}>
          <View style={[inf.collapseBtn, { backgroundColor: T.isDark ? "rgba(255,255,255,0.07)" : "#F5F5FA" }]}>
            <Feather name={open ? "chevron-up" : "chevron-down"} size={16} color={T.text2} />
          </View>
        </Pressable>
      </View>

      {open && (
        <>
          {onAdd && (
            <Pressable onPress={onAdd} style={inf.addRow}>
              <Text style={inf.addText}>{addLabel}</Text>
              <Feather name="plus" size={14} color={PURPLE} />
            </Pressable>
          )}
          {onAdd && <View style={[inf.sep, { backgroundColor: T.border }]} />}
          {isEmpty ? (
            <View style={inf.empty}>
              <Text style={[inf.emptyText, { color: T.text3 }]}>{emptyMsg ?? "Nothing added yet"}</Text>
            </View>
          ) : (
            children
          )}
        </>
      )}
    </View>
  );
}

/* ── Experience Item ──────────────────────────────────────────── */
function ExperienceItem({ item, isLast }: { item: Experience; isLast: boolean }) {
  const T = useHireReelTheme();
  const dateRange = item.currentJob
    ? `${item.startDate || "Start"} - Present`
    : `${item.startDate || "Start"} - ${item.endDate || "End"}`;

  return (
    <View style={timeline.row}>
      <View style={timeline.dotCol}>
        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={timeline.dot} />
        {!isLast && <View style={[timeline.line, { backgroundColor: T.isDark ? "rgba(83,52,254,0.3)" : "#E0DCFF" }]} />}
      </View>
      <View style={timeline.content}>
        <Text style={[timeline.dateRange, { color: T.text2 }]}>{dateRange}</Text>
        <View style={timeline.titleRow}>
          <Text style={[timeline.titleText, { color: T.text1 }]} numberOfLines={1}>{item.jobTitle}</Text>
          <Text style={timeline.editBtn}>Edit ✏</Text>
        </View>
        {!!item.company && (
          <Text style={[timeline.subtitle, { color: T.text2 }]} numberOfLines={1}>
            {item.company}{item.location ? ` • ${item.location}` : ""}
          </Text>
        )}
        {!!item.description && (
          <Text style={[timeline.desc, { color: T.text2 }]} numberOfLines={4}>{item.description}</Text>
        )}
        {!isLast && <View style={timeline.spacer} />}
      </View>
    </View>
  );
}

/* ── Education Item ───────────────────────────────────────────── */
function EducationItem({ item, isLast }: { item: Education; isLast: boolean }) {
  const T = useHireReelTheme();
  const dateRange = item.currentlyStudying
    ? `${item.startDate || "Start"} - Present`
    : `${item.startDate || "Start"} - ${item.endDate || "End"}`;

  return (
    <View style={timeline.row}>
      <View style={timeline.dotCol}>
        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={timeline.dot} />
        {!isLast && <View style={[timeline.line, { backgroundColor: T.isDark ? "rgba(83,52,254,0.3)" : "#E0DCFF" }]} />}
      </View>
      <View style={timeline.content}>
        <Text style={[timeline.dateRange, { color: T.text2 }]}>{dateRange}</Text>
        <View style={timeline.titleRow}>
          <Text style={[timeline.titleText, { color: T.text1 }]} numberOfLines={1}>{item.school}</Text>
          <Text style={timeline.editBtn}>Edit ✏</Text>
        </View>
        {!!item.degree && (
          <Text style={[timeline.subtitle, { color: T.text2 }]}>
            {item.degree}{item.fieldOfStudy ? ` • ${item.fieldOfStudy}` : ""}
          </Text>
        )}
        {!!item.description && (
          <Text style={[timeline.desc, { color: T.text2 }]} numberOfLines={3}>{item.description}</Text>
        )}
        {!isLast && <View style={timeline.spacer} />}
      </View>
    </View>
  );
}

const timeline = StyleSheet.create({
  row: {
    flexDirection: "row",
    paddingHorizontal: 16,
  },
  dotCol: {
    width: 20,
    alignItems: "center",
    paddingTop: 4,
    marginRight: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: "#E0DCFF",
    marginTop: 4,
    marginBottom: 0,
    borderRadius: 1,
  },
  content: {
    flex: 1,
    paddingBottom: 16,
  },
  dateRange: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: TEXT2,
    marginBottom: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  titleText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
    flex: 1,
    marginRight: 8,
  },
  editBtn: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: PURPLE,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: TEXT2,
    marginBottom: 4,
  },
  desc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: TEXT2,
    lineHeight: 18,
    marginTop: 4,
  },
  spacer: {
    height: 8,
  },
});

const inf = StyleSheet.create({
  card: {
    backgroundColor: CARD,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
  },
  collapseBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#F5F5FA",
    alignItems: "center",
    justifyContent: "center",
  },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  addText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: PURPLE,
  },
  sep: {
    height: 1,
    backgroundColor: BORDER,
    marginHorizontal: 0,
    marginBottom: 16,
  },
  empty: {
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: TEXT3,
    textAlign: "center",
  },
});

/* ── Skill chip ───────────────────────────────────────────────── */
function SkillChip({ label }: { label: string }) {
  return (
    <View style={sk.chip}>
      <Text style={sk.text}>{label}</Text>
    </View>
  );
}
const sk = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(83,52,254,0.08)",
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.18)",
  },
  text: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: PURPLE,
  },
});

/* ════════════════════════════════════════════════════════════════
   MAIN SCREEN
════════════════════════════════════════════════════════════════ */
export default function EmployeeProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const T = useHireReelTheme();
  const [activeTab, setActiveTab] = useState<Tab>("about");
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);

  const { width: winW } = useWindowDimensions();
  const contentW = Math.min(winW, 480);
  const gridGap = 10;
  const gridCol = 2;
  const cardW = (contentW - 32 - gridGap) / gridCol;

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 0 : insets.bottom;

  const displayName   = user?.fullName  || "Amel Yahyaoui";
  const displayTitle  = user?.headline  || "Senior UX/UI Designer";
  const displayBio    = user?.bio       ||
    "Passionate UX/UI designer based in Tunis with 6+ years of experience crafting intuitive digital products for startups and enterprise. Specialised in design systems, user research, and mobile-first experiences.";
  const displayLoc    = user?.location  || "Tunis, Tunisia";
  const displaySkills = user?.skills    ?? [];

  /* Reload experience & education on screen focus */
  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        try {
          const [expRaw, eduRaw] = await Promise.all([
            AsyncStorage.getItem(EXP_KEY),
            AsyncStorage.getItem(EDU_KEY),
          ]);
          if (expRaw) setExperience(JSON.parse(expRaw));
          if (eduRaw) setEducation(JSON.parse(eduRaw));
        } catch {}
      };
      load();
    }, [])
  );

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try { await signOut(); router.replace("/(auth)/login"); }
          catch { Alert.alert("Error", "Failed to sign out."); }
        },
      },
    ]);
  };

  const renderWorkshot = ({ item }: { item: Workshot }) => (
    <Pressable
      style={[ws.card, { width: cardW, height: Math.round(cardW * 1.38) }]}
      onPress={() => {}}
      onLongPress={() => {}}
    >
      {/* Gradient thumbnail placeholder */}
      <LinearGradient
        colors={item.colors}
        style={[StyleSheet.absoluteFill, { borderRadius: 16 }]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
      />

      {/* Subtle dark vignette at bottom */}
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.55)"]}
        style={ws.vignette}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Video indicator — top right */}
      {item.isVideo && (
        <View style={ws.videoBadge}>
          <Feather name="video" size={10} color="#FFFFFF" />
        </View>
      )}

      {/* Bottom row: duration + views */}
      <View style={ws.bottomRow}>
        <View style={ws.durationBadge}>
          <Text style={ws.durationText}>{item.duration}</Text>
        </View>
        <View style={ws.viewsRow}>
          <Feather name="eye" size={10} color="rgba(255,255,255,0.85)" />
          <Text style={ws.viewsText}>
            {item.views >= 1000 ? `${(item.views / 1000).toFixed(1)}k` : item.views}
          </Text>
        </View>
      </View>
    </Pressable>
  );

  const nameInitial = displayName.charAt(0).toUpperCase();

  return (
    <View style={[s.root, { backgroundColor: T.bg }]}>
      {/* Background */}
      <LinearGradient
        colors={T.isDark ? ["#0A0F2E", "#080B1A", "#0A0F2E"] : ["#ECEEf9", "#F4F5FB", BG]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: TAB_BAR_H + botPad + 24 }}
      >
        {/* ── AVATAR HERO ───────────────────────────────────────── */}
        <View style={[s.hero, { paddingTop: topPad + 20 }]}>
          {/* Glow halo behind avatar */}
          <View style={s.avatarGlow}>
            <LinearGradient
              colors={BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.avatarRing}
            >
              {/* Gap ring — adapts to theme bg */}
              <View style={[s.avatarGap, { backgroundColor: T.bg }]}>
                {/* Profile photo fills the inner circle */}
                <Image
                  source={user?.avatarUrl ? { uri: user.avatarUrl } : DEMO_AVATAR}
                  style={{ width: "100%", height: "100%", borderRadius: 52 }}
                  resizeMode="cover"
                />
              </View>
            </LinearGradient>
          </View>

          <Text style={[s.name, { color: T.text1 }]}>{displayName}</Text>
          <Text style={[s.title, { color: T.text2 }]}>{displayTitle}</Text>

          {!!displayLoc && (
            <View style={s.locRow}>
              <Feather name="map-pin" size={12} color={T.text2} />
              <Text style={[s.locText, { color: T.text2 }]}>{displayLoc}</Text>
            </View>
          )}

          <AvailabilityPill />
        </View>

        {/* ── ACTION ROW (Edit + Settings) ───────────────────────── */}
        <View style={s.actionRow}>
          <Pressable
            style={({ pressed }) => [s.editBtn, { backgroundColor: T.card, borderColor: T.border }, pressed && { opacity: 0.8 }]}
            onPress={() => router.push("/edit-profile")}
            testID="edit-profile-btn"
          >
            <Text style={[s.editBtnText, { color: T.text1 }]}>Edit</Text>
            <Feather name="edit-2" size={14} color={T.text1} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [s.settingsBtn, { backgroundColor: T.card, borderColor: T.border }, pressed && { opacity: 0.75 }]}
            onPress={() => router.push("/settings")}
            testID="settings-btn"
          >
            <Feather name="settings" size={18} color={T.text1} />
          </Pressable>
        </View>

        {/* ── STATS ROW ─────────────────────────────────────────── */}
        <View style={[s.statsRow, { backgroundColor: T.card }]}>
          {STATS.map((st, i) => (
            <React.Fragment key={st.label}>
              {i > 0 && <View style={[s.statsDivider, { backgroundColor: T.border }]} />}
              <View style={s.statItem}>
                <Text style={[s.statValue, { color: T.text1 }]}>{st.value}</Text>
                <Text style={[s.statLabel, { color: T.text2 }]}>{st.label}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        {/* ── TAB BAR ───────────────────────────────────────────── */}
        <View style={s.tabWrap}>
          <ProfileTabBar active={activeTab} onChange={setActiveTab} />
        </View>

        {/* ── TAB CONTENT ───────────────────────────────────────── */}

        {/* ABOUT TAB */}
        {activeTab === "about" && (
          <View style={s.tabContent}>
            <View style={[s.aboutCard, { backgroundColor: T.card }]}>
              <View style={s.aboutCardAccent} />
              <View style={s.aboutCardBody}>
                <Text style={[s.aboutTitle, { color: T.text1 }]}>About</Text>
                <Text style={[s.aboutBio, { color: T.text2 }]}>{displayBio}</Text>
              </View>
            </View>

            {displaySkills.length > 0 && (
              <View style={[s.skillsCard, { backgroundColor: T.card }]}>
                <Text style={[s.skillsTitle, { color: T.text1 }]}>Skills</Text>
                <View style={s.skillsWrap}>
                  {displaySkills.map((sk) => (
                    <SkillChip key={sk} label={sk} />
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {/* WORKSHOTS TAB */}
        {activeTab === "workshots" && (
          <View style={ws.tabRoot}>

            {/* Header row */}
            <View style={ws.header}>
              <Text style={[ws.headerTitle, { color: T.text1 }]}>
                WorkShots
                {MOCK_WORKSHOTS.length > 0 && (
                  <Text style={[ws.headerCount, { color: T.text2 }]}> ({MOCK_WORKSHOTS.length})</Text>
                )}
              </Text>
              <Pressable
                style={ws.addBtn}
                onPress={() => {}}
              >
                <LinearGradient
                  colors={BRAND}
                  style={ws.addBtnGrad}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Feather name="plus" size={15} color="#FFFFFF" />
                  <Text style={ws.addBtnText}>Add</Text>
                </LinearGradient>
              </Pressable>
            </View>

            {MOCK_WORKSHOTS.length === 0 ? (
              /* ── Empty state ───────────────────────────────────── */
              <View style={ws.emptyWrap}>
                {/* Glow ring */}
                <View style={ws.emptyGlow}>
                  <LinearGradient
                    colors={["#EDE9FF", "#F5EEFF"]}
                    style={ws.emptyIconRing}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <LinearGradient
                      colors={BRAND}
                      style={ws.emptyIconInner}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Feather name="film" size={30} color="#FFFFFF" />
                    </LinearGradient>
                  </LinearGradient>
                </View>

                <Text style={[ws.emptyTitle, { color: T.text1 }]}>No WorkShots Yet</Text>
                <Text style={[ws.emptySubtitle, { color: T.text2 }]}>
                  Share your best work — post videos showcasing{"\n"}
                  your skills and attract top employers
                </Text>

                <Pressable onPress={() => {}} style={ws.emptyCta}>
                  <LinearGradient
                    colors={BRAND}
                    style={ws.emptyCtaGrad}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Feather name="plus-circle" size={16} color="#FFFFFF" />
                    <Text style={ws.emptyCtaText}>Add WorkShot</Text>
                  </LinearGradient>
                </Pressable>

                <Pressable onPress={() => {}} style={ws.emptyShare}>
                  <Text style={ws.emptyShareText}>Share WorkShot</Text>
                </Pressable>
              </View>
            ) : (
              /* ── Grid ──────────────────────────────────────────── */
              <FlatList
                data={MOCK_WORKSHOTS}
                keyExtractor={(item) => item.id}
                numColumns={gridCol}
                scrollEnabled={false}
                columnWrapperStyle={ws.gridRow}
                contentContainerStyle={ws.gridContainer}
                renderItem={renderWorkshot}
              />
            )}
          </View>
        )}

        {/* INFORMATION TAB */}
        {activeTab === "information" && (
          <View style={[s.tabContent, { gap: 16 }]}>
            {/* Experience */}
            <InfoSection
              title="Experience"
              iconName="briefcase"
              iconColor={PURPLE}
              onAdd={() => router.push("/add-experience")}
              addLabel="Add Experience +"
              isEmpty={experience.length === 0}
              emptyMsg="Add your work experience to build a stronger profile"
            >
              {experience.map((exp, i) => (
                <ExperienceItem
                  key={exp.id}
                  item={exp}
                  isLast={i === experience.length - 1}
                />
              ))}
            </InfoSection>

            {/* Education */}
            <InfoSection
              title="Education"
              iconName="book"
              iconColor="#11998E"
              onAdd={() => router.push("/add-education")}
              addLabel="Add Education +"
              isEmpty={education.length === 0}
              emptyMsg="Add your education history"
            >
              {education.map((edu, i) => (
                <EducationItem
                  key={edu.id}
                  item={edu}
                  isLast={i === education.length - 1}
                />
              ))}
            </InfoSection>

            {/* Skills */}
            <InfoSection
              title="Skills & Certifications"
              iconName="zap"
              iconColor="#F530FF"
              onAdd={() => router.push("/add-skill")}
              addLabel="Add Skill +"
              isEmpty={displaySkills.length === 0}
              emptyMsg="Add your skills and certifications"
            >
              <View style={s.skillsInner}>
                {displaySkills.map((sk) => (
                  <SkillChip key={sk} label={sk} />
                ))}
              </View>
            </InfoSection>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

/* ── Workshot styles ──────────────────────────────────────────── */
const ws = StyleSheet.create({
  /* Tab root — sets consistent horizontal padding */
  tabRoot: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: TEXT1,
    letterSpacing: 0.1,
  },
  headerCount: {
    fontSize: 14,
    fontWeight: "500",
    color: TEXT2,
  },
  addBtn: {
    borderRadius: 20,
    overflow: "hidden",
  },
  addBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  /* Grid container */
  gridContainer: {
    gap: 10,
  },
  gridRow: {
    gap: 10,
  },

  /* Card */
  card: {
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#E8E8F0",
    ...Platform.select({
      ios: {
        shadowColor: "#5334FE",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
      },
      android: { elevation: 6 },
      web: {
        shadowColor: "#5334FE",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
      },
    }),
  },
  vignette: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "50%",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  videoBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.38)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomRow: {
    position: "absolute",
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  durationBadge: {
    backgroundColor: "rgba(0,0,0,0.42)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  viewsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  viewsText: {
    fontSize: 11,
    fontWeight: "500",
    color: "rgba(255,255,255,0.85)",
  },

  /* Empty state */
  emptyWrap: {
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  emptyGlow: {
    marginBottom: 22,
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
    borderRadius: 44,
  },
  emptyIconRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    padding: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyIconInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: TEXT1,
    marginBottom: 10,
    letterSpacing: 0.1,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: TEXT2,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 28,
  },
  emptyCta: {
    borderRadius: 28,
    overflow: "hidden",
    width: "80%",
    marginBottom: 12,
  },
  emptyCtaGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 28,
  },
  emptyCtaText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  emptyShare: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  emptyShareText: {
    fontSize: 14,
    fontWeight: "600",
    color: PURPLE,
    textAlign: "center",
  },
});

/* ── Main styles ──────────────────────────────────────────────── */
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  /* Hero */
  hero: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  /* Avatar */
  avatarGlow: {
    marginBottom: 16,
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 24,
    elevation: 14,
    borderRadius: 62,
  },
  avatarRing: {
    width: 116,
    height: 116,
    borderRadius: 58,
    padding: 3,
  },
  avatarGap: {
    flex: 1,
    borderRadius: 55,
    padding: 3,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  avatarInner: {
    flex: 1,
    borderRadius: 52,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 40,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },

  name: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
    textAlign: "center",
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: TEXT2,
    textAlign: "center",
    marginBottom: 6,
  },
  locRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: TEXT2,
  },

  /* Action row */
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 20,
    gap: 10,
  },
  editBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 24,
    backgroundColor: CARD,
    borderWidth: 1.5,
    borderColor: BORDER,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  editBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: TEXT1,
  },
  settingsBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: CARD,
    borderWidth: 1.5,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  /* Stats */
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: CARD,
    borderRadius: 18,
    paddingVertical: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: TEXT2,
    marginTop: 2,
  },
  statsDivider: {
    width: 1,
    height: 36,
    backgroundColor: BORDER,
  },

  /* Tab bar */
  tabWrap: {
    marginHorizontal: 16,
    marginBottom: 16,
  },

  /* Tab content */
  tabContent: {
    paddingHorizontal: 16,
    gap: 12,
  },

  /* About card */
  aboutCard: {
    flexDirection: "row",
    backgroundColor: CARD,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  aboutCardAccent: {
    width: 4,
    backgroundColor: PURPLE,
  },
  aboutCardBody: {
    flex: 1,
    padding: 16,
    gap: 10,
  },
  aboutTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
  },
  aboutBio: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: TEXT2,
    lineHeight: 21,
  },

  /* Skills card */
  skillsCard: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  skillsTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
  },
  skillsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillsInner: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
