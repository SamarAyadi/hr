import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useSmartBack } from "@/hooks/useSmartBack";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

type Tab = "overview" | "details";
const TABS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "details", label: "Details" },
];

/* ── Detail Row ─────────────────────────────────────────────── */
function DetailRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
}) {
  const isEmpty = !value;
  return (
    <Pressable
      onPress={onPress}
      style={styles.detailRow}
      disabled={!onPress}
    >
      <View style={styles.detailIconWrap}>
        <LinearGradient
          colors={isEmpty ? (["#1E1B40", "#1E1B40"] as [string, string]) : BRAND}
          style={styles.detailIcon}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Feather name={icon} size={14} color={isEmpty ? "rgba(255,255,255,0.25)" : "#FFF"} />
        </LinearGradient>
      </View>
      <View style={styles.detailBody}>
        <Text style={styles.detailLabel}>{label}</Text>
        {isEmpty ? (
          <Text style={styles.detailEmpty}>Not provided · tap to edit</Text>
        ) : (
          <Text style={styles.detailValue} numberOfLines={2}>{value}</Text>
        )}
      </View>
      {onPress && (
        <Feather name="chevron-right" size={16} color="rgba(255,255,255,0.2)" />
      )}
    </Pressable>
  );
}

export default function CompanyProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const goBack = useSmartBack("/(company)");
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 70;

  const displayName    = user?.companyName  || "Your Company";
  const displayIndustry = user?.industry    || "";
  const displayDesc    = user?.description  || "";
  const displayWebsite = user?.website      || "";
  const displayLoc     = user?.location     || "";

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
            router.replace("/(auth)/login");
          } catch {
            Alert.alert("Error", "Failed to sign out. Please try again.");
          }
        },
      },
    ]);
  };

  const openWebsite = () => {
    if (!displayWebsite) return;
    const url = displayWebsite.startsWith("http") ? displayWebsite : `https://${displayWebsite}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: botPad + 40 }}
        stickyHeaderIndices={[1]}
      >
        {/* ── HEADER ──────────────────────────────────────────── */}
        <LinearGradient
          colors={["#0D0B2A", "#12103A", "#0A0F2E"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: topPad + 8 }]}
        >
          {/* Top bar */}
          <View style={styles.topBar}>
            <Pressable onPress={goBack} style={styles.iconBtn}>
              <Feather name="chevron-left" size={20} color="rgba(255,255,255,0.8)" />
            </Pressable>
            <View style={styles.topBarRight}>
              <Pressable
                style={styles.iconBtn}
                onPress={() => Share.share({ message: `Check out ${displayName} on HireReel!` })}
              >
                <Feather name="share-2" size={18} color="rgba(255,255,255,0.8)" />
              </Pressable>
              <Pressable
                style={styles.iconBtn}
                onPress={() => router.push("/edit-profile")}
                testID="edit-profile-btn"
              >
                <Feather name="edit-2" size={17} color="rgba(255,255,255,0.8)" />
              </Pressable>
            </View>
          </View>

          {/* Avatar + name row */}
          <View style={styles.avatarRow}>
            <View style={styles.avatarRingShadow}>
              <LinearGradient colors={BRAND} style={styles.avatarRing} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <View style={styles.avatarInner}>
                  <LinearGradient colors={["#3B2FA8", "#5334FE"]} style={styles.avatarGrad}>
                    <Text style={styles.avatarInitial}>
                      {displayName.charAt(0).toUpperCase()}
                    </Text>
                  </LinearGradient>
                </View>
              </LinearGradient>
            </View>

            <View style={styles.avatarInfo}>
              <Text style={styles.profileName}>{displayName}</Text>
              {displayIndustry ? (
                <View style={styles.industryPill}>
                  <Feather name="briefcase" size={11} color="#A594FF" />
                  <Text style={styles.industryPillText}>{displayIndustry}</Text>
                </View>
              ) : (
                <Pressable onPress={() => router.push("/edit-profile")}>
                  <Text style={styles.addInfoText}>Add industry →</Text>
                </Pressable>
              )}
              {displayLoc ? (
                <View style={styles.locationRow}>
                  <Feather name="map-pin" size={11} color="rgba(255,255,255,0.45)" />
                  <Text style={styles.locationText}>{displayLoc}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.actionCol}>
              <View style={styles.editBtnShadow}>
                <Pressable
                  style={styles.editBtnClip}
                  onPress={() => router.push("/edit-profile")}
                  testID="edit-profile-btn-2"
                >
                  <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.editBtnGrad}>
                    <Feather name="edit-2" size={13} color="#FFF" />
                    <Text style={styles.editBtnText}>Edit</Text>
                  </LinearGradient>
                </Pressable>
              </View>
              <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
                <Feather name="log-out" size={15} color="rgba(255,255,255,0.5)" />
              </Pressable>
            </View>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              { label: "Jobs Posted", value: 0 },
              { label: "Applicants", value: 0 },
              { label: "Hired", value: 0 },
            ].map((s, i) => (
              <React.Fragment key={s.label}>
                {i > 0 && <View style={styles.statsDivider} />}
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        </LinearGradient>

        {/* ── STICKY TAB BAR ──────────────────────────────────── */}
        <View style={styles.tabBarWrap}>
          <View style={styles.tabBar}>
            {TABS.map((t) => {
              const active = activeTab === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setActiveTab(t.key)}
                  style={styles.tabItem}
                  testID={`tab-${t.key}`}
                >
                  <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                    {t.label}
                  </Text>
                  {active && (
                    <LinearGradient
                      colors={BRAND}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.tabUnderline}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── TAB CONTENT ────────────────────────────────────── */}
        <View style={styles.tabContent}>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <View style={styles.sectionWrap}>

              {/* About */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Feather name="info" size={15} color="#8B7AFF" />
                  <Text style={styles.cardTitle}>About</Text>
                </View>
                {displayDesc ? (
                  <Text style={styles.descText}>{displayDesc}</Text>
                ) : (
                  <Pressable onPress={() => router.push("/edit-profile")} style={styles.emptyState}>
                    <Feather name="file-text" size={22} color="rgba(255,255,255,0.15)" />
                    <Text style={styles.emptyStateText}>
                      Add a company description to help candidates understand your mission and culture
                    </Text>
                    <View style={styles.emptyStateCta}>
                      <Text style={styles.emptyStateCtaText}>Add Description →</Text>
                    </View>
                  </Pressable>
                )}
              </View>

              {/* Quick open roles placeholder */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Feather name="briefcase" size={15} color="#8B7AFF" />
                  <Text style={styles.cardTitle}>Open Roles</Text>
                </View>
                <View style={styles.emptyState}>
                  <Feather name="plus-circle" size={22} color="rgba(255,255,255,0.15)" />
                  <Text style={styles.emptyStateText}>No open roles yet. Post your first job to start hiring.</Text>
                </View>
              </View>
            </View>
          )}

          {/* DETAILS TAB */}
          {activeTab === "details" && (
            <View style={styles.sectionWrap}>
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Feather name="layers" size={15} color="#8B7AFF" />
                  <Text style={styles.cardTitle}>Company Details</Text>
                </View>

                <DetailRow
                  icon="briefcase"
                  label="Industry"
                  value={displayIndustry}
                  onPress={() => router.push("/edit-profile")}
                />
                <View style={styles.separator} />
                <DetailRow
                  icon="map-pin"
                  label="Location"
                  value={displayLoc}
                  onPress={() => router.push("/edit-profile")}
                />
                <View style={styles.separator} />
                <DetailRow
                  icon="globe"
                  label="Website"
                  value={displayWebsite}
                  onPress={displayWebsite ? openWebsite : () => router.push("/edit-profile")}
                />
              </View>

              {/* Sign out */}
              <Pressable
                onPress={handleSignOut}
                testID="sign-out-btn"
                style={styles.signOutCard}
              >
                <Feather name="log-out" size={16} color="#EF4444" />
                <Text style={styles.signOutText}>Sign Out</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0F2E" },

  header: { paddingHorizontal: 16, paddingBottom: 20 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  topBarRight: { flexDirection: "row", gap: 4 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarRow: { flexDirection: "row", alignItems: "flex-start", gap: 14, marginBottom: 20 },
  avatarRingShadow: {
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 18,
    elevation: 12,
  },
  avatarRing: { width: 80, height: 80, borderRadius: 24, padding: 2.5 },
  avatarInner: { flex: 1, borderRadius: 22, overflow: "hidden" },
  avatarGrad: { flex: 1, alignItems: "center", justifyContent: "center" },
  avatarInitial: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#FFFFFF" },

  avatarInfo: { flex: 1, paddingTop: 4, gap: 6 },
  profileName: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#FFFFFF", letterSpacing: -0.2 },
  industryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: "rgba(139,122,255,0.12)",
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  industryPillText: { fontSize: 12, fontFamily: "Inter_500Medium", color: "#A594FF" },
  addInfoText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#8B7AFF" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  locationText: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)" },

  actionCol: { alignItems: "center", gap: 8, paddingTop: 2 },
  editBtnShadow: {
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
    borderRadius: 10,
  },
  editBtnClip: { borderRadius: 10, overflow: "hidden" },
  editBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  editBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  signOutBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },

  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  statsDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.08)" },
  statItem: { flex: 1, alignItems: "center", paddingVertical: 14 },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#FFFFFF", marginBottom: 3 },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.45)", letterSpacing: 0.2 },

  tabBarWrap: { backgroundColor: "#0E0C30", borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)" },
  tabBar: { flexDirection: "row", paddingHorizontal: 16, backgroundColor: "#0E0C30" },
  tabItem: { flex: 1, alignItems: "center", paddingVertical: 14, position: "relative" },
  tabLabel: { fontSize: 14, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.4)" },
  tabLabelActive: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold" },
  tabUnderline: { position: "absolute", bottom: 0, left: "10%", right: "10%", height: 2.5, borderRadius: 2 },

  tabContent: { backgroundColor: "#0A0F2E" },
  sectionWrap: { padding: 16, gap: 12 },

  card: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    padding: 16,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  descText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)", lineHeight: 22 },

  emptyState: { alignItems: "center", paddingVertical: 12, gap: 8 },
  emptyStateText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.3)", textAlign: "center", lineHeight: 20 },
  emptyStateCta: {
    backgroundColor: "rgba(139,122,255,0.12)",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  emptyStateCtaText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#8B7AFF" },

  separator: { height: 1, backgroundColor: "rgba(255,255,255,0.06)", marginVertical: 2 },

  detailRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  detailIconWrap: {},
  detailIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  detailBody: { flex: 1 },
  detailLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.35)", letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 },
  detailValue: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#FFFFFF" },
  detailEmpty: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.2)", fontStyle: "italic" },

  signOutCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(239,68,68,0.08)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.15)",
    padding: 16,
  },
  signOutText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#EF4444" },
});
