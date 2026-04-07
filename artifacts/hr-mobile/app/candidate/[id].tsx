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
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import RequestInterviewSheet from "@/components/RequestInterviewSheet";
import { CompareCategory, useCompare } from "@/context/CompareContext";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

const CANDIDATES: Record<string, {
  id: string; name: string; initials: string; gradColors: [string, string];
  title: string; location: string; badge: string;
  followers: string; following: string; workshots: string;
  skills: string[]; bio: string; experience: string; education: string; available: boolean;
}> = {
  "1": { id: "1", name: "Mark Martinez",  initials: "MM", gradColors: ["#5334FE", "#F530FF"], title: "Senior Product Designer",   location: "San Francisco, CA", badge: "Available to hire", followers: "258",  following: "535", workshots: "754",  skills: ["UI/UX Design", "Figma", "Design Systems", "Prototyping", "User Research"], bio: "Passionate product designer with 6+ years crafting user-centered experiences for SaaS and mobile apps.", experience: "6 Years", education: "B.Sc Design",           available: true },
  "2": { id: "2", name: "Sarah Chen",      initials: "SC", gradColors: ["#00C6FB", "#005BEA"], title: "Full Stack Engineer",        location: "New York, NY",      badge: "Open to work",    followers: "412",  following: "289", workshots: "1.2K", skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "AWS"],                    bio: "Full-stack engineer building scalable products. Love clean code and great developer experience.",    experience: "4 Years", education: "B.Sc Computer Science", available: true },
  "3": { id: "3", name: "James Okafor",    initials: "JO", gradColors: ["#F093FB", "#F5576C"], title: "Backend Engineer",           location: "London, UK",        badge: "Available to hire", followers: "189",  following: "432", workshots: "623",  skills: ["Python", "Django", "PostgreSQL", "Docker", "Kubernetes"],                  bio: "Backend engineer passionate about building reliable, scalable infrastructure.",                      experience: "5 Years", education: "M.Sc Software Engineering", available: true },
  "4": { id: "4", name: "Ava Thompson",    initials: "AT", gradColors: ["#43e97b", "#38f9d7"], title: "Data Scientist",             location: "Austin, TX",        badge: "Open to work",    followers: "321",  following: "178", workshots: "445",  skills: ["Python", "Machine Learning", "TensorFlow", "SQL", "Tableau"],              bio: "Data scientist turning complex datasets into actionable insights.",                                  experience: "3 Years", education: "M.Sc Data Science",       available: false },
  "5": { id: "5", name: "Raj Kumar",       initials: "RK", gradColors: ["#f7971e", "#ffd200"], title: "iOS Developer",              location: "Toronto, CA",       badge: "Available to hire", followers: "892",  following: "341", workshots: "1.5K", skills: ["Swift", "SwiftUI", "Xcode", "Core Data", "Firebase"],                      bio: "Senior iOS developer with a passion for pixel-perfect mobile experiences.",                          experience: "7 Years", education: "B.Sc Computer Science", available: true },
  "6": { id: "6", name: "Léa Nguyen",      initials: "LN", gradColors: ["#ee0979", "#ff6a00"], title: "Product Manager",            location: "Paris, FR",         badge: "Open to work",    followers: "634",  following: "215", workshots: "344",  skills: ["Strategy", "Roadmapping", "Agile", "OKRs", "Stakeholder Management"],     bio: "Product leader shipping impact-driven software across Fintech and SaaS.",                           experience: "5 Years", education: "MBA Business",          available: false },
  "7": { id: "7", name: "Daniel Silva",    initials: "DS", gradColors: ["#667eea", "#764ba2"], title: "DevOps Engineer",            location: "Berlin, DE",        badge: "Available to hire", followers: "211",  following: "508", workshots: "632",  skills: ["AWS", "Terraform", "CI/CD", "Kubernetes", "Docker"],                       bio: "DevOps engineer automating everything that can be automated.",                                       experience: "4 Years", education: "B.Sc Systems",          available: true },
  "8": { id: "8", name: "Fatima Williams", initials: "FW", gradColors: ["#11998e", "#38ef7d"], title: "Android Developer",          location: "Lagos, NG",         badge: "Available to hire", followers: "587",  following: "124", workshots: "891",  skills: ["Kotlin", "Jetpack Compose", "MVVM", "Firebase", "Room"],                  bio: "Android developer building fast, polished apps loved by millions.",                                  experience: "5 Years", education: "B.Sc Software Engineering", available: true },
};

const CATEGORIES: CompareCategory[] = ["UI/UX", "Frontend", "Backend", "Mobile", "Data", "DevOps", "Management", "Other"];

/* ── Avatar ─────────────────────────────────────────────────────── */
function GradientAvatar({ initials, colors, size = 100, cardBg }: { initials: string; colors: [string, string]; size?: number; cardBg: string }) {
  return (
    <LinearGradient
      colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: size + 6, height: size + 6, borderRadius: (size + 6) / 2, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: cardBg, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: cardBg }}>
        <LinearGradient
          colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ width: size - 6, height: size - 6, borderRadius: (size - 6) / 2, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ fontSize: size * 0.3, fontFamily: "Inter_700Bold", color: "#FFF" }}>{initials}</Text>
        </LinearGradient>
      </View>
    </LinearGradient>
  );
}

/* ── Stat item ───────────────────────────────────────────────────── */
function StatItem({ value, label }: { value: string; label: string }) {
  const T = useHireReelTheme();
  return (
    <View style={st.item}>
      <Text style={[st.val, { color: T.text1 }]}>{value}</Text>
      <Text style={[st.lbl, { color: T.text2 }]}>{label}</Text>
    </View>
  );
}
const st = StyleSheet.create({
  item: { flex: 1, alignItems: "center" },
  val:  { fontSize: 20, fontFamily: "Inter_700Bold" },
  lbl:  { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});

/* ── Skill chip ──────────────────────────────────────────────────── */
function Chip({ label }: { label: string }) {
  const T = useHireReelTheme();
  return (
    <View style={[ch.chip, { backgroundColor: T.isDark ? "rgba(83,52,254,0.15)" : "#EEEEFF", borderColor: T.isDark ? "rgba(83,52,254,0.3)" : "rgba(83,52,254,0.15)" }]}>
      <Text style={[ch.text, { color: "#5334FE" }]}>{label}</Text>
    </View>
  );
}
const ch = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  text: { fontSize: 13, fontFamily: "Inter_500Medium" },
});

/* ── Add to Compare Sheet ────────────────────────────────────────── */
function AddToCompareSheet({
  visible, candidateName, currentCategory, currentRating,
  onClose, onApply, T, insets,
}: {
  visible: boolean;
  candidateName: string;
  currentCategory: CompareCategory;
  currentRating: number;
  onClose: () => void;
  onApply: (category: CompareCategory, rating: number) => void;
  T: ReturnType<typeof useHireReelTheme>;
  insets: ReturnType<typeof useSafeAreaInsets>;
}) {
  const [category, setCategory] = useState<CompareCategory>(currentCategory);
  const [rating, setRating] = useState(currentRating);

  React.useEffect(() => {
    if (visible) { setCategory(currentCategory); setRating(currentRating); }
  }, [visible, currentCategory, currentRating]);

  const [catOpen, setCatOpen] = useState(false);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={as.overlay} onPress={onClose}>
        <Pressable style={[as.sheet, { backgroundColor: T.card }]} onPress={() => {}}>
          <View style={[as.handle, { backgroundColor: T.border }]} />
          <Text style={[as.title, { color: T.text1 }]}>Add to compare</Text>

          {/* Category */}
          <Text style={[as.label, { color: T.text2 }]}>Categories</Text>
          <Pressable
            style={[as.dropdown, { backgroundColor: T.isDark ? "rgba(255,255,255,0.06)" : "#F5F6FA", borderColor: T.border }]}
            onPress={() => setCatOpen(true)}
          >
            <Text style={[as.dropVal, { color: T.text1 }]}>{category}</Text>
            <Feather name="chevron-down" size={16} color={T.text2} />
          </Pressable>

          {/* Category picker modal */}
          <Modal visible={catOpen} transparent animationType="fade" onRequestClose={() => setCatOpen(false)}>
            <Pressable style={as.pickerOverlay} onPress={() => setCatOpen(false)}>
              <View style={[as.picker, { backgroundColor: T.card, borderColor: T.border }]}>
                {CATEGORIES.map((cat) => (
                  <Pressable key={cat} style={[as.pickerRow, { borderBottomColor: T.border }]}
                    onPress={() => { setCategory(cat); setCatOpen(false); }}>
                    <Text style={[as.pickerTxt, { color: cat === category ? "#5334FE" : T.text1, fontFamily: cat === category ? "Inter_600SemiBold" : "Inter_400Regular" }]}>{cat}</Text>
                    {cat === category && <Feather name="check" size={15} color="#5334FE" />}
                  </Pressable>
                ))}
              </View>
            </Pressable>
          </Modal>

          {/* Star rating */}
          <Text style={[as.label, { color: T.text2 }]}>Rate ({rating}/5)</Text>
          <View style={as.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setRating(n)} hitSlop={8}>
                <Feather name="star" size={34} color={n <= rating ? "#F5A623" : T.isDark ? "rgba(255,255,255,0.15)" : "#D8D8E8"} />
              </Pressable>
            ))}
          </View>

          {/* Buttons */}
          <View style={[as.btnRow, { paddingBottom: insets.bottom + 8 }]}>
            <Pressable style={[as.cancelBtn, { borderColor: T.border }]} onPress={onClose}>
              <Text style={[as.cancelTxt, { color: T.text1 }]}>Cancel</Text>
            </Pressable>
            <Pressable style={as.applyBtnWrap} onPress={() => onApply(category, rating)}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={as.applyBtn}>
                <Text style={as.applyTxt}>Apply</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
const as = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 18 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 20 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  dropdown: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 13, marginBottom: 20 },
  dropVal: { fontSize: 15, fontFamily: "Inter_400Regular" },
  pickerOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", paddingHorizontal: 32 },
  picker: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  pickerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1 },
  pickerTxt: { fontSize: 15 },
  stars: { flexDirection: "row", gap: 10, marginBottom: 24 },
  btnRow: { flexDirection: "row", gap: 12 },
  cancelBtn: { flex: 1, height: 52, borderRadius: 26, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  cancelTxt: { fontSize: 15, fontFamily: "Inter_500Medium" },
  applyBtnWrap: { flex: 1, borderRadius: 26, overflow: "hidden" },
  applyBtn: { height: 52, alignItems: "center", justifyContent: "center" },
  applyTxt: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── Main screen ─────────────────────────────────────────────────── */
export default function CandidateProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const T = useHireReelTheme();
  const { isCompared, addToCompare, removeFromCompare } = useCompare();
  const candidate = CANDIDATES[id ?? "1"] ?? CANDIDATES["1"];
  const [followed, setFollowed] = useState(false);
  const [showInterviewSheet, setShowInterviewSheet] = useState(false);
  const [showCompareSheet, setShowCompareSheet] = useState(false);
  const [sent, setSent] = useState(false);
  const [compareCategory, setCompareCategory] = useState<CompareCategory>("UI/UX");
  const [compareRating, setCompareRating] = useState(0);

  const topPad = Platform.OS === "web" ? 16 : insets.top;
  const botPad = Math.max(insets.bottom + 16, 28);

  const compared = isCompared(candidate.id);

  const infoBg1 = T.isDark ? "rgba(245,166,35,0.15)" : "#FFF9E8";
  const infoBg2 = T.isDark ? "rgba(83,52,254,0.15)"  : "#EDE7FF";

  const handleCompareApply = (category: CompareCategory, rating: number) => {
    setCompareCategory(category);
    setCompareRating(rating);
    addToCompare({
      id: candidate.id,
      name: candidate.name,
      initials: candidate.initials,
      gradColors: candidate.gradColors,
      title: candidate.title,
      location: candidate.location,
      exp: candidate.experience,
      available: candidate.available,
      category,
      rating,
      followed,
    });
    setShowCompareSheet(false);
  };

  const handleComparePress = () => {
    if (compared) {
      removeFromCompare(candidate.id);
    } else {
      setShowCompareSheet(true);
    }
  };

  return (
    <View style={[p.root, { backgroundColor: T.bg }]}>
      <ScrollView
        contentContainerStyle={[p.scroll, { paddingTop: topPad + 12, paddingBottom: botPad + 80 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Back + Compare navigation */}
        <View style={p.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <View style={[p.backCircle, { backgroundColor: T.backCircle }]}>
              <Feather name="chevron-left" size={20} color={T.text1} />
            </View>
          </Pressable>
          <Pressable onPress={() => router.push("/comparison")} hitSlop={8} style={[p.compareNav, { backgroundColor: T.card, borderColor: T.border }]}>
            <Feather name="bar-chart-2" size={14} color="#5334FE" />
            <Text style={p.compareNavTxt}>Compare List</Text>
          </Pressable>
        </View>

        {/* Avatar */}
        <View style={p.avatarWrap}>
          <GradientAvatar
            initials={candidate.initials}
            colors={candidate.gradColors}
            size={104}
            cardBg={T.card}
          />
        </View>

        {/* Name + title + location */}
        <Text style={[p.name, { color: T.text1 }]}>{candidate.name}</Text>
        <Text style={[p.title, { color: T.text2 }]}>{candidate.title}</Text>
        <View style={p.locRow}>
          <Feather name="map-pin" size={13} color={T.text2} />
          <Text style={[p.locText, { color: T.text2 }]}>{candidate.location}</Text>
        </View>

        {/* Badge */}
        {candidate.available && (
          <View style={p.badge}>
            <View style={p.badgeDot} />
            <Text style={p.badgeText}>{candidate.badge}</Text>
          </View>
        )}

        {/* Action row */}
        <View style={p.actionRow}>
          <Pressable style={[p.iconBtn, { backgroundColor: T.card, borderColor: T.border }]}>
            <Feather name="bookmark" size={18} color={T.text2} />
          </Pressable>
          <Pressable
            style={[
              p.followBtn,
              { backgroundColor: T.card, borderColor: T.border },
              followed && { borderColor: "rgba(83,52,254,0.35)", backgroundColor: T.isDark ? "rgba(83,52,254,0.15)" : "#EEEEFF" },
            ]}
            onPress={() => setFollowed(!followed)}
          >
            <Feather name="user-plus" size={16} color={followed ? "#5334FE" : T.text2} />
            <Text style={[p.followTxt, { color: followed ? "#5334FE" : T.text2 }]}>
              {followed ? "Following" : "Follow"}
            </Text>
          </Pressable>
          <Pressable style={[p.iconBtn, { backgroundColor: T.card, borderColor: T.border }]}>
            <Feather name="phone" size={18} color={T.text2} />
          </Pressable>
        </View>

        {/* Add to Compare button */}
        <Pressable
          style={[
            p.compareBtn,
            { borderColor: compared ? "#5334FE" : T.border },
            compared
              ? { backgroundColor: T.isDark ? "rgba(83,52,254,0.15)" : "#EEEEFF" }
              : { backgroundColor: T.card },
          ]}
          onPress={handleComparePress}
        >
          <Feather name={compared ? "check-circle" : "plus-circle"} size={16} color={compared ? "#5334FE" : T.text2} />
          <Text style={[p.compareBtnTxt, { color: compared ? "#5334FE" : T.text2 }]}>
            {compared ? "Added to compare" : "Add to compare"}
          </Text>
        </Pressable>

        {/* Stats */}
        <View style={[p.statsRow, { backgroundColor: T.card, borderColor: T.border }]}>
          <StatItem value={candidate.followers} label="Followers" />
          <View style={[p.statDiv, { backgroundColor: T.divider }]} />
          <StatItem value={candidate.following} label="Following" />
          <View style={[p.statDiv, { backgroundColor: T.divider }]} />
          <StatItem value={candidate.workshots} label="WorkShots" />
        </View>

        {/* Bio */}
        <View style={p.section}>
          <Text style={[p.sectionTitle, { color: T.text1 }]}>About</Text>
          <Text style={[p.bio, { color: T.text2 }]}>{candidate.bio}</Text>
        </View>

        {/* Skills */}
        <View style={p.section}>
          <Text style={[p.sectionTitle, { color: T.text1 }]}>Skills</Text>
          <View style={p.chips}>
            {candidate.skills.map((s) => <Chip key={s} label={s} />)}
          </View>
        </View>

        {/* Info cards */}
        <View style={p.infoRow}>
          <View style={[p.infoCard, { backgroundColor: infoBg1 }]}>
            <Feather name="briefcase" size={16} color="#F5A623" />
            <Text style={[p.infoLabel, { color: T.text2 }]}>Experience</Text>
            <Text style={[p.infoValue, { color: T.text1 }]}>{candidate.experience}</Text>
          </View>
          <View style={[p.infoCard, { backgroundColor: infoBg2 }]}>
            <Feather name="book" size={16} color="#5334FE" />
            <Text style={[p.infoLabel, { color: T.text2 }]}>Education</Text>
            <Text style={[p.infoValue, { color: T.text1 }]}>{candidate.education}</Text>
          </View>
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={[p.bottom, { paddingBottom: botPad, backgroundColor: T.bg, borderTopColor: T.border }]}>
        {sent ? (
          <View style={p.sentRow}>
            <Feather name="check-circle" size={18} color="#27AE60" />
            <Text style={p.sentText}>Interview request sent!</Text>
          </View>
        ) : (
          <View style={p.btnShadow}>
            <Pressable style={p.btnClip} onPress={() => setShowInterviewSheet(true)}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={p.btnGrad}>
                <Feather name="calendar" size={18} color="#FFF" />
                <Text style={p.btnText}>Request Interview</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
      </View>

      <RequestInterviewSheet
        visible={showInterviewSheet}
        candidateName={candidate.name}
        onClose={() => setShowInterviewSheet(false)}
        onSent={() => setSent(true)}
      />

      <AddToCompareSheet
        visible={showCompareSheet}
        candidateName={candidate.name}
        currentCategory={compareCategory}
        currentRating={compareRating}
        onClose={() => setShowCompareSheet(false)}
        onApply={handleCompareApply}
        T={T}
        insets={insets}
      />
    </View>
  );
}

const p = StyleSheet.create({
  root:   { flex: 1 },
  scroll: { paddingHorizontal: 20, alignItems: "center" },

  topBar:     { flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%", marginBottom: 16 },
  backCircle: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  compareNav: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  compareNavTxt: { fontSize: 12, fontFamily: "Inter_500Medium", color: "#5334FE" },

  avatarWrap: { marginBottom: 14, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },

  name:    { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  title:   { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 4, textAlign: "center" },
  locRow:  { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  locText: { fontSize: 13, fontFamily: "Inter_400Regular" },

  badge:     { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(39,174,96,0.12)", borderRadius: 20, borderWidth: 1, borderColor: "rgba(39,174,96,0.25)", paddingHorizontal: 12, paddingVertical: 5, marginTop: 12 },
  badgeDot:  { width: 7, height: 7, borderRadius: 3.5, backgroundColor: "#27AE60" },
  badgeText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#27AE60" },

  actionRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 20 },
  iconBtn:   { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  followBtn: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 22, borderWidth: 1.5 },
  followTxt: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  compareBtn: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5 },
  compareBtnTxt: { fontSize: 14, fontFamily: "Inter_500Medium" },

  statsRow: { flexDirection: "row", width: "100%", marginTop: 20, paddingVertical: 16, borderRadius: 18, borderWidth: 1 },
  statDiv:  { width: 1, marginVertical: 4 },

  section:      { width: "100%", marginTop: 20 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 10 },
  bio:          { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  chips:        { flexDirection: "row", flexWrap: "wrap", gap: 8 },

  infoRow:   { flexDirection: "row", gap: 12, width: "100%", marginTop: 20 },
  infoCard:  { flex: 1, borderRadius: 16, padding: 16, gap: 6 },
  infoLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 15, fontFamily: "Inter_700Bold" },

  bottom:    { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  btnShadow: { borderRadius: 30, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.38, shadowRadius: 16, elevation: 10 },
  btnClip:   { borderRadius: 30, overflow: "hidden" },
  btnGrad:   { height: 54, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  btnText:   { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFF" },

  sentRow:  { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 54, backgroundColor: "#E8FFF3", borderRadius: 30, borderWidth: 1, borderColor: "rgba(39,174,96,0.25)" },
  sentText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#27AE60" },
});
