import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

/* ── Mock Data ───────────────────────────────────────────────── */
const MOCK_CANDIDATES = [
  {
    id: "1", initials: "AY", colors: ["#5334FE", "#F530FF"] as [string, string],
    name: "Amel Yahyaoui", title: "Senior UX/UI Designer", location: "Tunis, Tunisia",
    exp: "6 years", available: true, saved: false,
    skills: ["Figma", "Design Systems", "Prototyping", "User Research"],
    workshots: 12, followers: "2.4K",
  },
  {
    id: "2", initials: "MT", colors: ["#00C6FB", "#005BEA"] as [string, string],
    name: "Mariem Trabelsi", title: "Full Stack Engineer", location: "Sousse, Tunisia",
    exp: "4 years", available: true, saved: true,
    skills: ["React", "Node.js", "TypeScript", "PostgreSQL"],
    workshots: 8, followers: "1.1K",
  },
  {
    id: "3", initials: "YB", colors: ["#F093FB", "#F5576C"] as [string, string],
    name: "Youssef Ben Ali", title: "Backend Engineer", location: "Tunis, Tunisia",
    exp: "5 years", available: false, saved: false,
    skills: ["Python", "Django", "Docker", "Kubernetes"],
    workshots: 5, followers: "890",
  },
  {
    id: "4", initials: "NJ", colors: ["#43e97b", "#38f9d7"] as [string, string],
    name: "Nour Jaziri", title: "Data Scientist", location: "Monastir, Tunisia",
    exp: "3 years", available: true, saved: false,
    skills: ["Python", "TensorFlow", "SQL", "Tableau"],
    workshots: 3, followers: "430",
  },
  {
    id: "5", initials: "KM", colors: ["#f7971e", "#ffd200"] as [string, string],
    name: "Karim Mansouri", title: "iOS Developer", location: "Ariana, Tunisia",
    exp: "7 years", available: true, saved: true,
    skills: ["Swift", "SwiftUI", "Xcode", "Core Data"],
    workshots: 19, followers: "3.2K",
  },
  {
    id: "6", initials: "FB", colors: ["#ee0979", "#ff6a00"] as [string, string],
    name: "Fatma Ezzahra Ben Ali", title: "Product Manager", location: "Tunis, Tunisia",
    exp: "5 years", available: false, saved: false,
    skills: ["Strategy", "Roadmapping", "Agile", "OKRs"],
    workshots: 7, followers: "1.8K",
  },
  {
    id: "7", initials: "SC", colors: ["#667eea", "#764ba2"] as [string, string],
    name: "Sami Chaabane", title: "DevOps Engineer", location: "Bizerte, Tunisia",
    exp: "4 years", available: true, saved: false,
    skills: ["AWS", "Terraform", "CI/CD", "Kubernetes"],
    workshots: 4, followers: "620",
  },
  {
    id: "8", initials: "MD", colors: ["#11998e", "#38ef7d"] as [string, string],
    name: "Mehdi Derbali", title: "Android Developer", location: "Tunis, Tunisia",
    exp: "5 years", available: true, saved: false,
    skills: ["Kotlin", "Jetpack Compose", "MVVM", "Firebase"],
    workshots: 11, followers: "2.1K",
  },
];

type Candidate = (typeof MOCK_CANDIDATES)[0];

const FILTER_CHIPS = ["All", "Available", "Saved", "Designers", "Engineers", "Remote"] as const;
type FilterKey = (typeof FILTER_CHIPS)[number];

/* ── Gradient Avatar ─────────────────────────────────────────── */
function GradAvatar({
  initials, colors, size = 54, cardBg,
}: { initials: string; colors: [string, string]; size?: number; cardBg: string }) {
  return (
    <LinearGradient
      colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: size + 4, height: size + 4, borderRadius: (size + 4) / 2, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: cardBg, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: cardBg }}>
        <LinearGradient
          colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ width: size - 4, height: size - 4, borderRadius: (size - 4) / 2, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ fontSize: size * 0.3, fontFamily: "Inter_700Bold", color: "#FFF" }}>{initials}</Text>
        </LinearGradient>
      </View>
    </LinearGradient>
  );
}

/* ── Skill chip ──────────────────────────────────────────────── */
function SkillPill({ label, T }: { label: string; T: ReturnType<typeof useHireReelTheme> }) {
  return (
    <View style={[sk.pill, { backgroundColor: T.isDark ? "rgba(83,52,254,0.12)" : "#EDEEFF", borderColor: T.isDark ? "rgba(83,52,254,0.25)" : "rgba(83,52,254,0.15)" }]}>
      <Text style={[sk.text, { color: "#5334FE" }]}>{label}</Text>
    </View>
  );
}
const sk = StyleSheet.create({
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, marginRight: 5, marginBottom: 5 },
  text: { fontSize: 11, fontFamily: "Inter_500Medium" },
});

/* ── Candidate Card ──────────────────────────────────────────── */
function CandidateCard({ item, onSaveToggle }: { item: Candidate; onSaveToggle: (id: string) => void }) {
  const T = useHireReelTheme();
  const visibleSkills = item.skills.slice(0, 3);
  const extra = item.skills.length - 3;

  return (
    <Pressable
      style={[card.wrap, { backgroundColor: T.card, borderColor: T.border }]}
      onPress={() => router.push(`/candidate/${item.id}`)}
    >
      {/* Top row */}
      <View style={card.top}>
        <GradAvatar initials={item.initials} colors={item.colors} size={52} cardBg={T.card} />
        <View style={card.info}>
          <Text style={[card.name, { color: T.text1 }]}>{item.name}</Text>
          <Text style={[card.title, { color: T.text2 }]} numberOfLines={1}>{item.title}</Text>
          <View style={card.locRow}>
            <Feather name="map-pin" size={11} color={T.text3} />
            <Text style={[card.loc, { color: T.text3 }]}>{item.location}</Text>
            <Text style={[card.dot, { color: T.text3 }]}>·</Text>
            <Text style={[card.exp, { color: T.text3 }]}>{item.exp}</Text>
          </View>
        </View>
        <Pressable hitSlop={10} onPress={() => onSaveToggle(item.id)} style={card.saveBtn}>
          <Feather name="bookmark" size={18} color={item.saved ? "#5334FE" : T.text3} fill={item.saved ? "#5334FE" : "none"} />
        </Pressable>
      </View>

      {/* Availability */}
      {item.available && (
        <View style={card.badgeRow}>
          <View style={card.avBadge}>
            <View style={card.avDot} />
            <Text style={card.avText}>Available to hire</Text>
          </View>
        </View>
      )}

      {/* Skills */}
      <View style={card.skillsRow}>
        {visibleSkills.map((s) => <SkillPill key={s} label={s} T={T} />)}
        {extra > 0 && (
          <View style={[sk.pill, { backgroundColor: T.isDark ? "rgba(255,255,255,0.06)" : "#F0F0FA", borderColor: T.border }]}>
            <Text style={[sk.text, { color: T.text2 }]}>+{extra}</Text>
          </View>
        )}
      </View>

      {/* Footer stats */}
      <View style={[card.footer, { borderTopColor: T.border }]}>
        <View style={card.stat}>
          <Feather name="video" size={12} color={T.text3} />
          <Text style={[card.statTxt, { color: T.text2 }]}>{item.workshots} WorkShots</Text>
        </View>
        <View style={card.stat}>
          <Feather name="users" size={12} color={T.text3} />
          <Text style={[card.statTxt, { color: T.text2 }]}>{item.followers} followers</Text>
        </View>
        <Pressable
          style={card.interviewBtn}
          onPress={() => router.push(`/candidate/${item.id}`)}
        >
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={card.interviewGrad}>
            <Feather name="calendar" size={12} color="#FFF" />
            <Text style={card.interviewTxt}>Interview</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </Pressable>
  );
}
const card = StyleSheet.create({
  wrap: { borderRadius: 20, borderWidth: 1, marginHorizontal: 16, marginBottom: 12, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 },
  top: { flexDirection: "row", alignItems: "flex-start", padding: 14, paddingBottom: 8, gap: 12 },
  info: { flex: 1 },
  name: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 2 },
  title: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 4 },
  locRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  loc: { fontSize: 11, fontFamily: "Inter_400Regular" },
  dot: { fontSize: 11 },
  exp: { fontSize: 11, fontFamily: "Inter_400Regular" },
  saveBtn: { padding: 4 },
  badgeRow: { paddingHorizontal: 14, paddingBottom: 8 },
  avBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(39,174,96,0.1)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(39,174,96,0.2)", paddingHorizontal: 9, paddingVertical: 3, alignSelf: "flex-start" },
  avDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#27AE60" },
  avText: { fontSize: 11, fontFamily: "Inter_500Medium", color: "#27AE60" },
  skillsRow: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 14, paddingBottom: 8 },
  footer: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, marginHorizontal: 14, paddingTop: 10, paddingBottom: 12 },
  stat: { flexDirection: "row", alignItems: "center", gap: 4, marginRight: 14 },
  statTxt: { fontSize: 11, fontFamily: "Inter_400Regular" },
  interviewBtn: { marginLeft: "auto", borderRadius: 14, overflow: "hidden" },
  interviewGrad: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6 },
  interviewTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── Main Screen ─────────────────────────────────────────────── */
export default function TalentScreen() {
  const T = useHireReelTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 16 : insets.top;
  const botPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 70;

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("All");
  const [candidates, setCandidates] = useState(MOCK_CANDIDATES);

  const filtered = useMemo(() => {
    let list = candidates;
    if (filter === "Available") list = list.filter((c) => c.available);
    else if (filter === "Saved") list = list.filter((c) => c.saved);
    else if (filter === "Designers") list = list.filter((c) => c.title.toLowerCase().includes("design"));
    else if (filter === "Engineers") list = list.filter((c) => c.title.toLowerCase().includes("engineer") || c.title.toLowerCase().includes("developer"));
    else if (filter === "Remote") list = list; // all in mock
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
      );
    }
    return list;
  }, [candidates, filter, query]);

  const handleSaveToggle = (id: string) => {
    setCandidates((prev) => prev.map((c) => c.id === id ? { ...c, saved: !c.saved } : c));
  };

  return (
    <View style={[s.root, { backgroundColor: T.bg }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 14, backgroundColor: T.bg }]}>
        <View style={s.headerTop}>
          <View>
            <Text style={[s.headerTitle, { color: T.text1 }]}>Talent Pool</Text>
            <Text style={[s.headerSub, { color: T.text2 }]}>{candidates.filter((c) => c.available).length} available now</Text>
          </View>
          <View style={s.headerActions}>
            <Pressable style={[s.iconBtn, { backgroundColor: T.card, borderColor: T.border }]} hitSlop={8}>
              <Feather name="sliders" size={18} color={T.text1} />
            </Pressable>
            <Pressable style={[s.iconBtn, { backgroundColor: T.card, borderColor: T.border }]} hitSlop={8}>
              <Feather name="bell" size={18} color={T.text1} />
            </Pressable>
          </View>
        </View>

        {/* Search bar */}
        <View style={[s.searchBar, { backgroundColor: T.card, borderColor: T.border }]}>
          <Feather name="search" size={16} color={T.text3} />
          <TextInput
            style={[s.searchInput, { color: T.text1 }]}
            placeholder="Search by name, title, skill…"
            placeholderTextColor={T.text3}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Feather name="x" size={15} color={T.text3} />
            </Pressable>
          )}
        </View>

        {/* Filter chips */}
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filtersRow}
          style={s.filtersScroll}
        >
          {FILTER_CHIPS.map((f) => {
            const active = filter === f;
            return (
              <Pressable key={f} onPress={() => setFilter(f)}>
                {active ? (
                  <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.chipActive}>
                    <Text style={s.chipActiveText}>{f}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[s.chip, { backgroundColor: T.card, borderColor: T.border }]}>
                    <Text style={[s.chipText, { color: T.text2 }]}>{f}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* List */}
      {filtered.length === 0 ? (
        <View style={s.empty}>
          <LinearGradient colors={["rgba(83,52,254,0.15)", "rgba(245,48,255,0.1)"]} style={s.emptyIcon}>
            <Feather name="users" size={32} color="#5334FE" />
          </LinearGradient>
          <Text style={[s.emptyTitle, { color: T.text1 }]}>No candidates found</Text>
          <Text style={[s.emptySub, { color: T.text2 }]}>
            Try adjusting your search or filters
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => <CandidateCard item={item} onSaveToggle={handleSaveToggle} />}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: botPad }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={[s.resultsCount, { color: T.text2 }]}>
              {filtered.length} candidate{filtered.length !== 1 ? "s" : ""}
            </Text>
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  headerTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 },
  headerTitle: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  headerActions: { flexDirection: "row", gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: "center", justifyContent: "center" },

  searchBar: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", padding: 0 },

  filtersScroll: { marginBottom: 8 },
  filtersRow: { gap: 8, paddingRight: 16 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  chipActive: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  chipActiveText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#FFF" },

  resultsCount: { fontSize: 12, fontFamily: "Inter_400Regular", marginLeft: 16, marginBottom: 6, marginTop: 4 },

  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 40 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 21 },
});
