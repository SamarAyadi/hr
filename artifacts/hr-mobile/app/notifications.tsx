import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const PURPLE = "#5334FE";

const NOTIFS = [
  { id: "1", type: "interview", title: "New Interview!", body: "Youssef Ben Ali requested an interview", time: "2m", read: false, initials: "YB", grad: ["#5334FE", "#F530FF"] as [string, string] },
  { id: "2", type: "post", title: "New WorkShot!", body: "Mariem Trabelsi added a new WorkShot", time: "12m", read: false, initials: "MT", grad: ["#F530FF", "#FF6B6B"] as [string, string] },
  { id: "3", type: "announcement", title: "Announcement!", body: "New offer coming soon", time: "1h", read: true, initials: "📢", grad: ["#5334FE", "#7B5FFF"] as [string, string] },
];

const OLD_NOTIFS = [
  { id: "4", type: "interview", title: "New Interview!", body: "Ahmed Gharbi requested an interview", time: "16 Dec", read: true, initials: "AG", grad: ["#5334FE", "#F530FF"] as [string, string] },
  { id: "5", type: "announcement", title: "Announcement!", body: "New offer coming soon", time: "16 Dec", read: true, initials: "📢", grad: ["#5334FE", "#7B5FFF"] as [string, string] },
];

type Tab = "All" | "Announcement";

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const T = useHireReelTheme();
  const [tab, setTab] = useState<Tab>("All");
  const [notifs, setNotifs] = useState(NOTIFS);
  const [oldNotifs, setOldNotifs] = useState(OLD_NOTIFS);

  const unread = notifs.filter((n) => !n.read).length;
  const hasAny = notifs.length > 0 || oldNotifs.length > 0;

  const markAllRead = () => {
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    setOldNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const filteredNotifs = tab === "Announcement" ? notifs.filter((n) => n.type === "announcement") : notifs;
  const filteredOld = tab === "Announcement" ? oldNotifs.filter((n) => n.type === "announcement") : oldNotifs;

  return (
    <View style={[s.root, { backgroundColor: T.bg }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={10}>
          <View style={[s.backCircle, { backgroundColor: T.backCircle }]}>
            <Feather name="chevron-left" size={20} color={T.text1} />
          </View>
        </Pressable>
        <Text style={[s.headerTitle, { color: T.text1 }]}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs */}
      <View style={[s.tabBar, { backgroundColor: T.bg, borderBottomColor: T.divider }]}>
        {(["All", "Announcement"] as Tab[]).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[s.tab, tab === t && s.tabActive]}>
            <Text style={[s.tabLabel, { color: T.text2 }, tab === t && { color: T.text1, fontFamily: "Inter_700Bold" }]}>{t}</Text>
            {tab === t && (
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabUnderline} />
            )}
          </Pressable>
        ))}
      </View>

      {/* Content */}
      {!hasAny ? (
        <View style={s.emptyWrap}>
          <View style={s.emptyIconWrap}>
            <LinearGradient colors={["rgba(83,52,254,0.12)", "rgba(245,48,255,0.12)"]} style={s.emptyIconBg}>
              <Feather name="bell" size={36} color={PURPLE} />
            </LinearGradient>
          </View>
          <Text style={[s.emptyTitle, { color: T.text1 }]}>No Notifications Yet</Text>
          <Text style={[s.emptySubtitle, { color: T.text2 }]}>
            Your notifications will appear here when{"\n"}you receive interview requests or new{"\n"}announcements
          </Text>
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[s.scrollContent, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
          {unread > 0 && (
            <View style={s.summaryRow}>
              <Text style={[s.summaryText, { color: T.text2 }]}>
                You have{" "}
                <Text style={{ color: PURPLE, fontFamily: "Inter_600SemiBold" }}>{unread} New Notifications</Text>
              </Text>
              <Pressable onPress={markAllRead} hitSlop={6}>
                <Text style={[s.readAll, { color: PURPLE }]}>Read All</Text>
              </Pressable>
            </View>
          )}

          {filteredNotifs.length > 0 && (
            <>
              <DateGroup label="Today" />
              {filteredNotifs.map((n) => <NotifCard key={n.id} notif={n} />)}
            </>
          )}

          {filteredOld.length > 0 && (
            <>
              <DateGroup label="16 Dec 2025" />
              {filteredOld.map((n) => <NotifCard key={n.id} notif={n} />)}
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function DateGroup({ label }: { label: string }) {
  const T = useHireReelTheme();
  return (
    <View style={dg.row}>
      <LinearGradient colors={BRAND} style={dg.bar} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} />
      <Text style={[dg.label, { color: T.text1 }]}>{label}</Text>
    </View>
  );
}

function NotifCard({ notif }: { notif: (typeof NOTIFS)[0] }) {
  const T = useHireReelTheme();
  const isAnnouncement = notif.type === "announcement";
  return (
    <View style={[nc.card, { backgroundColor: T.card, borderColor: notif.read ? T.border : "rgba(83,52,254,0.25)" }]}>
      {!notif.read && (
        <LinearGradient
          colors={T.isDark ? ["rgba(83,52,254,0.22)", "rgba(245,48,255,0.22)"] : ["rgba(83,52,254,0.18)", "rgba(245,48,255,0.18)"]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={nc.unreadBg}
        />
      )}
      <View style={nc.iconWrap}>
        <LinearGradient colors={notif.grad} style={nc.icon}>
          {isAnnouncement
            ? <Feather name="message-square" size={18} color="#FFF" />
            : <Text style={nc.initials}>{notif.initials}</Text>
          }
        </LinearGradient>
      </View>
      <View style={nc.textWrap}>
        <Text style={[nc.title, { color: T.text1 }]}>{notif.title}</Text>
        <Text style={[nc.body, { color: T.text2 }]}>{notif.body}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 12 },
  backBtn: {},
  backCircle: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },

  tabBar: { flexDirection: "row", paddingHorizontal: 20, borderBottomWidth: 1, marginBottom: 4 },
  tab: { marginRight: 28, paddingBottom: 10, position: "relative" },
  tabActive: {},
  tabLabel: { fontSize: 15, fontFamily: "Inter_400Regular" },
  tabUnderline: { position: "absolute", bottom: 0, left: 0, right: 0, height: 2.5, borderRadius: 2 },

  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 40 },
  emptyIconWrap: { shadowColor: PURPLE, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8, marginBottom: 4 },
  emptyIconBg: { width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "rgba(83,52,254,0.15)" },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  emptySubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },

  scrollContent: { paddingTop: 12, paddingHorizontal: 16, gap: 8 },
  summaryRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  summaryText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  readAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});

const dg = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 8 },
  bar: { width: 3, height: 18, borderRadius: 2 },
  label: { fontSize: 14, fontFamily: "Inter_700Bold" },
});

const nc = StyleSheet.create({
  card: { borderRadius: 16, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 14, overflow: "hidden", marginBottom: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2, borderWidth: 1 },
  unreadBg: { ...StyleSheet.absoluteFillObject },
  iconWrap: {},
  icon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  initials: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  textWrap: { flex: 1, gap: 3 },
  title: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  body: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
