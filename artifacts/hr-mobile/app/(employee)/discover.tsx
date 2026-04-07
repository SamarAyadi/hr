import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/* ── Constants ─────────────────────────────────────────────────── */
const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG = "#080C1E";
const CARD_BG = "rgba(255,255,255,0.05)";
const BORDER = "rgba(255,255,255,0.08)";
const TAB_BAR_H = Platform.OS === "web" ? 84 : 60;
const RECENT_KEY = "@hirereel_recent_searches";

/* ── Mock data ─────────────────────────────────────────────────── */
const POPULAR_SEARCHES = [
  "UX Writing", "Software Engineer", "UX Writing",
  "Frontend", "UI/UX Designer", "Mark Martinez",
];

const POPULAR_WORKSHOTS = [
  { id: "w1", views: "381", likes: "125", dur: "1:40", colors: ["#1A0A3A", "#3B1F6A"] as [string,string] },
  { id: "w2", views: "500", likes: "198", dur: "1:20", colors: ["#0A2040", "#1B4A8A"] as [string,string] },
  { id: "w3", views: "145", likes: "60",  dur: "0:58", colors: ["#1A2010", "#3B5A20"] as [string,string] },
  { id: "w4", views: "280", likes: "90",  dur: "2:10", colors: ["#2A0A1A", "#6A1F3B"] as [string,string] },
  { id: "w5", views: "320", likes: "110", dur: "1:55", colors: ["#0A1A30", "#1F3A6A"] as [string,string] },
  { id: "w6", views: "190", likes: "70",  dur: "1:15", colors: ["#2A1A00", "#6A4A10"] as [string,string] },
  { id: "w7", views: "420", likes: "160", dur: "2:30", colors: ["#0A2030", "#1B5060"] as [string,string] },
  { id: "w8", views: "260", likes: "85",  dur: "1:05", colors: ["#1A0A20", "#4A1F5A"] as [string,string] },
  { id: "w9", views: "310", likes: "105", dur: "1:45", colors: ["#002010", "#0A4A28"] as [string,string] },
];

type PersonResult = {
  id: string;
  name: string;
  initials: string;
  gradColors: [string, string];
  title: string;
  years: string;
  location: string;
  followed: boolean;
  available: boolean;
};

const PEOPLE_RESULTS: PersonResult[] = [
  {
    id: "p1",
    name: "Youssef Ben Ali",
    initials: "YB",
    gradColors: ["#5334FE", "#7B5FFF"],
    title: "UI/UX Designer",
    years: "+8 Years",
    location: "Tunis, Tunisia",
    followed: true,
    available: true,
  },
  {
    id: "p2",
    name: "Ahmed Gharbi",
    initials: "AG",
    gradColors: ["#0A3060", "#1B5E9E"],
    title: "UI/UX Designer",
    years: "+5 Years",
    location: "Sfax, Tunisia",
    followed: true,
    available: true,
  },
  {
    id: "p3",
    name: "Sami Chaabane",
    initials: "SC",
    gradColors: ["#0D3A28", "#1A6B4A"],
    title: "UI/UX Designer",
    years: "+8 Years",
    location: "Sousse, Tunisia",
    followed: false,
    available: true,
  },
];

const RESULT_WORKSHOTS = POPULAR_WORKSHOTS.slice(0, 3);

const FILTER_CHIPS = ["Available Only", "Senior", "Remotely"];

/* ════════════════════════════════════════════════════════════════
   STYLES — defined BEFORE components so React Compiler can resolve
   all references without forward-reference / TDZ issues.
════════════════════════════════════════════════════════════════ */

/* Main screen */
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: BORDER,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 14,
  },
  searchBar: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchBarFocused: {
    borderColor: "rgba(83,52,254,0.5)",
    backgroundColor: "rgba(83,52,254,0.08)",
  },
  searchIcon: { flexShrink: 0 },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#FFFFFF",
    paddingVertical: 0,
    ...(Platform.OS === "web" ? { outlineStyle: "none" } as any : {}),
  },
  searchAction: { padding: 2 },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.35)",
  },
  filterGrad: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  filterChipsWrap: { marginBottom: 14 },
  filterChipsScroll: { paddingHorizontal: 16, gap: 8 },

  scrollContent: { paddingHorizontal: 16, paddingTop: 2 },

  grid3: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },

  suggestionsWrap: { gap: 24 },
  suggestSection: { gap: 12 },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },

  peopleList: { gap: 10, marginBottom: 20 },

  hScroll: { gap: 10, paddingBottom: 4 },
});

/* Section header */
const sh = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 4,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
    letterSpacing: -0.1,
  },
  action: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#8B7AFF",
  },
});

/* Search chip */
const sc = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  removeBtn: { padding: 1 },
});

/* Filter chip (active) */
const fc = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(83,52,254,0.15)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.35)",
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.8)",
  },
});

/* Person result card */
const pr = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD_BG,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 12,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  info: { flex: 1, gap: 3 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    flexShrink: 1,
  },
  followedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(56,239,125,0.12)",
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  followedText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: "#38EF7D",
  },
  unfollowedBadge: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  unfollowedText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.5)",
  },
  titleText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
  },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  locationText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.35)",
  },
  availBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(56,239,125,0.1)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(56,239,125,0.25)",
    paddingVertical: 4,
    paddingHorizontal: 7,
    flexShrink: 0,
  },
  availDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#38EF7D",
  },
  availText: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    color: "#38EF7D",
  },
});

/* Workshot card — grid (3-col) */
const wc = StyleSheet.create({
  card: { borderRadius: 12, overflow: "hidden" },
  grad: { flex: 1, justifyContent: "space-between", padding: 6 },
  durBadge: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 5,
  },
  durText: { fontSize: 9, fontFamily: "Inter_500Medium", color: "#FFFFFF" },
  footer: { flexDirection: "row", gap: 6 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  statText: { fontSize: 9, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)" },
});

/* Workshot card — horizontal strip */
const wch = StyleSheet.create({
  card: {
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: "hidden",
  },
  grad: { flex: 1, justifyContent: "space-between", padding: 8 },
  durBadge: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 5,
  },
  durText: { fontSize: 9, fontFamily: "Inter_500Medium", color: "#FFFFFF" },
  footer: { flexDirection: "row", gap: 6 },
});

/* ── Sub-components ─────────────────────────────────────────────── */

/** Single workshot card for the 3-column Popular grid */
function WorkshotCard({
  item,
  width,
}: {
  item: (typeof POPULAR_WORKSHOTS)[0];
  width: number;
}) {
  return (
    <View style={[wc.card, { width, height: width * 1.4 }]}>
      <LinearGradient
        colors={item.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={wc.grad}
      >
        <View style={wc.durBadge}>
          <Text style={wc.durText}>{item.dur}</Text>
        </View>
        <View style={wc.footer}>
          <View style={wc.statRow}>
            <Feather name="eye" size={9} color="rgba(255,255,255,0.7)" />
            <Text style={wc.statText}>{item.views}</Text>
          </View>
          <View style={wc.statRow}>
            <Feather name="heart" size={9} color="rgba(255,255,255,0.7)" />
            <Text style={wc.statText}>{item.likes}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

/** Horizontal workshot card (results strip) */
function WorkshotCardH({ item }: { item: (typeof POPULAR_WORKSHOTS)[0] }) {
  return (
    <View style={wch.card}>
      <LinearGradient
        colors={item.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={wch.grad}
      >
        <View style={wch.durBadge}>
          <Text style={wch.durText}>{item.dur}</Text>
        </View>
        <View style={wch.footer}>
          <View style={wc.statRow}>
            <Feather name="eye" size={9} color="rgba(255,255,255,0.7)" />
            <Text style={wc.statText}>{item.views}</Text>
          </View>
          <View style={wc.statRow}>
            <Feather name="heart" size={9} color="rgba(255,255,255,0.7)" />
            <Text style={wc.statText}>{item.likes}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

/** Suggestion chip (recent / popular) */
function SearchChip({
  label,
  onPress,
  onRemove,
}: {
  label: string;
  onPress: () => void;
  onRemove?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [sc.chip, pressed && { opacity: 0.7 }]}
    >
      <Feather name="search" size={11} color="rgba(255,255,255,0.45)" />
      <Text style={sc.label}>{label}</Text>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={6} style={sc.removeBtn}>
          <Feather name="x" size={11} color="rgba(255,255,255,0.35)" />
        </Pressable>
      )}
    </Pressable>
  );
}

/** Active filter chip (results state) */
function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <View style={fc.chip}>
      <Text style={fc.label}>{label}</Text>
      <Pressable onPress={onRemove} hitSlop={6}>
        <Feather name="x" size={11} color="rgba(255,255,255,0.5)" />
      </Pressable>
    </View>
  );
}

/** Section header */
function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={sh.row}>
      <Text style={sh.title}>{title}</Text>
      {action && (
        <Pressable onPress={onAction}>
          <Text style={sh.action}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Person result card */
function PersonResultCard({ person }: { person: PersonResult }) {
  return (
    <Pressable
      style={({ pressed }) => [pr.card, pressed && { opacity: 0.85 }]}
      onPress={() => {}}
    >
      <LinearGradient
        colors={person.gradColors}
        style={pr.avatar}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={pr.avatarText}>{person.initials}</Text>
      </LinearGradient>

      <View style={pr.info}>
        <View style={pr.nameRow}>
          <Text style={pr.name} numberOfLines={1}>{person.name}</Text>
          {person.followed ? (
            <View style={pr.followedBadge}>
              <Feather name="user-check" size={9} color="#38EF7D" />
              <Text style={pr.followedText}>Followed</Text>
            </View>
          ) : (
            <View style={pr.unfollowedBadge}>
              <Text style={pr.unfollowedText}>Unfollow</Text>
            </View>
          )}
        </View>
        <Text style={pr.titleText}>{person.title} · {person.years}</Text>
        <View style={pr.locationRow}>
          <Feather name="map-pin" size={10} color="rgba(255,255,255,0.35)" />
          <Text style={pr.locationText}>{person.location}</Text>
        </View>
      </View>

      {person.available && (
        <View style={pr.availBadge}>
          <View style={pr.availDot} />
          <Text style={pr.availText}>Available</Text>
        </View>
      )}
    </Pressable>
  );
}

/* ════════════════════════════════════════════════════════════════
   MAIN SCREEN
════════════════════════════════════════════════════════════════ */
export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const contentW = Math.min(winW, 480);

  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeQuery, setActiveQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>(["Available Only", "Senior", "Remotely"]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<TextInput>(null);

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 0 : insets.bottom;

  const COL = 3;
  const GAP = 6;
  const CARD_W = (contentW - 32 - GAP * (COL - 1)) / COL;

  useEffect(() => {
    AsyncStorage.getItem(RECENT_KEY).then((val) => {
      if (val) {
        try { setRecentSearches(JSON.parse(val)); } catch {}
      }
    });
  }, []);

  const saveRecent = useCallback(async (searches: string[]) => {
    setRecentSearches(searches);
    await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(searches));
  }, []);

  const addRecent = useCallback((term: string) => {
    if (!term.trim()) return;
    const next = [term, ...recentSearches.filter((r) => r !== term)].slice(0, 8);
    saveRecent(next);
  }, [recentSearches, saveRecent]);

  const removeRecent = useCallback((term: string) => {
    saveRecent(recentSearches.filter((r) => r !== term));
  }, [recentSearches, saveRecent]);

  const handleSubmit = useCallback(() => {
    if (!query.trim()) return;
    addRecent(query.trim());
    setActiveQuery(query.trim());
    inputRef.current?.blur();
  }, [query, addRecent]);

  const handleChipPress = useCallback((term: string) => {
    setQuery(term);
    addRecent(term);
    setActiveQuery(term);
    inputRef.current?.blur();
  }, [addRecent]);

  const handleClear = useCallback(() => {
    setQuery("");
    setActiveQuery("");
    inputRef.current?.focus();
  }, []);

  const removeFilter = useCallback((f: string) => {
    setActiveFilters((prev) => prev.filter((x) => x !== f));
  }, []);

  const isTyping = focused;
  const isResults = !focused && activeQuery.length > 0;
  const isDefault = !focused && activeQuery.length === 0;

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <LinearGradient
        colors={["#0C0A22", "#080C1E", "#060810"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── HEADER ─────────────────────────────────────────────── */}
      <View style={[s.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={8}>
          <Feather name="chevron-left" size={20} color="rgba(255,255,255,0.8)" />
        </Pressable>
        <Text style={s.headerTitle}>Search</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* ── SEARCH BAR ─────────────────────────────────────────── */}
      <View style={s.searchRow}>
        <View style={[s.searchBar, focused && s.searchBarFocused]}>
          <Feather name="search" size={16} color="rgba(255,255,255,0.4)" style={s.searchIcon} />
          <TextInput
            ref={inputRef}
            style={s.searchInput}
            placeholder="Search"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={query}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 ? (
            <Pressable onPress={handleClear} hitSlop={8} style={s.searchAction}>
              <Feather name="x" size={15} color="rgba(255,255,255,0.5)" />
            </Pressable>
          ) : (
            <Pressable hitSlop={8} style={s.searchAction}>
              <Feather name="mic" size={15} color="rgba(255,255,255,0.45)" />
            </Pressable>
          )}
        </View>

        <Pressable style={s.filterBtn} hitSlop={4}>
          <LinearGradient
            colors={["rgba(83,52,254,0.3)", "rgba(245,48,255,0.3)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.filterGrad}
          >
            <Feather name="sliders" size={16} color="rgba(255,255,255,0.8)" />
          </LinearGradient>
        </Pressable>
      </View>

      {/* ── ACTIVE FILTER CHIPS (Results state) ─────────────────── */}
      {isResults && activeFilters.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filterChipsScroll}
          style={s.filterChipsWrap}
        >
          {activeFilters.map((f) => (
            <FilterChip key={f} label={f} onRemove={() => removeFilter(f)} />
          ))}
        </ScrollView>
      )}

      {/* ── CONTENT ─────────────────────────────────────────────── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          s.scrollContent,
          { paddingBottom: TAB_BAR_H + botPad + 16 },
        ]}
      >
        {/* STATE 1 — DEFAULT: Popular WorkShots grid */}
        {isDefault && (
          <View>
            <SectionHeader title="Popular WorkShots" />
            <View style={s.grid3}>
              {POPULAR_WORKSHOTS.map((item) => (
                <WorkshotCard key={item.id} item={item} width={CARD_W} />
              ))}
            </View>
          </View>
        )}

        {/* STATE 2 — TYPING: Recent + Popular Search chips */}
        {isTyping && (
          <View style={s.suggestionsWrap}>
            {recentSearches.length > 0 && (
              <View style={s.suggestSection}>
                <SectionHeader
                  title="Recent"
                  action="Clear All"
                  onAction={() => saveRecent([])}
                />
                <View style={s.chipsWrap}>
                  {recentSearches.map((r) => (
                    <SearchChip
                      key={r}
                      label={r}
                      onPress={() => handleChipPress(r)}
                      onRemove={() => removeRecent(r)}
                    />
                  ))}
                </View>
              </View>
            )}

            <View style={s.suggestSection}>
              <SectionHeader title="Popular Search" />
              <View style={s.chipsWrap}>
                {POPULAR_SEARCHES.map((p, i) => (
                  <SearchChip
                    key={`${p}-${i}`}
                    label={p}
                    onPress={() => handleChipPress(p)}
                  />
                ))}
              </View>
            </View>
          </View>
        )}

        {/* STATE 3 — RESULTS: People + WorkShots */}
        {isResults && (
          <View>
            <SectionHeader title="Recent" />
            <View style={s.peopleList}>
              {PEOPLE_RESULTS.map((p) => (
                <PersonResultCard key={p.id} person={p} />
              ))}
            </View>

            <SectionHeader title="WorkShots" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.hScroll}
            >
              {RESULT_WORKSHOTS.map((item) => (
                <WorkshotCardH key={item.id} item={item} />
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
