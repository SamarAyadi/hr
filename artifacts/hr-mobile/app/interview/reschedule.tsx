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

/* ── Company logo (reused) ───────────────────────────────────────── */
function CompanyLogo({ id, size = 50 }: { id: string; size?: number }) {
  if (id === "microsoft")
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
  return (
    <View style={[cl.metaWrap, { width: size, height: size, borderRadius: size * 0.22 }]}>
      <Text style={[cl.metaText, { fontSize: size * 0.42 }]}>∞</Text>
    </View>
  );
}
const cl = StyleSheet.create({
  wrap: { backgroundColor: "#FFF", alignItems: "center", justifyContent: "center", gap: 3, padding: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  msGrid: { flexDirection: "row", gap: 3 },
  msCell: { width: 10, height: 10 },
  metaWrap: { backgroundColor: "#1877F2", alignItems: "center", justifyContent: "center" },
  metaText: { color: "#FFF", fontFamily: "Inter_700Bold" },
});

/* ── Calendar modal ─────────────────────────────────────────────── */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function CalendarModal({
  visible,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean;
  selected: { day: number; month: number; year: number };
  onSelect: (d: { day: number; month: number; year: number }) => void;
  onClose: () => void;
}) {
  const [cur, setCur] = useState(selected);
  const [view, setView] = useState({ month: selected.month, year: selected.year });

  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const firstDow = new Date(view.year, view.month, 1).getDay(); // 0=Sun
  // Convert to Mon-start grid
  const offset = firstDow === 0 ? 6 : firstDow - 1;

  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    setView((v) => {
      if (v.month === 0) return { month: 11, year: v.year - 1 };
      return { month: v.month - 1, year: v.year };
    });
  };
  const nextMonth = () => {
    setView((v) => {
      if (v.month === 11) return { month: 0, year: v.year + 1 };
      return { month: v.month + 1, year: v.year };
    });
  };

  const isSel = (d: number) => d === cur.day && view.month === cur.month && view.year === cur.year;
  const isToday = (d: number) => {
    const now = new Date();
    return d === now.getDate() && view.month === now.getMonth() && view.year === now.getFullYear();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={cal.backdrop} onPress={onClose} />
      <View style={cal.card}>
        <Text style={cal.pickTitle}>Pick Date</Text>

        {/* Selected date display */}
        <View style={cal.selectedRow}>
          <Text style={cal.selectedText}>
            {cur.day}  {MONTHS[cur.month]}  {cur.year}
          </Text>
        </View>

        {/* Month nav */}
        <View style={cal.navRow}>
          <Pressable onPress={prevMonth} hitSlop={10}>
            <Feather name="chevron-left" size={20} color={TEXT1} />
          </Pressable>
          <Text style={cal.monthLabel}>{MONTHS[view.month]} {view.year}</Text>
          <Pressable onPress={nextMonth} hitSlop={10}>
            <Feather name="chevron-right" size={20} color={TEXT1} />
          </Pressable>
        </View>

        {/* Day headers */}
        <View style={cal.daysHeader}>
          {DAYS.map((d) => (
            <Text key={d} style={cal.dayHeader}>{d}</Text>
          ))}
        </View>

        {/* Calendar grid */}
        <View style={cal.grid}>
          {cells.map((cell, idx) => (
            <Pressable
              key={idx}
              style={cal.cell}
              onPress={() => cell != null && setCur({ day: cell, month: view.month, year: view.year })}
              disabled={cell == null}
            >
              {cell != null && (
                <View style={[cal.cellInner, isSel(cell) && cal.cellSelected, isToday(cell) && !isSel(cell) && cal.cellToday]}>
                  <Text style={[cal.cellText, isSel(cell) && cal.cellTextSel, cell == null && cal.cellTextEmpty]}>
                    {cell}
                  </Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        {/* Buttons */}
        <View style={cal.btnRow}>
          <Pressable style={cal.cancelBtn} onPress={onClose}>
            <Text style={cal.cancelText}>Cancel</Text>
          </Pressable>
          <View style={cal.okShadow}>
            <Pressable style={cal.okClip} onPress={() => { onSelect(cur); onClose(); }}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={cal.okGrad}>
                <Text style={cal.okText}>OK</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const cal = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.45)" },
  card: { position: "absolute", top: "15%", left: 20, right: 20, backgroundColor: CARD, borderRadius: 24, padding: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 12 },
  pickTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: TEXT1, textAlign: "center", marginBottom: 12 },
  selectedRow: { backgroundColor: "#F5F5F8", borderRadius: 12, paddingVertical: 10, marginBottom: 16 },
  selectedText: { fontSize: 15, fontFamily: "Inter_500Medium", color: TEXT1, textAlign: "center" },
  navRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  monthLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: TEXT1 },
  daysHeader: { flexDirection: "row", marginBottom: 8 },
  dayHeader: { flex: 1, textAlign: "center", fontSize: 11, fontFamily: "Inter_500Medium", color: TEXT2 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: "center", justifyContent: "center" },
  cellInner: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  cellSelected: { backgroundColor: PURPLE },
  cellToday: { borderWidth: 1.5, borderColor: PURPLE },
  cellText: { fontSize: 13, fontFamily: "Inter_400Regular", color: TEXT1 },
  cellTextSel: { color: "#FFF", fontFamily: "Inter_600SemiBold" },
  cellTextEmpty: { color: "transparent" },
  btnRow: { flexDirection: "row", gap: 12, marginTop: 16 },
  cancelBtn: { flex: 1, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: BORDER, alignItems: "center", justifyContent: "center" },
  cancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: PURPLE },
  okShadow: { flex: 1, borderRadius: 23, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  okClip: { borderRadius: 23, overflow: "hidden" },
  okGrad: { height: 46, alignItems: "center", justifyContent: "center" },
  okText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});

/* ── Time scroll picker ─────────────────────────────────────────── */
const HOURS = Array.from({ length: 12 }, (_, i) => String(i === 0 ? 12 : i).padStart(2, "0"));
const MINS = ["00", "15", "30", "45"];
const AMPM = ["AM", "PM"];

function TimePicker({
  hour, min, ampm, onChangeHour, onChangeMin, onChangeAmpm
}: {
  hour: string; min: string; ampm: string;
  onChangeHour: (h: string) => void;
  onChangeMin: (m: string) => void;
  onChangeAmpm: (a: string) => void;
}) {
  const ITEM_H = 48;

  const TimeColumn = ({ values, selected, onChange }: { values: string[]; selected: string; onChange: (v: string) => void }) => (
    <View style={tp.col}>
      {values.map((v) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[tp.item, v === selected && tp.itemSelected]}>
          <Text style={[tp.itemText, v === selected && tp.itemTextSel]}>{v}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <View style={tp.wrap}>
      <TimeColumn values={HOURS} selected={hour} onChange={onChangeHour} />
      <Text style={tp.sep}>:</Text>
      <TimeColumn values={MINS} selected={min} onChange={onChangeMin} />
      <TimeColumn values={AMPM} selected={ampm} onChange={onChangeAmpm} />
    </View>
  );
}

const tp = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  col: { flex: 1, gap: 4 },
  item: { height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#F5F5F8" },
  itemSelected: { backgroundColor: CARD, borderWidth: 1.5, borderColor: BORDER, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  itemText: { fontSize: 16, fontFamily: "Inter_400Regular", color: TEXT2 },
  itemTextSel: { fontFamily: "Inter_700Bold", color: TEXT1, fontSize: 18 },
  sep: { fontSize: 22, fontFamily: "Inter_700Bold", color: TEXT1, marginBottom: 2 },
});

/* ── Main screen ─────────────────────────────────────────────────── */
export default function RescheduleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const today = new Date();
  const [selDate, setSelDate] = useState({ day: today.getDate(), month: today.getMonth(), year: today.getFullYear() });
  const [showCal, setShowCal] = useState(false);
  const [hour, setHour] = useState("12");
  const [min, setMin] = useState("00");
  const [ampm, setAmpm] = useState("AM");

  const fmt2 = (n: number) => String(n).padStart(2, "0");
  const dateStr = `${fmt2(selDate.day)}/${fmt2(selDate.month + 1)}/${selDate.year}`;
  const timeStr = `${hour}:${min} to ${String((Number(hour) % 12) + 1).padStart(2, "0")}:${min} ${ampm}`;

  const topPad = Platform.OS === "web" ? 16 : insets.top;

  // Determine company from id
  const companyId = ["2", "6", "8"].includes(id ?? "") ? "microsoft" : "meta";
  const companyName = companyId === "microsoft" ? "Microsoft" : "Meta";
  const dateDay = companyId === "microsoft" ? "13" : "10";
  const dateMonth = companyId === "microsoft" ? "Nov" : "Nov";

  return (
    <View style={[rs.root, { backgroundColor: BG }]}>
      <ScrollView
        contentContainerStyle={[rs.scroll, { paddingTop: topPad + 12, paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={rs.headerRow}>
          <Pressable onPress={() => router.back()} style={rs.backBtn} hitSlop={10}>
            <View style={rs.backCircle}>
              <Feather name="chevron-left" size={20} color={TEXT1} />
            </View>
          </Pressable>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={rs.pageTitle}>Reschedule</Text>
            <Text style={rs.pageSubtitle}>Select a new time for your interview</Text>
          </View>
        </View>

        {/* Company mini-card */}
        <View style={rs.companyCard}>
          <LinearGradient colors={["#E8EEFF", "#F5F0FF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={rs.cardHeader}>
            <CompanyLogo id={companyId} size={48} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={rs.companyName}>{companyName}</Text>
              <View style={rs.ratingRow}>
                <Feather name="star" size={12} color="#F5A623" />
                <Text style={rs.ratingText}>Rate 4.5</Text>
              </View>
            </View>
            <View style={rs.dateBadge}>
              <Text style={rs.dateDay}>{dateDay}</Text>
              <Text style={rs.dateMonth}>{dateMonth}</Text>
            </View>
          </LinearGradient>

          <View style={rs.timeRow}>
            <View style={rs.timeIconWrap}>
              <Feather name="clock" size={14} color="#9E9E9E" />
            </View>
            <View>
              <Text style={rs.timeLabel}>Time</Text>
              <Text style={rs.timeValue}>11:00 AM to 12:00 PM</Text>
            </View>
          </View>
        </View>

        {/* Select New Date */}
        <Text style={rs.sectionLabel}>Select New Date</Text>
        <Pressable style={rs.dateField} onPress={() => setShowCal(true)}>
          <Text style={[rs.dateText, !selDate && rs.datePlaceholder]}>
            {dateStr}
          </Text>
          <Feather name="calendar" size={18} color="#9E9E9E" />
        </Pressable>

        {/* Pick New Time */}
        <Text style={[rs.sectionLabel, { marginTop: 20 }]}>Pick New Time</Text>

        {/* Selected time summary */}
        <View style={rs.timeSummary}>
          <Text style={rs.timeSummaryText}>{timeStr}</Text>
        </View>

        {/* Scroll picker */}
        <View style={rs.pickerCard}>
          <TimePicker
            hour={hour}
            min={min}
            ampm={ampm}
            onChangeHour={setHour}
            onChangeMin={setMin}
            onChangeAmpm={setAmpm}
          />
        </View>
      </ScrollView>

      {/* Bottom buttons */}
      <View style={[rs.bottomBar, { paddingBottom: Math.max(insets.bottom + 12, 24) }]}>
        <Pressable style={rs.cancelBtn} onPress={() => router.back()}>
          <Text style={rs.cancelText}>Cancel</Text>
        </Pressable>
        <View style={rs.sendShadow}>
          <Pressable style={rs.sendClip} onPress={() => router.back()}>
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={rs.sendGrad}>
              <Text style={rs.sendText}>Send Request</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>

      {/* Calendar modal */}
      <CalendarModal
        visible={showCal}
        selected={selDate}
        onSelect={setSelDate}
        onClose={() => setShowCal(false)}
      />
    </View>
  );
}

const rs = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20 },

  headerRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 20 },
  backBtn: {},
  backCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: CARD, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  pageTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: TEXT1 },
  pageSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: TEXT2, marginTop: 2 },

  /* Company card */
  companyCard: { backgroundColor: CARD, borderRadius: 20, overflow: "hidden", marginBottom: 24, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3, borderWidth: 1, borderColor: BORDER },
  cardHeader: { flexDirection: "row", alignItems: "center", padding: 14 },
  companyName: { fontSize: 15, fontFamily: "Inter_700Bold", color: TEXT1 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 },
  ratingText: { fontSize: 12, fontFamily: "Inter_400Regular", color: TEXT2 },
  dateBadge: { backgroundColor: PURPLE, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, alignItems: "center", minWidth: 44 },
  dateDay: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#FFF" },
  dateMonth: { fontSize: 11, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.8)" },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, paddingTop: 0 },
  timeIconWrap: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#F0F2FA", alignItems: "center", justifyContent: "center" },
  timeLabel: { fontSize: 10, fontFamily: "Inter_400Regular", color: TEXT2 },
  timeValue: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: TEXT1, marginTop: 1 },

  /* Date section */
  sectionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: TEXT1, marginBottom: 10 },
  dateField: { backgroundColor: CARD, borderRadius: 14, borderWidth: 1.5, borderColor: BORDER, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  dateText: { fontSize: 14, fontFamily: "Inter_500Medium", color: TEXT1 },
  datePlaceholder: { color: "#BDBDBD" },

  /* Time picker */
  timeSummary: { backgroundColor: CARD, borderRadius: 14, borderWidth: 1, borderColor: BORDER, paddingVertical: 12, marginBottom: 12, alignItems: "center" },
  timeSummaryText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: TEXT1 },
  pickerCard: { backgroundColor: "#F5F5F8", borderRadius: 16, padding: 14 },

  /* Bottom bar */
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingTop: 14, backgroundColor: BG, borderTopWidth: 1, borderTopColor: BORDER },
  cancelBtn: { flex: 1, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: BORDER, alignItems: "center", justifyContent: "center", backgroundColor: CARD },
  cancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: PURPLE },
  sendShadow: { flex: 2, borderRadius: 26, shadowColor: "#5334FE", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 },
  sendClip: { borderRadius: 26, overflow: "hidden" },
  sendGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  sendText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});
