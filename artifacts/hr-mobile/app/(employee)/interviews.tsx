import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { memo, useCallback, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

/* ── Constants ───────────────────────────────────────────────────── */
const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const TAB_BAR_H = Platform.OS === "web" ? 84 : 60;

/* ── Status config ──────────────────────────────────────────────── */
const STATUS_CONFIG = {
  pending:   { label: "Pending",   color: "#F5A623", lightBg: "#FFF8ED", darkBg: "rgba(245,166,35,0.15)",  border: "rgba(245,166,35,0.35)" },
  upcoming:  { label: "Upcoming",  color: "#5334FE", lightBg: "#EDE7FF", darkBg: "rgba(83,52,254,0.15)",   border: "rgba(83,52,254,0.25)" },
  canceled:  { label: "Canceled",  color: "#9E9E9E", lightBg: "#F5F5F8", darkBg: "rgba(158,158,158,0.12)", border: "rgba(158,158,158,0.25)" },
  rejected:  { label: "Rejected",  color: "#FF4D6D", lightBg: "#FFEDED", darkBg: "rgba(255,77,109,0.15)",  border: "rgba(255,77,109,0.25)" },
  completed: { label: "Completed", color: "#27AE60", lightBg: "#E8FFF3", darkBg: "rgba(39,174,96,0.15)",   border: "rgba(39,174,96,0.25)" },
} as const;

type Status = keyof typeof STATUS_CONFIG;
type TabLabel = "Pending" | "Upcoming" | "Canceled" | "Rejected" | "Completed";

export type Interview = {
  id: string;
  companyId: "meta" | "microsoft" | "google" | "amazon";
  companyName: string;
  companyType: string;
  companyRating: number;
  position: string;
  dateDay: string;
  dateMonth: string;
  dateLabel: string;
  time: string;
  location: string;
  status: Status;
  postedAgo: string;
  cancelReason?: string;
};

/* ── Mock data ──────────────────────────────────────────────────── */
const ALL_INTERVIEWS: Interview[] = [
  { id: "1", companyId: "meta",      companyName: "Meta",      companyType: "Social Media Company",         companyRating: 4.5, position: "UI/UX Designer",   dateDay: "10", dateMonth: "Nov", dateLabel: "Wednesday, November 10, 2024",  time: "07:00 AM", location: "San Francisco", status: "pending",   postedAgo: "2 Days ago" },
  { id: "2", companyId: "microsoft", companyName: "Microsoft", companyType: "Software and Service Company", companyRating: 4.5, position: "UI/UX Designer",   dateDay: "13", dateMonth: "Nov", dateLabel: "Saturday, November 13, 2024",    time: "09:00 AM", location: "Remote",        status: "pending",   postedAgo: "2 Days ago" },
  { id: "3", companyId: "google",    companyName: "Google",    companyType: "Technology Company",           companyRating: 4.8, position: "Senior Engineer",  dateDay: "15", dateMonth: "Nov", dateLabel: "Monday, November 15, 2024",      time: "10:00 AM", location: "Mountain View", status: "pending",   postedAgo: "1 Day ago" },
  { id: "4", companyId: "meta",      companyName: "Meta",      companyType: "Social Media Company",         companyRating: 4.5, position: "Product Manager",  dateDay: "18", dateMonth: "Nov", dateLabel: "Thursday, November 18, 2024",    time: "02:00 PM", location: "New York",      status: "upcoming",  postedAgo: "3 Days ago" },
  { id: "5", companyId: "amazon",    companyName: "Amazon",    companyType: "E-commerce and Cloud Company", companyRating: 4.2, position: "Backend Engineer", dateDay: "20", dateMonth: "Nov", dateLabel: "Saturday, November 20, 2024",    time: "11:00 AM", location: "Seattle",       status: "upcoming",  postedAgo: "5 Days ago" },
  { id: "6", companyId: "microsoft", companyName: "Microsoft", companyType: "Software and Service Company", companyRating: 4.8, position: "UI/UX Designer",   dateDay: "05", dateMonth: "Nov", dateLabel: "Wednesday, November 5, 2024",   time: "03:00 PM", location: "Remote",        status: "canceled",  postedAgo: "1 Week ago", cancelReason: "Canceled due to scheduling conflict" },
  { id: "7", companyId: "meta",      companyName: "Meta",      companyType: "Social Media Company",         companyRating: 4.5, position: "UI/UX Designer",   dateDay: "10", dateMonth: "Nov", dateLabel: "Wednesday, November 10, 2024",  time: "07:00 AM", location: "San Francisco", status: "rejected",  postedAgo: "2 Days ago" },
  { id: "8", companyId: "microsoft", companyName: "Microsoft", companyType: "Software and Service Company", companyRating: 4.5, position: "UI/UX Designer",   dateDay: "13", dateMonth: "Nov", dateLabel: "Saturday, November 13, 2024",    time: "09:00 AM", location: "Remote",        status: "rejected",  postedAgo: "5 Days ago" },
  { id: "9", companyId: "google",    companyName: "Google",    companyType: "Technology Company",           companyRating: 4.8, position: "Senior Engineer",  dateDay: "01", dateMonth: "Nov", dateLabel: "Monday, November 1, 2024",       time: "10:00 AM", location: "Mountain View", status: "completed", postedAgo: "2 Weeks ago" },
];

/* ── Company logo ───────────────────────────────────────────────── */
function CompanyLogo({ id, size = 52 }: { id: Interview["companyId"]; size?: number }) {
  if (id === "microsoft") {
    return (
      <View style={[cl.wrap, { width: size, height: size, borderRadius: size * 0.25 }]}>
        <View style={cl.msGrid}>
          <View style={[cl.msCell, { backgroundColor: "#F25022" }]} />
          <View style={[cl.msCell, { backgroundColor: "#7FBA00" }]} />
        </View>
        <View style={cl.msGrid}>
          <View style={[cl.msCell, { backgroundColor: "#00A4EF" }]} />
          <View style={[cl.msCell, { backgroundColor: "#FFB900" }]} />
        </View>
      </View>
    );
  }
  if (id === "meta") {
    return (
      <View style={[cl.metaWrap, { width: size, height: size, borderRadius: size * 0.25 }]}>
        <Text style={[cl.metaText, { fontSize: size * 0.42 }]}>∞</Text>
      </View>
    );
  }
  if (id === "google") {
    return (
      <View style={[cl.gWrap, { width: size, height: size, borderRadius: size * 0.25 }]}>
        <Text style={[cl.gText, { fontSize: size * 0.52 }]}>G</Text>
      </View>
    );
  }
  return (
    <View style={[cl.amzWrap, { width: size, height: size, borderRadius: size * 0.25 }]}>
      <Text style={[cl.amzText, { fontSize: size * 0.48 }]}>a</Text>
    </View>
  );
}
const cl = StyleSheet.create({
  wrap:     { backgroundColor: "#FFF", alignItems: "center", justifyContent: "center", gap: 3, padding: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  msGrid:   { flexDirection: "row", gap: 3 },
  msCell:   { width: 11, height: 11 },
  metaWrap: { backgroundColor: "#1877F2", alignItems: "center", justifyContent: "center" },
  metaText: { color: "#FFF", fontFamily: "Inter_700Bold" },
  gWrap:    { backgroundColor: "#FFF", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  gText:    { color: "#4285F4", fontFamily: "Inter_700Bold" },
  amzWrap:  { backgroundColor: "#FF9900", alignItems: "center", justifyContent: "center" },
  amzText:  { color: "#FFF", fontFamily: "Inter_700Bold" },
});

/* ── Status badge ───────────────────────────────────────────────── */
function StatusBadge({ status }: { status: Status }) {
  const T = useHireReelTheme();
  const cfg = STATUS_CONFIG[status];
  const badgeBg = T.isDark ? cfg.darkBg : cfg.lightBg;
  return (
    <View style={[sb.badge, { backgroundColor: badgeBg, borderColor: cfg.border }]}>
      <View style={[sb.dot, { backgroundColor: cfg.color }]} />
      <Text style={[sb.label, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}
const sb = StyleSheet.create({
  badge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  dot:   { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
});

/* ── Interview card ─────────────────────────────────────────────── */
const InterviewCard = memo(function InterviewCard({ item, onPress }: { item: Interview; onPress: () => void }) {
  const T = useHireReelTheme();
  const isPending  = item.status === "pending";
  const isUpcoming = item.status === "upcoming";
  const isCanceled = item.status === "canceled";
  const isRejected = item.status === "rejected";

  const headerGradColors: [string, string] = T.isDark
    ? ["#1C1A3E", "#1A1440"]
    : ["#E8EEFF", "#F5F0FF"];

  return (
    <Pressable onPress={onPress} style={[ic.card, { backgroundColor: T.card, borderColor: T.border }]}>
      {/* Top gradient header */}
      <LinearGradient colors={headerGradColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ic.header}>
        <CompanyLogo id={item.companyId} size={50} />
        <View style={ic.headerInfo}>
          <Text style={[ic.companyName, { color: T.text1 }]}>{item.companyName}</Text>
          <View style={ic.ratingRow}>
            <Feather name="star" size={12} color="#F5A623" />
            <Text style={[ic.ratingText, { color: T.text2 }]}>Rate {item.companyRating}</Text>
          </View>
        </View>
        <View style={ic.dateBadge}>
          <Text style={ic.dateDay}>{item.dateDay}</Text>
          <Text style={ic.dateMonth}>{item.dateMonth}</Text>
        </View>
      </LinearGradient>

      {/* Body */}
      <View style={ic.body}>
        <View style={ic.agoRow}>
          <Text style={[ic.agoText, { color: T.text2 }]}>{item.postedAgo}</Text>
          <StatusBadge status={item.status} />
        </View>

        <View style={ic.posRow}>
          <View style={[ic.posIcon, { backgroundColor: T.inputBg }]}>
            <Feather name="briefcase" size={14} color={T.text2} />
          </View>
          <View>
            <Text style={[ic.posLabel, { color: T.text2 }]}>Position</Text>
            <Text style={[ic.posValue, { color: T.text1 }]}>{item.position}</Text>
          </View>
        </View>

        <View style={ic.metaRow}>
          <View style={ic.metaItem}>
            <View style={[ic.metaIconWrap, { backgroundColor: T.inputBg }]}>
              <Feather name="clock" size={14} color={T.text2} />
            </View>
            <View>
              <Text style={[ic.metaLabel, { color: T.text2 }]}>Time</Text>
              <Text style={[ic.metaValue, { color: T.text1 }]}>{item.time}</Text>
            </View>
          </View>
          <View style={ic.metaItem}>
            <View style={[ic.metaIconWrap, { backgroundColor: T.inputBg }]}>
              <Feather name="map-pin" size={14} color={T.text2} />
            </View>
            <View>
              <Text style={[ic.metaLabel, { color: T.text2 }]}>Location</Text>
              <Text style={[ic.metaValue, { color: T.text1 }]}>{item.location}</Text>
            </View>
          </View>
        </View>

        {/* Action buttons */}
        <View style={ic.actions}>
          {(isPending || isUpcoming) && (
            <View style={ic.acceptShadow}>
              <Pressable style={ic.acceptClip} onPress={() => router.push(`/interview/${item.id}`)}>
                <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ic.acceptGrad}>
                  <Text style={ic.acceptText}>{isPending ? "Accept Interview" : "Join Meeting"}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          )}
          <Pressable
            style={[ic.detailsBtn, { borderColor: T.border }]}
            onPress={() => router.push(`/interview/${item.id}`)}
          >
            <Text style={[ic.detailsText, { color: T.purple }]}>
              {isCanceled || isRejected ? "View Details" : "Details"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
});
const ic = StyleSheet.create({
  card:         { borderRadius: 20, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3, borderWidth: 1 },
  header:       { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  headerInfo:   { flex: 1, gap: 3 },
  companyName:  { fontSize: 15, fontFamily: "Inter_700Bold" },
  ratingRow:    { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText:   { fontSize: 12, fontFamily: "Inter_400Regular" },
  dateBadge:    { backgroundColor: "#5334FE", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, alignItems: "center", minWidth: 44 },
  dateDay:      { fontSize: 18, fontFamily: "Inter_700Bold", color: "#FFF" },
  dateMonth:    { fontSize: 11, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.8)" },
  body:         { padding: 16, gap: 12 },
  agoRow:       { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  agoText:      { fontSize: 12, fontFamily: "Inter_400Regular" },
  posRow:       { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  posIcon:      { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  posLabel:     { fontSize: 11, fontFamily: "Inter_400Regular" },
  posValue:     { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 1 },
  metaRow:      { flexDirection: "row", gap: 20 },
  metaItem:     { flexDirection: "row", alignItems: "center", gap: 8 },
  metaIconWrap: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  metaLabel:    { fontSize: 10, fontFamily: "Inter_400Regular" },
  metaValue:    { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  actions:      { flexDirection: "row", gap: 10, marginTop: 2 },
  acceptShadow: { flex: 1, borderRadius: 24, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  acceptClip:   { borderRadius: 24, overflow: "hidden" },
  acceptGrad:   { height: 44, alignItems: "center", justifyContent: "center" },
  acceptText:   { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  detailsBtn:   { flex: 1, height: 44, borderRadius: 24, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  detailsText:  { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});

/* ── Empty state ─────────────────────────────────────────────────── */
function EmptyState() {
  const T = useHireReelTheme();
  return (
    <View style={es.wrap}>
      <View style={es.iconWrap}>
        <View style={es.iconOuter}>
          <LinearGradient colors={["rgba(83,52,254,0.15)", "rgba(245,48,255,0.08)"]} style={es.iconInner}>
            <Feather name="calendar" size={32} color={T.purple} />
          </LinearGradient>
        </View>
      </View>
      <Text style={[es.title, { color: T.text1 }]}>No Interviews Yet</Text>
      <Text style={[es.sub, { color: T.text2 }]}>Your interviews will appear here when you{"\n"}receive interview requests.</Text>
    </View>
  );
}
const es = StyleSheet.create({
  wrap:      { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 40, gap: 14 },
  iconWrap:  { shadowColor: "#5334FE", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8, marginBottom: 4 },
  iconOuter: { width: 100, height: 100, borderRadius: 50, borderWidth: 1.5, borderColor: "rgba(83,52,254,0.2)", alignItems: "center", justifyContent: "center" },
  iconInner: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center" },
  title:     { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  sub:       { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
});

/* ── Main screen ─────────────────────────────────────────────────── */
const TABS: TabLabel[] = ["Pending", "Upcoming", "Canceled", "Rejected", "Completed"];

export default function InterviewsScreen() {
  const insets = useSafeAreaInsets();
  const T = useHireReelTheme();
  const [activeTab, setActiveTab] = useState<TabLabel>("Pending");

  const statusKey = activeTab.toLowerCase() as Status;
  const filtered = ALL_INTERVIEWS.filter((i) => i.status === statusKey);
  const pendingCount = ALL_INTERVIEWS.filter((i) => i.status === "pending").length;

  return (
    <View style={[s.root, { backgroundColor: T.bg }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: (Platform.OS === "web" ? 16 : insets.top) + 16 }]}>
        <Text style={[s.title, { color: T.text1 }]}>Interviews</Text>
        <Text style={[s.subtitle, { color: T.text2 }]}>You have {pendingCount} Pending Interviews</Text>
      </View>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.tabsContent}
        style={[s.tabsRow, { borderBottomColor: T.divider }]}
      >
        {TABS.map((t) => (
          <Pressable key={t} onPress={() => setActiveTab(t)} style={s.tabBtn}>
            <Text style={[s.tabLabel, { color: T.text2 }, activeTab === t && { color: T.text1, fontFamily: "Inter_700Bold" }]}>{t}</Text>
            {activeTab === t && (
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabUnderline} />
            )}
          </Pressable>
        ))}
      </ScrollView>

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[s.listContent, { paddingBottom: TAB_BAR_H + 16 }]} showsVerticalScrollIndicator={false}>
          {filtered.map((item) => (
            <InterviewCard key={item.id} item={item} onPress={() => router.push(`/interview/${item.id}`)} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root:         { flex: 1 },
  header:       { paddingHorizontal: 20, paddingBottom: 12 },
  title:        { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle:     { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  tabsRow:      { flexGrow: 0, borderBottomWidth: 1 },
  tabsContent:  { paddingHorizontal: 16, gap: 4 },
  tabBtn:       { paddingVertical: 10, paddingHorizontal: 8, position: "relative" },
  tabLabel:     { fontSize: 14, fontFamily: "Inter_400Regular" },
  tabUnderline: { position: "absolute", bottom: 0, left: 8, right: 8, height: 2.5, borderRadius: 2 },
  listContent:  { padding: 16, gap: 14 },
});
