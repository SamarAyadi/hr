import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

const H_PAD = 14;
const GRID_GAP = 10;
const GRID_COLS = 3;

const MOCK_SAVED = [
  { id: "1",  name: "Youssef Ben Ali",      title: "UX/UI Designer",       exp: "+6 Years Exp", location: "Tunis, Tunisia",    available: true,  views: "500", likes: "120", duration: "1:40", colors: ["#8EC5FC", "#E0C3FC"] as [string, string] },
  { id: "2",  name: "Mariem Trabelsi",      title: "Frontend Engineer",     exp: "+4 Years Exp", location: "Sousse, Tunisia",   available: true,  views: "320", likes: "85",  duration: "2:10", colors: ["#D4FC79", "#96E6A1"] as [string, string] },
  { id: "3",  name: "Ahmed Gharbi",         title: "Creative Director",     exp: "+9 Years Exp", location: "Sfax, Tunisia",     available: false, views: "780", likes: "200", duration: "1:55", colors: ["#F093FB", "#F5576C"] as [string, string] },
  { id: "4",  name: "Nour Jaziri",          title: "Data Scientist",        exp: "+5 Years Exp", location: "Monastir, Tunisia", available: true,  views: "410", likes: "98",  duration: "2:30", colors: ["#4facfe", "#00f2fe"] as [string, string] },
  { id: "5",  name: "Sami Chaabane",        title: "DevOps Engineer",       exp: "+7 Years Exp", location: "Bizerte, Tunisia",  available: false, views: "560", likes: "142", duration: "1:20", colors: ["#43e97b", "#38f9d7"] as [string, string] },
  { id: "6",  name: "Fatma Ezzahra Ben Ali", title: "Product Manager",      exp: "+3 Years Exp", location: "Tunis, Tunisia",    available: true,  views: "290", likes: "74",  duration: "2:05", colors: ["#fa709a", "#fee140"] as [string, string] },
  { id: "7",  name: "Karim Mansouri",       title: "Android Developer",     exp: "+5 Years Exp", location: "Ariana, Tunisia",   available: true,  views: "635", likes: "160", duration: "1:45", colors: ["#a18cd1", "#fbc2eb"] as [string, string] },
  { id: "8",  name: "Ines Trabelsi",        title: "Motion Designer",       exp: "+4 Years Exp", location: "La Marsa, Tunisia", available: true,  views: "480", likes: "115", duration: "1:35", colors: ["#fccb90", "#d57eeb"] as [string, string] },
  { id: "9",  name: "Tarek Boughanmi",      title: "Backend Engineer",      exp: "+6 Years Exp", location: "Nabeul, Tunisia",   available: false, views: "390", likes: "92",  duration: "2:15", colors: ["#667eea", "#764ba2"] as [string, string] },
  { id: "10", name: "Lina Gharbi",          title: "iOS Developer",         exp: "+4 Years Exp", location: "Hammamet, Tunisia", available: true,  views: "510", likes: "130", duration: "1:50", colors: ["#f7971e", "#ffd200"] as [string, string] },
  { id: "11", name: "Mehdi Derbali",        title: "Full Stack Developer",  exp: "+5 Years Exp", location: "Tunis, Tunisia",    available: true,  views: "445", likes: "108", duration: "2:00", colors: ["#11998e", "#38ef7d"] as [string, string] },
  { id: "12", name: "Sarra Belhaj",         title: "Brand Designer",        exp: "+3 Years Exp", location: "Sfax, Tunisia",     available: false, views: "360", likes: "88",  duration: "1:30", colors: ["#ee0979", "#ff6a00"] as [string, string] },
];

type SavedItem = (typeof MOCK_SAVED)[0];
type ViewMode = "grid" | "list";

const BIO = "Senior Android Engineer with more than 5 years of experience. A defensive programmer, highly focused on reliable, maintainable code whilst…";

/* ── Mini avatar ─────────────────────────────────────────────────── */
function MiniAvatar({ colors, initials }: { colors: [string, string]; initials: string }) {
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={av.wrap}>
      <Text style={av.text}>{initials}</Text>
    </LinearGradient>
  );
}
const av = StyleSheet.create({
  wrap: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  text: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#FFF" },
});

/* ── Thumbnail ───────────────────────────────────────────────────── */
function Thumb({ item, width, height }: { item: SavedItem; width: number; height: number }) {
  return (
    <View style={{ width, height, borderRadius: 14, overflow: "hidden" }}>
      <LinearGradient colors={item.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={[th.deco1, { opacity: 0.25 }]} />
      <View style={[th.deco2, { opacity: 0.2 }]} />
      <View style={th.durationBadge}>
        <Text style={th.durationText}>{item.duration}</Text>
      </View>
      <View style={th.statsRow}>
        <View style={th.statPill}><Feather name="eye" size={10} color="#FFF" /><Text style={th.statText}>{item.views}</Text></View>
        <View style={th.statPill}><Feather name="heart" size={10} color="#FFF" /><Text style={th.statText}>{item.likes}</Text></View>
      </View>
    </View>
  );
}
const th = StyleSheet.create({
  deco1:         { position: "absolute", top: "20%", left: "10%", width: "80%", height: "50%", backgroundColor: "rgba(255,255,255,0.3)", borderRadius: 8, transform: [{ rotate: "-8deg" }] },
  deco2:         { position: "absolute", top: "40%", left: "15%", width: "70%", height: "30%", backgroundColor: "rgba(0,0,0,0.15)", borderRadius: 6 },
  durationBadge: { position: "absolute", top: 6, right: 6, backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  durationText:  { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  statsRow:      { position: "absolute", bottom: 6, left: 6, flexDirection: "row", gap: 5 },
  statPill:      { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  statText:      { fontSize: 10, fontFamily: "Inter_500Medium", color: "#FFF" },
});

/* ── Derive initials from a full name ─────────────────────────────── */
function toInitials(name: string): string {
  return name.split(" ").slice(0, 2).map((n) => n[0].toUpperCase()).join("");
}

/* ── Grid card ───────────────────────────────────────────────────── */
function GridCard({ item, cardW }: { item: SavedItem; cardW: number }) {
  const T = useHireReelTheme();
  const thumbH = cardW * 1.32;
  return (
    <Pressable style={[gc.wrap, { width: cardW }]} onPress={() => router.push(`/candidate/${item.id}`)}>
      <Thumb item={item} width={cardW} height={thumbH} />
      <View style={gc.meta}>
        <MiniAvatar colors={item.colors} initials={toInitials(item.name)} />
        <View style={gc.info}>
          <Text style={[gc.name, { color: T.text1 }]} numberOfLines={1}>{item.name}</Text>
          <Text style={[gc.title, { color: T.text2 }]} numberOfLines={1}>{item.title}</Text>
        </View>
      </View>
    </Pressable>
  );
}
const gc = StyleSheet.create({
  wrap: { gap: 7 },
  meta: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 2 },
  info: { flex: 1 },
  name:  { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  title: { fontSize: 10, fontFamily: "Inter_400Regular" },
});

/* ── List card ───────────────────────────────────────────────────── */
function ListCard({ item }: { item: SavedItem }) {
  const T = useHireReelTheme();
  return (
    <Pressable
      style={[lc.card, { backgroundColor: T.card, borderColor: T.border }]}
      onPress={() => router.push(`/candidate/${item.id}`)}
    >
      <Thumb item={item} width={114} height={128} />
      <View style={lc.body}>
        <Text style={[lc.name, { color: T.text1 }]} numberOfLines={1}>{item.name}</Text>
        <Text style={[lc.subtitle, { color: T.text2 }]} numberOfLines={1}>
          {item.title}<Text style={lc.exp}>  •  {item.exp}</Text>
        </Text>
        <View style={lc.locRow}>
          <Feather name="map-pin" size={11} color={T.text2} />
          <Text style={[lc.locText, { color: T.text2 }]}>{item.location}</Text>
        </View>
        {item.available && (
          <View style={lc.badge}>
            <View style={lc.badgeDot} />
            <Text style={lc.badgeText}>Available to hire</Text>
          </View>
        )}
        <Text style={[lc.bio, { color: T.text2 }]} numberOfLines={3}>{BIO}</Text>
      </View>
    </Pressable>
  );
}
const lc = StyleSheet.create({
  card:      { flexDirection: "row", borderRadius: 18, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3, borderWidth: 1 },
  body:      { flex: 1, padding: 12, gap: 5 },
  name:      { fontSize: 14, fontFamily: "Inter_700Bold" },
  subtitle:  { fontSize: 12, fontFamily: "Inter_500Medium" },
  exp:       { fontSize: 11, fontFamily: "Inter_400Regular" },
  locRow:    { flexDirection: "row", alignItems: "center", gap: 4 },
  locText:   { fontSize: 11, fontFamily: "Inter_400Regular" },
  badge:     { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(39,174,96,0.1)", borderRadius: 12, borderWidth: 1, borderColor: "rgba(39,174,96,0.2)", paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start" },
  badgeDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: "#27AE60" },
  badgeText: { fontSize: 10, fontFamily: "Inter_500Medium", color: "#27AE60" },
  bio:       { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16, marginTop: 2 },
});

/* ── Main screen ─────────────────────────────────────────────────── */
export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const T = useHireReelTheme();
  const { width: winW } = useWindowDimensions();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const effectiveW = Math.min(winW, 480);
  const cardW = (effectiveW - H_PAD * 2 - GRID_GAP * (GRID_COLS - 1)) / GRID_COLS;

  const topPad = Platform.OS === "web" ? 16 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const renderGridItem = useCallback(
    ({ item }: { item: SavedItem }) => <GridCard item={item} cardW={cardW} />,
    [cardW]
  );

  const renderListItem = useCallback(
    ({ item }: { item: SavedItem }) => <ListCard item={item} />,
    []
  );

  const keyExtractor = useCallback((item: SavedItem) => item.id, []);

  return (
    <View style={[s.root, { backgroundColor: T.bg }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 14 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={10}>
          <View style={[s.backCircle, { backgroundColor: T.backCircle }]}>
            <Feather name="chevron-left" size={20} color={T.text1} />
          </View>
        </Pressable>

        <Text style={[s.headerTitle, { color: T.text1 }]}>Saved</Text>

        <Pressable onPress={() => setViewMode((v) => (v === "grid" ? "list" : "grid"))} style={s.toggleBtn} hitSlop={10}>
          <View style={[s.toggleCircle, { backgroundColor: T.backCircle }]}>
            {viewMode === "grid" ? (
              <View style={s.listIconWrap}>
                {[0, 1, 2].map((i) => <View key={i} style={[s.listIconBar, { backgroundColor: T.text2 }]} />)}
              </View>
            ) : (
              <View style={s.gridIconWrap}>
                {[0, 1, 2, 3].map((i) => <View key={i} style={[s.gridIconCell, { backgroundColor: T.text2 }]} />)}
              </View>
            )}
          </View>
        </Pressable>
      </View>

      {viewMode === "grid" ? (
        <FlatList
          key="grid"
          data={MOCK_SAVED}
          keyExtractor={keyExtractor}
          numColumns={GRID_COLS}
          columnWrapperStyle={s.gridRow}
          contentContainerStyle={[s.gridContent, { paddingBottom: botPad + 24 }]}
          showsVerticalScrollIndicator={false}
          renderItem={renderGridItem}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          removeClippedSubviews={Platform.OS !== "web"}
        />
      ) : (
        <FlatList
          key="list"
          data={MOCK_SAVED}
          keyExtractor={keyExtractor}
          contentContainerStyle={[s.listContent, { paddingBottom: botPad + 24 }]}
          showsVerticalScrollIndicator={false}
          renderItem={renderListItem}
          initialNumToRender={4}
          maxToRenderPerBatch={4}
          windowSize={5}
          removeClippedSubviews={Platform.OS !== "web"}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root:         { flex: 1 },
  header:       { flexDirection: "row", alignItems: "center", paddingHorizontal: H_PAD, paddingBottom: 14 },
  backBtn:      {},
  backCircle:   { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  headerTitle:  { flex: 1, textAlign: "center", fontSize: 20, fontFamily: "Inter_700Bold" },
  toggleBtn:    {},
  toggleCircle: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },

  gridIconWrap: { width: 16, height: 16, flexDirection: "row", flexWrap: "wrap", gap: 3 },
  gridIconCell: { width: 6, height: 6, borderRadius: 1 },
  listIconWrap: { gap: 3, width: 18 },
  listIconBar:  { height: 2.5, borderRadius: 1.5 },

  gridContent: { paddingHorizontal: H_PAD, paddingTop: 4, gap: GRID_GAP },
  gridRow:     { gap: GRID_GAP },
  listContent: { paddingHorizontal: H_PAD, paddingTop: 4, gap: 12 },
});
