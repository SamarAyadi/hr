import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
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
import { CompareCategory, ComparedCandidate, useCompare } from "@/context/CompareContext";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

const ALL_CATEGORIES: (CompareCategory | "All")[] = [
  "All", "UI/UX", "Frontend", "Backend", "Mobile", "Data", "DevOps", "Management", "Other",
];

const JOB_TYPE_OPTIONS  = ["Any", "Designer", "Engineer", "Manager", "Analyst"];
const EXPERTISE_OPTIONS = ["Any", "1 year", "3 year experience", "5+ years", "10+ years"];
const LOCATION_OPTIONS  = ["Any", "USA", "Europe", "Asia", "Remote", "Syria", "UK"];

/* ── Star Row ────────────────────────────────────────────────── */
function StarRow({ rating, onChange }: { rating: number; onChange: (r: number) => void }) {
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={() => onChange(n)} hitSlop={6}>
          <Feather name="star" size={30} color={n <= rating ? "#F5A623" : "#D8D8E8"} />
        </Pressable>
      ))}
    </View>
  );
}

/* ── Dropdown row ────────────────────────────────────────────── */
function DropRow({
  label, value, options, onSelect, T,
}: {
  label: string; value: string; options: string[];
  onSelect: (v: string) => void;
  T: ReturnType<typeof useHireReelTheme>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={dr.wrap}>
      <Text style={[dr.label, { color: T.text2 }]}>{label}</Text>
      <Pressable style={[dr.btn, { backgroundColor: T.isDark ? "rgba(255,255,255,0.06)" : "#F5F6FA", borderColor: T.border }]} onPress={() => setOpen(true)}>
        <Text style={[dr.val, { color: T.text1 }]}>{value}</Text>
        <Feather name="chevron-down" size={16} color={T.text2} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={dr.overlay} onPress={() => setOpen(false)}>
          <View style={[dr.picker, { backgroundColor: T.card, borderColor: T.border }]}>
            {options.map((opt) => (
              <Pressable key={opt} style={[dr.option, { borderBottomColor: T.border }]} onPress={() => { onSelect(opt); setOpen(false); }}>
                <Text style={[dr.optTxt, { color: opt === value ? "#5334FE" : T.text1, fontFamily: opt === value ? "Inter_600SemiBold" : "Inter_400Regular" }]}>{opt}</Text>
                {opt === value && <Feather name="check" size={15} color="#5334FE" />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
const dr = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  val: { fontSize: 14, fontFamily: "Inter_400Regular" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", paddingHorizontal: 32 },
  picker: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  option: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1 },
  optTxt: { fontSize: 15 },
});

/* ── Sort Sheet ──────────────────────────────────────────────── */
function SortSheet({
  visible, sortKey, ratingFilter, onSort, onRating, onClose, T, insets,
}: {
  visible: boolean; sortKey: string; ratingFilter: number;
  onSort: (k: string) => void; onRating: (r: number) => void;
  onClose: () => void;
  T: ReturnType<typeof useHireReelTheme>;
  insets: { bottom: number; top: number; left: number; right: number };
}) {
  const OPTIONS = ["From old to new", "From new to old", "My Rate"];
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={sh.overlay} onPress={onClose}>
        <Pressable style={[sh.sheet, { backgroundColor: T.card }]} onPress={() => {}}>
          <View style={[sh.handle, { backgroundColor: T.border }]} />
          <Text style={[sh.title, { color: T.text1 }]}>Sort</Text>
          {OPTIONS.map((opt) => {
            const active = sortKey === opt;
            return (
              <Pressable key={opt} style={sh.row} onPress={() => onSort(opt)}>
                <View style={[sh.radio, { borderColor: active ? "#5334FE" : T.text3 }]}>
                  {active && <View style={sh.radioDot} />}
                </View>
                <Text style={[sh.rowTxt, { color: T.text1 }]}>{opt}</Text>
              </Pressable>
            );
          })}
          <Text style={[sh.rateLabel, { color: T.text1 }]}>Rate ({ratingFilter}/5)</Text>
          <StarRow rating={ratingFilter} onChange={onRating} />
          <View style={[sh.btnRow, { paddingBottom: insets.bottom + 8 }]}>
            <Pressable style={[sh.cancelBtn, { borderColor: T.border }]} onPress={onClose}>
              <Text style={[sh.cancelTxt, { color: T.text1 }]}>Cancel</Text>
            </Pressable>
            <Pressable style={sh.applyBtnWrap} onPress={onClose}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={sh.applyBtn}>
                <Text style={sh.applyTxt}>Apply</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ── Filter Sheet ────────────────────────────────────────────── */
function FilterSheet({
  visible, jobType, expertise, location, rating,
  onJobType, onExpertise, onLocation, onRating,
  onClose, T, insets,
}: {
  visible: boolean; jobType: string; expertise: string; location: string; rating: number;
  onJobType: (v: string) => void; onExpertise: (v: string) => void;
  onLocation: (v: string) => void; onRating: (r: number) => void;
  onClose: () => void;
  T: ReturnType<typeof useHireReelTheme>;
  insets: { bottom: number; top: number; left: number; right: number };
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={sh.overlay} onPress={onClose}>
        <Pressable style={[sh.sheet, { backgroundColor: T.card }]} onPress={() => {}}>
          <View style={[sh.handle, { backgroundColor: T.border }]} />
          <Text style={[sh.title, { color: T.text1 }]}>Filters</Text>
          <DropRow label="Job Type"  value={jobType}   options={JOB_TYPE_OPTIONS}  onSelect={onJobType}   T={T} />
          <DropRow label="Expertise" value={expertise} options={EXPERTISE_OPTIONS} onSelect={onExpertise} T={T} />
          <DropRow label="Location"  value={location}  options={LOCATION_OPTIONS}  onSelect={onLocation}  T={T} />
          <Text style={[sh.rateLabel, { color: T.text1 }]}>Rate ({rating}/5)</Text>
          <StarRow rating={rating} onChange={onRating} />
          <View style={[sh.btnRow, { paddingBottom: insets.bottom + 8 }]}>
            <Pressable style={[sh.cancelBtn, { borderColor: T.border }]} onPress={onClose}>
              <Text style={[sh.cancelTxt, { color: T.text1 }]}>Cancel</Text>
            </Pressable>
            <Pressable style={sh.applyBtnWrap} onPress={onClose}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={sh.applyBtn}>
                <Text style={sh.applyTxt}>Apply</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
const sh = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 18 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 12 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#5334FE" },
  rowTxt: { fontSize: 15, fontFamily: "Inter_400Regular" },
  rateLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 8, marginBottom: 10 },
  btnRow: { flexDirection: "row", gap: 12, marginTop: 24 },
  cancelBtn: { flex: 1, height: 50, borderRadius: 25, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  cancelTxt: { fontSize: 15, fontFamily: "Inter_500Medium" },
  applyBtnWrap: { flex: 1, borderRadius: 25, overflow: "hidden" },
  applyBtn: { height: 50, alignItems: "center", justifyContent: "center" },
  applyTxt: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── Gradient Avatar ─────────────────────────────────────────── */
function GradAvatar({ initials, colors, size = 50, cardBg }: { initials: string; colors: [string, string]; size?: number; cardBg: string }) {
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: size + 4, height: size + 4, borderRadius: (size + 4) / 2, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: cardBg, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: cardBg }}>
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ width: size - 4, height: size - 4, borderRadius: (size - 4) / 2, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: size * 0.3, fontFamily: "Inter_700Bold", color: "#FFF" }}>{initials}</Text>
        </LinearGradient>
      </View>
    </LinearGradient>
  );
}

/* ── Candidate Row Card ──────────────────────────────────────── */
function CandidateRow({ item, T, onRemove }: { item: ComparedCandidate; T: ReturnType<typeof useHireReelTheme>; onRemove: () => void }) {
  return (
    <Pressable
      style={[cr.card, { backgroundColor: T.card, borderColor: T.border }]}
      onPress={() => router.push(`/candidate/${item.id}`)}
    >
      <GradAvatar initials={item.initials} colors={item.gradColors} size={52} cardBg={T.card} />
      <View style={cr.body}>
        <View style={cr.nameRow}>
          <Text style={[cr.name, { color: T.text1 }]} numberOfLines={1}>{item.name}</Text>
          {item.followed && (
            <View style={cr.followedBadge}>
              <Text style={cr.followedTxt}>Followed</Text>
            </View>
          )}
          {item.available && (
            <View style={cr.avBadge}>
              <Text style={cr.avTxt}>Available to hire</Text>
            </View>
          )}
        </View>
        <Text style={[cr.role, { color: T.text2 }]} numberOfLines={1}>
          {item.title}  ·  {item.exp}
        </Text>
        <View style={cr.locRow}>
          <Feather name="map-pin" size={11} color={T.text3} />
          <Text style={[cr.loc, { color: T.text3 }]} numberOfLines={1}>{item.location}</Text>
        </View>
        {/* Star rating */}
        <View style={cr.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Feather key={n} name="star" size={13} color={n <= item.rating ? "#F5A623" : T.isDark ? "rgba(255,255,255,0.15)" : "#D8D8E8"} />
          ))}
          <Text style={[cr.catText, { color: T.text3 }]}>{item.category}</Text>
        </View>
      </View>
      <Pressable hitSlop={10} onPress={onRemove} style={cr.removeBtn}>
        <Feather name="x" size={16} color={T.text3} />
      </Pressable>
    </Pressable>
  );
}
const cr = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, marginHorizontal: 16, marginBottom: 10, borderRadius: 18, borderWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  body: { flex: 1, gap: 3 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  name: { fontSize: 14, fontFamily: "Inter_700Bold" },
  followedBadge: { borderWidth: 1, borderColor: "rgba(39,174,96,0.5)", borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  followedTxt: { fontSize: 10, fontFamily: "Inter_500Medium", color: "#27AE60" },
  avBadge: { backgroundColor: "rgba(39,174,96,0.1)", borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  avTxt: { fontSize: 10, fontFamily: "Inter_500Medium", color: "#27AE60" },
  role: { fontSize: 12, fontFamily: "Inter_400Regular" },
  locRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  loc: { fontSize: 11, fontFamily: "Inter_400Regular" },
  stars: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  catText: { fontSize: 10, fontFamily: "Inter_400Regular", marginLeft: 4 },
  removeBtn: { padding: 4 },
});

/* ── Empty State ─────────────────────────────────────────────── */
function EmptyState({ T }: { T: ReturnType<typeof useHireReelTheme> }) {
  return (
    <View style={em.wrap}>
      <LinearGradient colors={["rgba(83,52,254,0.12)", "rgba(245,48,255,0.08)"]} style={em.icon}>
        <Feather name="users" size={34} color="#5334FE" />
      </LinearGradient>
      <Text style={[em.title, { color: T.text1 }]}>No candidates yet</Text>
      <Text style={[em.sub, { color: T.text2 }]}>
        Open a candidate profile and tap "Add to Compare" to build your comparison list.
      </Text>
      <Pressable style={em.ctaWrap} onPress={() => router.back()}>
        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={em.cta}>
          <Text style={em.ctaTxt}>Browse Talent</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}
const em = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 36 },
  icon: { width: 86, height: 86, borderRadius: 43, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 21, marginTop: 8 },
  ctaWrap: { borderRadius: 20, overflow: "hidden", marginTop: 20 },
  cta: { paddingHorizontal: 28, paddingVertical: 13 },
  ctaTxt: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── Main Screen ─────────────────────────────────────────────── */
export default function ComparisonScreen() {
  const T = useHireReelTheme();
  const insets = useSafeAreaInsets();
  const { compared, removeFromCompare } = useCompare();
  const topPad = Platform.OS === "web" ? 16 : insets.top;

  const [query, setQuery]           = useState("");
  const [catFilter, setCatFilter]   = useState<CompareCategory | "All">("All");
  const [sortKey, setSortKey]       = useState("From new to old");
  const [sortRating, setSortRating] = useState(0);
  const [filterRating, setFilterRating] = useState(0);
  const [jobType, setJobType]       = useState("Any");
  const [expertise, setExpertise]   = useState("Any");
  const [location, setLocation]     = useState("Any");
  const [showSort, setShowSort]     = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const results = useMemo(() => {
    let list = [...compared];
    if (catFilter !== "All")   list = list.filter((c) => c.category === catFilter);
    if (query.trim())          list = list.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.title.toLowerCase().includes(query.toLowerCase()));
    if (filterRating > 0)      list = list.filter((c) => c.rating >= filterRating);
    if (jobType !== "Any")     list = list.filter((c) => c.title.toLowerCase().includes(jobType.toLowerCase()));
    if (location !== "Any")    list = list.filter((c) => c.location.toLowerCase().includes(location.toLowerCase()));

    if (sortKey === "From old to new") list.sort((a, b) => a.addedAt - b.addedAt);
    else if (sortKey === "From new to old") list.sort((a, b) => b.addedAt - a.addedAt);
    else if (sortKey === "My Rate") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [compared, catFilter, query, filterRating, jobType, location, sortKey]);

  const usedCategories: (CompareCategory | "All")[] = ["All", ...Array.from(new Set(compared.map((c) => c.category))) as CompareCategory[]];

  return (
    <View style={[s.root, { backgroundColor: T.bg }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 14, backgroundColor: T.bg }]}>
        <View style={s.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={[s.backBtn, { backgroundColor: T.card, borderColor: T.border }]}>
            <Feather name="chevron-left" size={20} color={T.text1} />
          </Pressable>
          <Text style={[s.headerTitle, { color: T.text1 }]}>Comparison</Text>
          <Text style={[s.countBadge, { color: T.text2 }]}>{compared.length}</Text>
        </View>

        {/* Search row */}
        <View style={[s.searchRow]}>
          <View style={[s.searchBar, { backgroundColor: T.card, borderColor: T.border }]}>
            <Feather name="search" size={15} color={T.text3} />
            <TextInput
              style={[s.searchInput, { color: T.text1 }]}
              placeholder="Search"
              placeholderTextColor={T.text3}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
            />
          </View>
          <Pressable onPress={() => setShowSort(true)} style={[s.toolBtn, { backgroundColor: T.card, borderColor: T.border }]} hitSlop={6}>
            <Feather name="align-left" size={17} color={T.text1} />
          </Pressable>
          <Pressable onPress={() => setShowFilter(true)} style={[s.toolBtn, { backgroundColor: T.card, borderColor: T.border }]} hitSlop={6}>
            <Feather name="sliders" size={17} color={T.text1} />
          </Pressable>
        </View>

        {/* Category chips */}
        {usedCategories.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipsRow}>
            {usedCategories.map((cat) => {
              const active = catFilter === cat;
              return (
                <Pressable key={cat} onPress={() => setCatFilter(cat)}>
                  <View style={[s.chip, active && s.chipActive, { backgroundColor: active ? "transparent" : T.card, borderColor: active ? "#5334FE" : T.border }]}>
                    {active && <LinearGradient colors={["#5334FE", "#5334FE"]} style={StyleSheet.absoluteFill} />}
                    <Text style={[s.chipTxt, { color: active ? "#FFF" : T.text2 }]}>{cat}</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* List */}
      {compared.length === 0 ? (
        <EmptyState T={T} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <CandidateRow item={item} T={T} onRemove={() => removeFromCompare(item.id)} />
          )}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={[s.noResults, { backgroundColor: T.card, borderColor: T.border }]}>
              <Text style={[s.noResultsTxt, { color: T.text2 }]}>No candidates match your filters</Text>
            </View>
          }
        />
      )}

      <SortSheet
        visible={showSort} sortKey={sortKey} ratingFilter={sortRating}
        onSort={setSortKey} onRating={setSortRating}
        onClose={() => setShowSort(false)} T={T} insets={insets}
      />
      <FilterSheet
        visible={showFilter} jobType={jobType} expertise={expertise}
        location={location} rating={filterRating}
        onJobType={setJobType} onExpertise={setExpertise}
        onLocation={setLocation} onRating={setFilterRating}
        onClose={() => setShowFilter(false)} T={T} insets={insets}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  backBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  countBadge: { fontSize: 15, fontFamily: "Inter_500Medium" },
  searchRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  searchBar: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 14, borderWidth: 1, paddingHorizontal: 12, paddingVertical: Platform.OS === "ios" ? 10 : 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", padding: 0 },
  toolBtn: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  chipsRow: { flexDirection: "row", gap: 8, paddingRight: 16, marginBottom: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  chipActive: { borderColor: "#5334FE" },
  chipTxt: { fontSize: 13, fontFamily: "Inter_500Medium" },
  noResults: { margin: 16, borderRadius: 16, borderWidth: 1, padding: 24, alignItems: "center" },
  noResultsTxt: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
