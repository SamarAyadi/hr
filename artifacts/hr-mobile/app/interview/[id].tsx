import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/* ── Tokens ──────────────────────────────────────────────────────── */
const BG = "#F0F2FA";
const CARD = "#FFFFFF";
const TEXT1 = "#1A1535";
const TEXT2 = "#7A7A9A";
const BORDER = "#EAEAF2";
const PURPLE = "#5334FE";
const BRAND: [string, string] = ["#5334FE", "#F530FF"];

/* ── Mock data (same as interviews list) ───────────────────────────  */
type Status = "pending" | "upcoming" | "canceled" | "rejected" | "completed";

const MOCK: Record<
  string,
  {
    id: string;
    companyId: "meta" | "microsoft" | "google" | "amazon";
    companyName: string;
    companyType: string;
    companyRating: number;
    companyEmployees: string;
    companyPositions: string;
    position: string;
    employment: string;
    workType: string;
    level: string;
    dateLabel: string;
    dateDay: string;
    dateMonth: string;
    timeRange: string;
    location: string;
    status: Status;
    cancelReason?: string;
    rejectionReason?: string;
  }
> = {
  "1": { id: "1", companyId: "meta", companyName: "Meta", companyType: "Social Media Company", companyRating: 4.5, companyEmployees: "10K+", companyPositions: "350+", position: "UI/UX Designer", employment: "Full-time", workType: "Remote", level: "Senior Level", dateLabel: "Wednesday, November 10, 2024", dateDay: "10", dateMonth: "Nov", timeRange: "06:00 PM - 07:00 PM", location: "Virtual Meeting", status: "pending" },
  "2": { id: "2", companyId: "microsoft", companyName: "Microsoft", companyType: "Software and Service Company", companyRating: 4.8, companyEmployees: "12K+", companyPositions: "500+", position: "UI/UX Designer", employment: "Full-time", workType: "Remote", level: "Senior Level", dateLabel: "Saturday, November 13, 2024", dateDay: "13", dateMonth: "Nov", timeRange: "09:00 AM - 10:00 AM", location: "Virtual Meeting", status: "pending" },
  "3": { id: "3", companyId: "google", companyName: "Google", companyType: "Technology Company", companyRating: 4.8, companyEmployees: "20K+", companyPositions: "600+", position: "Senior Engineer", employment: "Full-time", workType: "On-site", level: "Senior Level", dateLabel: "Monday, November 15, 2024", dateDay: "15", dateMonth: "Nov", timeRange: "10:00 AM - 11:00 AM", location: "Mountain View", status: "pending" },
  "4": { id: "4", companyId: "meta", companyName: "Meta", companyType: "Social Media Company", companyRating: 4.5, companyEmployees: "10K+", companyPositions: "350+", position: "Product Manager", employment: "Full-time", workType: "Remote", level: "Senior Level", dateLabel: "Thursday, November 18, 2024", dateDay: "18", dateMonth: "Nov", timeRange: "02:00 PM - 03:00 PM", location: "Virtual Meeting", status: "upcoming" },
  "5": { id: "5", companyId: "amazon", companyName: "Amazon", companyType: "E-commerce and Cloud", companyRating: 4.2, companyEmployees: "50K+", companyPositions: "1000+", position: "Backend Engineer", employment: "Full-time", workType: "Remote", level: "Mid Level", dateLabel: "Saturday, November 20, 2024", dateDay: "20", dateMonth: "Nov", timeRange: "11:00 AM - 12:00 PM", location: "Virtual Meeting", status: "upcoming" },
  "6": { id: "6", companyId: "microsoft", companyName: "Microsoft", companyType: "Software and Service Company", companyRating: 4.8, companyEmployees: "12K+", companyPositions: "500+", position: "UI/UX Designer", employment: "Full-time", workType: "Remote", level: "Senior Level", dateLabel: "Wednesday, November 5, 2024", dateDay: "05", dateMonth: "Nov", timeRange: "03:00 PM - 04:00 PM", location: "Remote", status: "canceled", cancelReason: "Canceled due to scheduling conflict" },
  "7": { id: "7", companyId: "meta", companyName: "Meta", companyType: "Social Media Company", companyRating: 4.5, companyEmployees: "10K+", companyPositions: "350+", position: "UI/UX Designer", employment: "Full-time", workType: "Remote", level: "Senior Level", dateLabel: "Wednesday, November 10, 2024", dateDay: "10", dateMonth: "Nov", timeRange: "07:00 AM - 08:00 AM", location: "San Francisco", status: "rejected", rejectionReason: "Position was filled by another candidate" },
  "8": { id: "8", companyId: "microsoft", companyName: "Microsoft", companyType: "Software and Service Company", companyRating: 4.5, companyEmployees: "12K+", companyPositions: "500+", position: "UI/UX Designer", employment: "Full-time", workType: "Remote", level: "Senior Level", dateLabel: "Saturday, November 13, 2024", dateDay: "13", dateMonth: "Nov", timeRange: "09:00 AM - 10:00 AM", location: "Remote", status: "rejected", rejectionReason: "Skills mismatch for the role requirements" },
  "9": { id: "9", companyId: "google", companyName: "Google", companyType: "Technology Company", companyRating: 4.8, companyEmployees: "20K+", companyPositions: "600+", position: "Senior Engineer", employment: "Full-time", workType: "On-site", level: "Senior Level", dateLabel: "Monday, November 1, 2024", dateDay: "01", dateMonth: "Nov", timeRange: "10:00 AM - 11:00 AM", location: "Mountain View", status: "completed" },
};

const STATUS_CFG = {
  pending: { label: "Pending", color: "#F5A623", bg: "#FFF8ED", border: "rgba(245,166,35,0.35)" },
  upcoming: { label: "Upcoming", color: "#5334FE", bg: "#EDE7FF", border: "rgba(83,52,254,0.25)" },
  canceled: { label: "Canceled", color: "#9E9E9E", bg: "#F5F5F8", border: "rgba(158,158,158,0.25)" },
  rejected: { label: "Rejected", color: "#FF4D6D", bg: "#FFEDED", border: "rgba(255,77,109,0.25)" },
  completed: { label: "Completed", color: "#27AE60", bg: "#E8FFF3", border: "rgba(39,174,96,0.25)" },
} as const;

/* ── Company logo ───────────────────────────────────────────────── */
function CompanyLogo({ id, size = 80 }: { id: string; size?: number }) {
  if (id === "microsoft") {
    return (
      <View style={[cl.wrap, { width: size, height: size, borderRadius: size * 0.22 }]}>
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
      <View style={[cl.metaWrap, { width: size, height: size, borderRadius: size * 0.22 }]}>
        <Text style={[cl.metaText, { fontSize: size * 0.42 }]}>∞</Text>
      </View>
    );
  }
  if (id === "google") {
    return (
      <View style={[cl.gWrap, { width: size, height: size, borderRadius: size * 0.22 }]}>
        <Text style={[cl.gText, { fontSize: size * 0.52 }]}>G</Text>
      </View>
    );
  }
  return (
    <View style={[cl.amzWrap, { width: size, height: size, borderRadius: size * 0.22 }]}>
      <Text style={[cl.amzText, { fontSize: size * 0.48 }]}>a</Text>
    </View>
  );
}

const cl = StyleSheet.create({
  wrap: { backgroundColor: "#FFF", alignItems: "center", justifyContent: "center", gap: 5, padding: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 6 },
  msGrid: { flexDirection: "row", gap: 5 },
  msCell: { width: 17, height: 17 },
  metaWrap: { backgroundColor: "#1877F2", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 6 },
  metaText: { color: "#FFF", fontFamily: "Inter_700Bold" },
  gWrap: { backgroundColor: "#FFF", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 6 },
  gText: { color: "#4285F4", fontFamily: "Inter_700Bold" },
  amzWrap: { backgroundColor: "#FF9900", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 6 },
  amzText: { color: "#FFF", fontFamily: "Inter_700Bold" },
});

/* ── Info row ───────────────────────────────────────────────────── */
function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={ir.row}>
      <View style={ir.iconWrap}>
        <Feather name={icon as any} size={16} color="#9E9E9E" />
      </View>
      <View>
        <Text style={ir.label}>{label}</Text>
        <Text style={ir.value}>{value}</Text>
      </View>
    </View>
  );
}
const ir = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  iconWrap: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#F0F2FA", alignItems: "center", justifyContent: "center" },
  label: { fontSize: 11, fontFamily: "Inter_400Regular", color: "#9E9E9E" },
  value: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: TEXT1, marginTop: 1 },
});

/* ── "Cancel Interview" bottom sheet ───────────────────────────── */
function CancelModal({ visible, onClose, onSend, title = "Cancel", placeholder = "Please provide a reason for Cancelation..." }: { visible: boolean; onClose: () => void; onSend: (reason: string) => void; title?: string; placeholder?: string }) {
  const [reason, setReason] = useState("");
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={cm.backdrop} onPress={onClose} />
      <View style={cm.sheet}>
        <View style={cm.handle} />
        <Text style={cm.title}>{title}</Text>
        <Text style={cm.label}>{title === "Rejected" ? "Rejection Reason" : "Cancelation Reason"}</Text>
        <TextInput
          style={cm.input}
          placeholder={placeholder}
          placeholderTextColor="#BDBDBD"
          multiline
          numberOfLines={4}
          value={reason}
          onChangeText={setReason}
          textAlignVertical="top"
        />
        <View style={cm.btnRow}>
          <Pressable style={cm.cancelBtn} onPress={onClose}>
            <Text style={cm.cancelText}>Cancel</Text>
          </Pressable>
          <View style={cm.sendShadow}>
            <Pressable style={cm.sendClip} onPress={() => { onSend(reason); onClose(); }}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={cm.sendGrad}>
                <Text style={cm.sendText}>Send</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const cm = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: CARD, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, shadowColor: "#000", shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: "#E0E0E0", alignSelf: "center", marginBottom: 18 },
  title: { fontSize: 18, fontFamily: "Inter_700Bold", color: TEXT1, textAlign: "center", marginBottom: 18 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: TEXT1, marginBottom: 10 },
  input: { backgroundColor: "#F5F5F8", borderRadius: 14, borderWidth: 1, borderColor: BORDER, padding: 14, height: 120, fontSize: 14, fontFamily: "Inter_400Regular", color: TEXT1, marginBottom: 20 },
  btnRow: { flexDirection: "row", gap: 12 },
  cancelBtn: { flex: 1, height: 50, borderRadius: 25, borderWidth: 1.5, borderColor: BORDER, alignItems: "center", justifyContent: "center" },
  cancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: PURPLE },
  sendShadow: { flex: 1, borderRadius: 25, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 },
  sendClip: { borderRadius: 25, overflow: "hidden" },
  sendGrad: { height: 50, alignItems: "center", justifyContent: "center" },
  sendText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── "Interview Accepted" success overlay ───────────────────────── */
function AcceptedOverlay({ visible, onGoUpcoming }: { visible: boolean; onGoUpcoming: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={ao.backdrop}>
        <View style={ao.card}>
          {/* Check icon with glow */}
          <View style={ao.iconWrap}>
            <LinearGradient colors={["rgba(83,52,254,0.12)", "rgba(245,48,255,0.12)"]} style={ao.iconBg}>
              <View style={ao.checkCircle}>
                <Feather name="check" size={28} color={PURPLE} />
              </View>
            </LinearGradient>
          </View>
          <Text style={ao.title}>Interview Accepted</Text>
          <Text style={ao.sub}>The interview will show in Upcoming{"\n"}section</Text>
          <View style={ao.btnShadow}>
            <Pressable style={ao.btnClip} onPress={onGoUpcoming}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ao.btnGrad}>
                <Text style={ao.btnText}>Go to upcoming</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const ao = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  card: { width: "100%", backgroundColor: CARD, borderRadius: 28, padding: 28, alignItems: "center", gap: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 12 },
  iconWrap: { shadowColor: PURPLE, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 8, marginBottom: 4 },
  iconBg: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center" },
  checkCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(83,52,254,0.12)", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", color: TEXT1 },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", color: TEXT2, textAlign: "center", lineHeight: 21 },
  btnShadow: { width: "100%", borderRadius: 30, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8, marginTop: 4 },
  btnClip: { borderRadius: 30, overflow: "hidden" },
  btnGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── Main screen ─────────────────────────────────────────────────── */
export default function InterviewDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const interview = MOCK[id ?? "1"] ?? MOCK["1"];

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showAccepted, setShowAccepted] = useState(false);

  const cfg = STATUS_CFG[interview.status];
  const isPending = interview.status === "pending";
  const isUpcoming = interview.status === "upcoming";
  const isCanceled = interview.status === "canceled";
  const isRejected = interview.status === "rejected";
  const isCompleted = interview.status === "completed";

  const topPad = Platform.OS === "web" ? 16 : insets.top;

  return (
    <View style={[ds.root, { backgroundColor: BG }]}>
      <ScrollView
        contentContainerStyle={[ds.scroll, { paddingTop: topPad + 12, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={ds.headerRow}>
          <Pressable onPress={() => router.back()} style={ds.backBtn} hitSlop={10}>
            <View style={ds.backCircle}>
              <Feather name="chevron-left" size={20} color={TEXT1} />
            </View>
          </Pressable>
          <Text style={ds.pageTitle}>Interview</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Company logo */}
        <View style={ds.logoWrap}>
          <CompanyLogo id={interview.companyId} size={88} />
        </View>

        {/* Company info */}
        <Text style={ds.companyName}>{interview.companyName}</Text>
        <Text style={ds.companyType}>{interview.companyType}</Text>

        {/* Status badge */}
        <View style={[ds.statusBadge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
          <View style={[ds.statusDot, { backgroundColor: cfg.color }]} />
          <Text style={[ds.statusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>

        {/* Stats */}
        <View style={ds.statsRow}>
          <View style={ds.statItem}>
            <Text style={ds.statVal}>{interview.companyRating}</Text>
            <Text style={ds.statLbl}>Rating</Text>
          </View>
          <View style={ds.statDivider} />
          <View style={ds.statItem}>
            <Text style={ds.statVal}>{interview.companyEmployees}</Text>
            <Text style={ds.statLbl}>Employees</Text>
          </View>
          <View style={ds.statDivider} />
          <View style={ds.statItem}>
            <Text style={ds.statVal}>{interview.companyPositions}</Text>
            <Text style={ds.statLbl}>Positions</Text>
          </View>
        </View>

        {/* ── Canceled: Applied Position + Cancel Reason ─────────── */}
        {isCanceled && (
          <>
            <View style={ds.sectionCard}>
              <View style={ds.posCardRow}>
                <View style={ds.posCardIcon}>
                  <Feather name="briefcase" size={18} color="#FFF" />
                </View>
                <View>
                  <Text style={ds.posCardLabel}>Applied Position</Text>
                  <Text style={ds.posCardTitle}>{interview.position}</Text>
                  <Text style={ds.posCardMeta}>{interview.employment} • {interview.workType} • {interview.level}</Text>
                </View>
              </View>
            </View>

            <View style={[ds.sectionCard, { flexDirection: "row", alignItems: "flex-start", gap: 12 }]}>
              <View style={ds.cancelIcon}>
                <Feather name="x" size={14} color="#FFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ds.cancelTitle}>Cancel Reason</Text>
                <Text style={ds.cancelReason}>{interview.cancelReason}</Text>
              </View>
            </View>
          </>
        )}

        {/* ── All other: Interview Schedule card ─────────────────── */}
        {!isCanceled && (
          <View style={ds.scheduleCard}>
            <View style={ds.scheduleHeader}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={ds.scheduleBar} />
              <Text style={ds.scheduleTitle}>Interview Schedule</Text>
            </View>

            <InfoRow icon="calendar" label="Date" value={interview.dateLabel} />
            <View style={ds.divider} />
            <InfoRow icon="clock" label="Time" value={interview.timeRange} />
            <View style={ds.divider} />
            <InfoRow icon="map-pin" label="Location" value={interview.location} />
          </View>
        )}
      </ScrollView>

      {/* ── Bottom action buttons ─────────────────────────────────── */}
      <View style={[ds.bottomBar, { paddingBottom: Math.max(insets.bottom + 12, 24) }]}>
        {isPending && (
          <>
            <View style={ds.acceptShadow}>
              <Pressable style={ds.acceptClip} onPress={() => setShowAccepted(true)}>
                <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ds.acceptGrad}>
                  <Text style={ds.acceptText}>Accept Interview</Text>
                </LinearGradient>
              </Pressable>
            </View>
            <View style={ds.secondaryRow}>
              <Pressable style={ds.secondaryBtn} onPress={() => setShowRejectModal(true)}>
                <Text style={ds.secondaryText}>Decline</Text>
              </Pressable>
              <Pressable style={ds.secondaryBtn} onPress={() => router.push(`/interview/reschedule?id=${id}`)}>
                <Text style={ds.secondaryText}>Reschedule</Text>
              </Pressable>
            </View>
          </>
        )}

        {isUpcoming && (
          <View style={ds.acceptShadow}>
            <Pressable style={ds.acceptClip}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ds.acceptGrad}>
                <Text style={ds.acceptText}>Join Meeting</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {(isCanceled || isRejected) && (
          <View style={ds.acceptShadow}>
            <Pressable style={ds.acceptClip} onPress={() => router.push(`/interview/reschedule?id=${id}`)}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ds.acceptGrad}>
                <Text style={ds.acceptText}>Reschedule</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {isCompleted && (
          <View style={ds.viewDetailsBtn}>
            <Text style={ds.viewDetailsText}>View Report</Text>
          </View>
        )}
      </View>

      {/* ── Modals ─────────────────────────────────────────────────── */}
      <CancelModal
        visible={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onSend={(_reason) => {
          setShowCancelModal(false);
          router.back();
        }}
        title="Cancel"
        placeholder="Please provide a reason for Cancelation..."
      />

      <CancelModal
        visible={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onSend={(_reason) => {
          setShowRejectModal(false);
          router.back();
        }}
        title="Rejected"
        placeholder="Please provide a reason for rejection..."
      />

      <AcceptedOverlay
        visible={showAccepted}
        onGoUpcoming={() => {
          setShowAccepted(false);
          router.replace("/(employee)/interviews");
        }}
      />
    </View>
  );
}

const ds = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, alignItems: "center" },

  /* Header */
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%", marginBottom: 24 },
  backBtn: {},
  backCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: CARD, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  pageTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: TEXT1 },

  /* Logo */
  logoWrap: { marginBottom: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 18, elevation: 8 },

  /* Company info */
  companyName: { fontSize: 24, fontFamily: "Inter_700Bold", color: TEXT1, marginBottom: 4, textAlign: "center" },
  companyType: { fontSize: 13, fontFamily: "Inter_400Regular", color: TEXT2, marginBottom: 14, textAlign: "center" },

  /* Status badge */
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1, marginBottom: 24 },
  statusDot: { width: 7, height: 7, borderRadius: 3.5 },
  statusText: { fontSize: 13, fontFamily: "Inter_500Medium" },

  /* Stats */
  statsRow: { flexDirection: "row", width: "100%", marginBottom: 20 },
  statItem: { flex: 1, alignItems: "center" },
  statVal: { fontSize: 20, fontFamily: "Inter_700Bold", color: TEXT1 },
  statLbl: { fontSize: 11, fontFamily: "Inter_400Regular", color: TEXT2, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: BORDER, marginVertical: 4 },

  /* Schedule card */
  scheduleCard: { width: "100%", backgroundColor: CARD, borderRadius: 20, padding: 18, gap: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, borderWidth: 1, borderColor: BORDER },
  scheduleHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 },
  scheduleBar: { width: 3.5, height: 20, borderRadius: 2 },
  scheduleTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: TEXT1 },
  divider: { height: 1, backgroundColor: "#F0F0F5" },

  /* Canceled: position card */
  sectionCard: { width: "100%", backgroundColor: CARD, borderRadius: 20, padding: 18, marginBottom: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, borderWidth: 1, borderColor: BORDER },
  posCardRow: { flexDirection: "row", alignItems: "flex-start", gap: 14 },
  posCardIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: PURPLE, alignItems: "center", justifyContent: "center" },
  posCardLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: TEXT2 },
  posCardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: TEXT1, marginTop: 2 },
  posCardMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: TEXT2, marginTop: 4 },

  /* Cancel reason */
  cancelIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#FF4D6D", alignItems: "center", justifyContent: "center", marginTop: 2 },
  cancelTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: TEXT1, marginBottom: 4 },
  cancelReason: { fontSize: 13, fontFamily: "Inter_400Regular", color: TEXT2, lineHeight: 19 },

  /* Bottom bar */
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: BG, paddingHorizontal: 20, paddingTop: 12, gap: 10, borderTopWidth: 1, borderTopColor: BORDER },
  acceptShadow: { borderRadius: 30, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8 },
  acceptClip: { borderRadius: 30, overflow: "hidden" },
  acceptGrad: { height: 54, alignItems: "center", justifyContent: "center" },
  acceptText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  secondaryRow: { flexDirection: "row", gap: 12 },
  secondaryBtn: { flex: 1, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: BORDER, alignItems: "center", justifyContent: "center", backgroundColor: CARD },
  secondaryText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: PURPLE },
  viewDetailsBtn: { height: 54, borderRadius: 30, borderWidth: 1.5, borderColor: BORDER, alignItems: "center", justifyContent: "center", backgroundColor: CARD },
  viewDetailsText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: PURPLE },
});
