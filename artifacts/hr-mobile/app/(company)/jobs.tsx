import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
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
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

/* ── Types ───────────────────────────────────────────────────── */
type JobStatus = "open" | "closed" | "draft";
type JobType   = "Full-time" | "Part-time" | "Contract" | "Remote" | "Internship";

interface Job {
  id: string;
  title: string;
  type: JobType;
  location: string;
  applicants: number;
  status: JobStatus;
  postedDays: number;
  salary: string;
  description: string;
}

/* ── Mock Data ───────────────────────────────────────────────── */
const INITIAL_JOBS: Job[] = [
  {
    id: "1", title: "Senior UI/UX Designer", type: "Full-time", location: "San Francisco, CA",
    applicants: 24, status: "open", postedDays: 3, salary: "$90K – $120K",
    description: "We're looking for a talented designer to lead our product design efforts.",
  },
  {
    id: "2", title: "Full Stack Engineer", type: "Remote", location: "Remote (Worldwide)",
    applicants: 47, status: "open", postedDays: 7, salary: "$100K – $140K",
    description: "Join our engineering team to build scalable web and mobile products.",
  },
  {
    id: "3", title: "Product Manager", type: "Full-time", location: "New York, NY",
    applicants: 31, status: "open", postedDays: 12, salary: "$110K – $145K",
    description: "Drive product strategy and execution across our platform.",
  },
  {
    id: "4", title: "Data Analyst", type: "Contract", location: "Chicago, IL",
    applicants: 18, status: "closed", postedDays: 30, salary: "$70K – $90K",
    description: "Analyse user data to surface growth and retention insights.",
  },
  {
    id: "5", title: "Marketing Intern", type: "Internship", location: "Austin, TX",
    applicants: 9, status: "draft", postedDays: 0, salary: "$20/hr",
    description: "Support our marketing campaigns and content creation.",
  },
];

const JOB_TYPES: JobType[] = ["Full-time", "Part-time", "Contract", "Remote", "Internship"];

function typeColor(t: JobType) {
  switch (t) {
    case "Full-time":  return { bg: "rgba(83,52,254,0.12)",  text: "#5334FE" };
    case "Part-time":  return { bg: "rgba(245,48,255,0.12)", text: "#F530FF" };
    case "Contract":   return { bg: "rgba(245,166,35,0.15)", text: "#F5A623" };
    case "Remote":     return { bg: "rgba(39,174,96,0.12)",  text: "#27AE60" };
    case "Internship": return { bg: "rgba(52,152,219,0.12)", text: "#3498DB" };
  }
}

function statusConfig(st: JobStatus) {
  switch (st) {
    case "open":   return { label: "Open",   color: "#27AE60", bg: "rgba(39,174,96,0.12)" };
    case "closed": return { label: "Closed", color: "#E74C3C", bg: "rgba(231,76,60,0.12)" };
    case "draft":  return { label: "Draft",  color: "#F5A623", bg: "rgba(245,166,35,0.12)" };
  }
}

function relativeDate(days: number) {
  if (days === 0) return "Draft";
  if (days === 1) return "Posted today";
  if (days < 7)  return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

/* ── 3-dot menu ──────────────────────────────────────────────── */
function JobMenu({
  job, T, onEdit, onToggleStatus, onDelete,
}: {
  job: Job;
  T: ReturnType<typeof useHireReelTheme>;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Pressable hitSlop={10} onPress={() => setOpen(true)} style={menu.trigger}>
        <Feather name="more-vertical" size={18} color={T.text2} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={menu.overlay} onPress={() => setOpen(false)}>
          <View style={[menu.sheet, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={[menu.jobTitle, { color: T.text1 }]} numberOfLines={1}>{job.title}</Text>
            <View style={[menu.divider, { backgroundColor: T.border }]} />
            {[
              { icon: "eye" as const,            label: "View Applicants", action: () => { setOpen(false); } },
              { icon: "edit-2" as const,          label: "Edit Job",       action: () => { setOpen(false); onEdit(); } },
              { icon: job.status === "open" ? "x-circle" as const : "check-circle" as const,
                label: job.status === "open" ? "Close Listing" : "Reopen Listing",
                action: () => { setOpen(false); onToggleStatus(); } },
              { icon: "trash-2" as const,         label: "Delete",         action: () => { setOpen(false); onDelete(); }, danger: true },
            ].map((item) => (
              <Pressable key={item.label} style={menu.row} onPress={item.action}>
                <Feather name={item.icon} size={16} color={item.danger ? "#E74C3C" : T.text1} />
                <Text style={[menu.label, { color: item.danger ? "#E74C3C" : T.text1 }]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
const menu = StyleSheet.create({
  trigger: { padding: 4 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", alignItems: "center", padding: 32 },
  sheet: { width: "100%", borderRadius: 20, borderWidth: 1, paddingVertical: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  jobTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", paddingHorizontal: 18, paddingVertical: 10 },
  divider: { height: 1, marginHorizontal: 0, marginBottom: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingVertical: 13 },
  label: { fontSize: 15, fontFamily: "Inter_500Medium" },
});

/* ── Create / Edit Job Sheet ─────────────────────────────────── */
function JobFormSheet({
  visible, initial, onClose, onSave, T, insets,
}: {
  visible: boolean;
  initial?: Job | null;
  onClose: () => void;
  onSave: (j: Partial<Job>) => void;
  T: ReturnType<typeof useHireReelTheme>;
  insets: ReturnType<typeof useSafeAreaInsets>;
}) {
  const [title, setTitle]       = useState(initial?.title       ?? "");
  const [type, setType]         = useState<JobType>(initial?.type ?? "Full-time");
  const [location, setLocation] = useState(initial?.location    ?? "");
  const [salary, setSalary]     = useState(initial?.salary      ?? "");
  const [desc, setDesc]         = useState(initial?.description ?? "");

  React.useEffect(() => {
    if (visible) {
      setTitle(initial?.title       ?? "");
      setType(initial?.type         ?? "Full-time");
      setLocation(initial?.location ?? "");
      setSalary(initial?.salary     ?? "");
      setDesc(initial?.description  ?? "");
    }
  }, [visible, initial]);

  const canSave = title.trim().length > 0 && location.trim().length > 0;

  const inputStyle = [form.input, { backgroundColor: T.inputBg, borderColor: T.border, color: T.text1 }];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: T.bg }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Sheet header */}
        <View style={[form.header, { paddingTop: insets.top + 16, borderBottomColor: T.border, backgroundColor: T.bg }]}>
          <Pressable onPress={onClose} hitSlop={10} style={form.headerBtn}>
            <Text style={[form.cancel, { color: T.text2 }]}>Cancel</Text>
          </Pressable>
          <Text style={[form.headerTitle, { color: T.text1 }]}>{initial ? "Edit Job" : "New Job Listing"}</Text>
          <Pressable
            onPress={() => canSave && onSave({ title, type, location, salary, description: desc })}
            hitSlop={10} style={form.headerBtn}
            disabled={!canSave}
          >
            <LinearGradient
              colors={canSave ? BRAND : ["#888", "#888"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={form.saveChip}
            >
              <Text style={form.saveText}>{initial ? "Update" : "Post"}</Text>
            </LinearGradient>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={[form.body, { paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[form.label, { color: T.text2 }]}>Job Title *</Text>
          <TextInput
            style={inputStyle} placeholder="e.g. Senior iOS Developer"
            placeholderTextColor={T.text3} value={title} onChangeText={setTitle}
          />

          <Text style={[form.label, { color: T.text2 }]}>Job Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={form.typeScroll} contentContainerStyle={{ gap: 8 }}>
            {JOB_TYPES.map((t) => {
              const active = type === t;
              const tc = typeColor(t);
              return (
                <Pressable key={t} onPress={() => setType(t)}>
                  <View style={[form.typeChip, { backgroundColor: active ? tc.bg : T.card, borderColor: active ? tc.text : T.border, borderWidth: 1.5 }]}>
                    <Text style={[form.typeChipText, { color: active ? tc.text : T.text2 }]}>{t}</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={[form.label, { color: T.text2 }]}>Location *</Text>
          <TextInput
            style={inputStyle} placeholder="e.g. New York, NY or Remote"
            placeholderTextColor={T.text3} value={location} onChangeText={setLocation}
          />

          <Text style={[form.label, { color: T.text2 }]}>Salary Range</Text>
          <TextInput
            style={inputStyle} placeholder="e.g. $80K – $110K"
            placeholderTextColor={T.text3} value={salary} onChangeText={setSalary}
          />

          <Text style={[form.label, { color: T.text2 }]}>Description</Text>
          <TextInput
            style={[inputStyle, { height: 110, textAlignVertical: "top", paddingTop: 12 }]}
            placeholder="Describe the role, requirements, and benefits…"
            placeholderTextColor={T.text3} value={desc} onChangeText={setDesc}
            multiline numberOfLines={5}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const form = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  headerBtn: {},
  cancel: { fontSize: 15, fontFamily: "Inter_400Regular" },
  headerTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  saveChip: { paddingHorizontal: 18, paddingVertical: 7, borderRadius: 14 },
  saveText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  body: { padding: 20, gap: 6 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 6, marginTop: 14 },
  input: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  typeScroll: { marginBottom: 4 },
  typeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  typeChipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
});

/* ── Job Card ────────────────────────────────────────────────── */
function JobCard({
  job, T, onEdit, onToggle, onDelete,
}: {
  job: Job;
  T: ReturnType<typeof useHireReelTheme>;
  onEdit: (j: Job) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const st  = statusConfig(job.status);
  const tc  = typeColor(job.type);

  return (
    <View style={[jc.card, { backgroundColor: T.card, borderColor: T.border }]}>
      {/* Accent bar */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={jc.accent} />

      <View style={jc.body}>
        {/* Title row */}
        <View style={jc.titleRow}>
          <Text style={[jc.title, { color: T.text1 }]} numberOfLines={1}>{job.title}</Text>
          <JobMenu
            job={job} T={T}
            onEdit={() => onEdit(job)}
            onToggleStatus={() => onToggle(job.id)}
            onDelete={() => onDelete(job.id)}
          />
        </View>

        {/* Badges */}
        <View style={jc.badgeRow}>
          <View style={[jc.badge, { backgroundColor: tc.bg }]}>
            <Text style={[jc.badgeText, { color: tc.text }]}>{job.type}</Text>
          </View>
          <View style={[jc.badge, { backgroundColor: st.bg }]}>
            <View style={[jc.statusDot, { backgroundColor: st.color }]} />
            <Text style={[jc.badgeText, { color: st.color }]}>{st.label}</Text>
          </View>
        </View>

        {/* Meta */}
        <View style={jc.metaRow}>
          <View style={jc.metaItem}>
            <Feather name="map-pin" size={12} color={T.text3} />
            <Text style={[jc.metaTxt, { color: T.text2 }]} numberOfLines={1}>{job.location}</Text>
          </View>
          {job.salary ? (
            <View style={jc.metaItem}>
              <Feather name="dollar-sign" size={12} color={T.text3} />
              <Text style={[jc.metaTxt, { color: T.text2 }]}>{job.salary}</Text>
            </View>
          ) : null}
        </View>

        {/* Footer */}
        <View style={[jc.footer, { borderTopColor: T.border }]}>
          <View style={jc.footerLeft}>
            <View style={jc.appsWrap}>
              <Feather name="users" size={13} color="#5334FE" />
              <Text style={jc.appsTxt}>{job.applicants} applicant{job.applicants !== 1 ? "s" : ""}</Text>
            </View>
            <Text style={[jc.date, { color: T.text3 }]}>{relativeDate(job.postedDays)}</Text>
          </View>
          <Pressable style={jc.viewBtn} onPress={() => {}}>
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={jc.viewGrad}>
              <Text style={jc.viewTxt}>View Applicants</Text>
              <Feather name="chevron-right" size={13} color="#FFF" />
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
const jc = StyleSheet.create({
  card: { flexDirection: "row", borderRadius: 18, borderWidth: 1, marginHorizontal: 16, marginBottom: 12, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 },
  accent: { width: 4 },
  body: { flex: 1, padding: 14 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 },
  title: { flex: 1, fontSize: 16, fontFamily: "Inter_700Bold", marginRight: 8 },
  badgeRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  badge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  metaRow: { flexDirection: "row", gap: 16, marginBottom: 12 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  metaTxt: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, paddingTop: 10 },
  footerLeft: { gap: 2 },
  appsWrap: { flexDirection: "row", alignItems: "center", gap: 5 },
  appsTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#5334FE" },
  date: { fontSize: 11, fontFamily: "Inter_400Regular" },
  viewBtn: { borderRadius: 12, overflow: "hidden" },
  viewGrad: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 7 },
  viewTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── Stats Bar ───────────────────────────────────────────────── */
function StatsBar({ jobs, T }: { jobs: Job[]; T: ReturnType<typeof useHireReelTheme> }) {
  const open   = jobs.filter((j) => j.status === "open").length;
  const closed = jobs.filter((j) => j.status === "closed").length;
  const total  = jobs.reduce((s, j) => s + j.applicants, 0);
  return (
    <View style={[sb.row, { backgroundColor: T.card, borderColor: T.border }]}>
      {[
        { label: "Active",      value: open,   color: "#27AE60" },
        { label: "Closed",      value: closed, color: "#E74C3C" },
        { label: "Applicants",  value: total,  color: "#5334FE" },
      ].map((item, i, arr) => (
        <React.Fragment key={item.label}>
          <View style={sb.item}>
            <Text style={[sb.val, { color: item.color }]}>{item.value}</Text>
            <Text style={[sb.lbl, { color: T.text2 }]}>{item.label}</Text>
          </View>
          {i < arr.length - 1 && <View style={[sb.div, { backgroundColor: T.border }]} />}
        </React.Fragment>
      ))}
    </View>
  );
}
const sb = StyleSheet.create({
  row: { flexDirection: "row", marginHorizontal: 16, borderRadius: 16, borderWidth: 1, marginBottom: 16, paddingVertical: 14 },
  item: { flex: 1, alignItems: "center" },
  val: { fontSize: 22, fontFamily: "Inter_700Bold" },
  lbl: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  div: { width: 1, marginVertical: 4 },
});

/* ── Main Screen ─────────────────────────────────────────────── */
export default function JobsScreen() {
  const T = useHireReelTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 16 : insets.top;
  const botPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 70;

  const [jobs, setJobs]             = useState<Job[]>(INITIAL_JOBS);
  const [showForm, setShowForm]     = useState(false);
  const [editing, setEditing]       = useState<Job | null>(null);
  const [statusFilter, setFilter]   = useState<"all" | JobStatus>("all");

  const filtered = statusFilter === "all" ? jobs : jobs.filter((j) => j.status === statusFilter);

  const handleSave = (data: Partial<Job>) => {
    if (editing) {
      setJobs((prev) => prev.map((j) => j.id === editing.id ? { ...j, ...data } : j));
    } else {
      const newJob: Job = {
        id: Date.now().toString(),
        title: data.title!,
        type: data.type ?? "Full-time",
        location: data.location!,
        salary: data.salary ?? "",
        description: data.description ?? "",
        applicants: 0,
        status: "open",
        postedDays: 0,
      };
      setJobs((prev) => [newJob, ...prev]);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleEdit = (job: Job) => {
    setEditing(job);
    setShowForm(true);
  };

  const handleToggleStatus = (id: string) => {
    setJobs((prev) => prev.map((j) =>
      j.id === id ? { ...j, status: j.status === "open" ? "closed" : "open" } : j
    ));
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete Job", "This listing will be permanently removed.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => setJobs((prev) => prev.filter((j) => j.id !== id)) },
    ]);
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const STATUS_FILTERS: { key: "all" | JobStatus; label: string }[] = [
    { key: "all",    label: "All" },
    { key: "open",   label: "Active" },
    { key: "closed", label: "Closed" },
    { key: "draft",  label: "Drafts" },
  ];

  return (
    <View style={[s.root, { backgroundColor: T.bg }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 14, backgroundColor: T.bg }]}>
        <View style={s.headerTop}>
          <View>
            <Text style={[s.title, { color: T.text1 }]}>Job Listings</Text>
            <Text style={[s.sub, { color: T.text2 }]}>{jobs.filter((j) => j.status === "open").length} active listings</Text>
          </View>
          <Pressable style={s.postBtn} onPress={openCreate}>
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.postGrad}>
              <Feather name="plus" size={16} color="#FFF" />
              <Text style={s.postTxt}>Post Job</Text>
            </LinearGradient>
          </Pressable>
        </View>

        {/* Status filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filtersRow}>
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.key;
            return (
              <Pressable key={f.key} onPress={() => setFilter(f.key)}>
                {active ? (
                  <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.chipActive}>
                    <Text style={s.chipActiveText}>{f.label}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[s.chip, { backgroundColor: T.card, borderColor: T.border }]}>
                    <Text style={[s.chipText, { color: T.text2 }]}>{f.label}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {jobs.length === 0 ? (
        /* ── Empty state ── */
        <View style={s.empty}>
          <LinearGradient colors={["rgba(83,52,254,0.15)", "rgba(245,48,255,0.1)"]} style={s.emptyIcon}>
            <Feather name="briefcase" size={36} color="#5334FE" />
          </LinearGradient>
          <Text style={[s.emptyTitle, { color: T.text1 }]}>No job listings yet</Text>
          <Text style={[s.emptySub, { color: T.text2 }]}>
            Post your first job to start receiving video applications from top candidates
          </Text>
          <Pressable style={s.emptyCta} onPress={openCreate}>
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.emptyCtaGrad}>
              <Feather name="plus" size={16} color="#FFF" />
              <Text style={s.emptyCtaTxt}>Post a Job</Text>
            </LinearGradient>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <JobCard job={item} T={T} onEdit={handleEdit} onToggle={handleToggleStatus} onDelete={handleDelete} />
          )}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: botPad }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={<StatsBar jobs={jobs} T={T} />}
          ListEmptyComponent={
            <View style={[s.emptyFilter, { backgroundColor: T.card, borderColor: T.border }]}>
              <Feather name="filter" size={20} color={T.text3} />
              <Text style={[s.emptyFilterTxt, { color: T.text2 }]}>No {statusFilter} jobs found</Text>
            </View>
          }
          removeClippedSubviews={Platform.OS !== "web"}
          windowSize={5}
          maxToRenderPerBatch={4}
          initialNumToRender={4}
        />
      )}

      {/* Create / Edit Job sheet */}
      <JobFormSheet
        visible={showForm}
        initial={editing}
        onClose={() => { setShowForm(false); setEditing(null); }}
        onSave={handleSave}
        T={T}
        insets={insets}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  headerTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  sub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  postBtn: { borderRadius: 14, overflow: "hidden", marginTop: 4 },
  postGrad: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 10 },
  postTxt: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  filtersRow: { flexDirection: "row", gap: 8, paddingRight: 16, marginBottom: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  chipActive: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  chipActiveText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#FFF" },

  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 40 },
  emptyIcon: { width: 90, height: 90, borderRadius: 45, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 21 },
  emptyCta: { borderRadius: 16, overflow: "hidden", marginTop: 6 },
  emptyCtaGrad: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 28, paddingVertical: 14 },
  emptyCtaTxt: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFF" },

  emptyFilter: { marginHorizontal: 16, borderRadius: 16, borderWidth: 1, padding: 24, alignItems: "center", gap: 8 },
  emptyFilterTxt: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
