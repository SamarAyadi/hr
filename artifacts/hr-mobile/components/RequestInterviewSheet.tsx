import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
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
const CARD = "#FFFFFF";
const TEXT1 = "#1A1535";
const TEXT2 = "#7A7A9A";
const BORDER = "#EAEAF2";
const PURPLE = "#5334FE";
const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG_INPUT = "#F5F5F8";

/* ── Calendar helpers ───────────────────────────────────────────── */
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DOW = ["MON","TUE","WED","THU","FRI","SAT","SUN"];

function buildCells(year: number, month: number) {
  const total = new Date(year, month + 1, 0).getDate();
  const first = new Date(year, month, 1).getDay(); // 0=Sun
  const offset = first === 0 ? 6 : first - 1;
  const cells: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/* ── Calendar step ───────────────────────────────────────────────── */
function StepDate({
  selected,
  onChange,
}: {
  selected: { day: number; month: number; year: number };
  onChange: (d: { day: number; month: number; year: number }) => void;
}) {
  const [view, setView] = useState({ month: selected.month, year: selected.year });
  const cells = buildCells(view.year, view.month);

  const prevM = () =>
    setView((v) =>
      v.month === 0 ? { month: 11, year: v.year - 1 } : { month: v.month - 1, year: v.year }
    );
  const nextM = () =>
    setView((v) =>
      v.month === 11 ? { month: 0, year: v.year + 1 } : { month: v.month + 1, year: v.year }
    );

  const isSel = (d: number) =>
    d === selected.day && view.month === selected.month && view.year === selected.year;
  const isOtherMonth = (d: number) => {
    const now = new Date();
    return view.month === now.getMonth() && view.year === now.getFullYear() && d > now.getDate();
  };

  const fmt2 = (n: number) => String(n).padStart(2, "0");

  return (
    <View style={cal.wrap}>
      <Text style={cal.stepTitle}>Pick Date</Text>

      {/* Selected date display */}
      <View style={cal.selRow}>
        <Text style={cal.selText}>
          {fmt2(selected.day)}  {MONTHS[selected.month]}  {selected.year}
        </Text>
      </View>

      {/* Month nav */}
      <View style={cal.navRow}>
        <Pressable onPress={prevM} hitSlop={12}>
          <Feather name="chevron-left" size={20} color={TEXT1} />
        </Pressable>
        <Text style={cal.monthLabel}>{MONTHS[view.month]} {view.year}</Text>
        <Pressable onPress={nextM} hitSlop={12}>
          <Feather name="chevron-right" size={20} color={TEXT1} />
        </Pressable>
      </View>

      {/* DOW headers */}
      <View style={cal.dowRow}>
        {DOW.map((d) => (
          <Text key={d} style={cal.dowText}>{d}</Text>
        ))}
      </View>

      {/* Grid */}
      <View style={cal.grid}>
        {cells.map((cell, idx) => (
          <Pressable
            key={idx}
            style={cal.cell}
            onPress={() =>
              cell != null &&
              onChange({ day: cell, month: view.month, year: view.year })
            }
            disabled={cell == null}
          >
            {cell != null && (
              <View style={[cal.cellInner, isSel(cell) && cal.cellSel]}>
                <Text
                  style={[
                    cal.cellText,
                    isSel(cell) && cal.cellTextSel,
                    isOtherMonth(cell) && cal.cellTextFaded,
                  ]}
                >
                  {cell}
                </Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const cal = StyleSheet.create({
  wrap: { paddingHorizontal: 4 },
  stepTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: TEXT1, textAlign: "center", marginBottom: 14 },
  selRow: { backgroundColor: BG_INPUT, borderRadius: 14, paddingVertical: 12, marginBottom: 14 },
  selText: { fontSize: 16, fontFamily: "Inter_500Medium", color: TEXT1, textAlign: "center" },
  navRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  monthLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: TEXT1 },
  dowRow: { flexDirection: "row", marginBottom: 8 },
  dowText: { flex: 1, textAlign: "center", fontSize: 11, fontFamily: "Inter_500Medium", color: TEXT2 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: "center", justifyContent: "center" },
  cellInner: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  cellSel: { backgroundColor: PURPLE },
  cellText: { fontSize: 13, fontFamily: "Inter_400Regular", color: TEXT1 },
  cellTextSel: { color: "#FFF", fontFamily: "Inter_600SemiBold" },
  cellTextFaded: { color: "#BDBDBD" },
});

/* ── Time step ──────────────────────────────────────────────────── */
const HOURS = Array.from({ length: 12 }, (_, i) =>
  String(i === 0 ? 12 : i).padStart(2, "0")
);
const MINS = ["00", "15", "30", "45"];
const AMPM = ["AM", "PM"];

function StepTime({
  hour, min, ampm,
  onHour, onMin, onAmpm,
}: {
  hour: string; min: string; ampm: string;
  onHour: (h: string) => void;
  onMin: (m: string) => void;
  onAmpm: (a: string) => void;
}) {
  const endH = String((Number(hour) % 12) + 1).padStart(2, "0");
  const summary = `${hour}:${min} to ${endH}:${min} ${ampm}`;

  const Col = ({
    values, selected, onChange,
  }: { values: string[]; selected: string; onChange: (v: string) => void }) => (
    <View style={tp.col}>
      {values.map((v) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[tp.item, v === selected && tp.itemSel]}>
          <Text style={[tp.itemTxt, v === selected && tp.itemTxtSel]}>{v}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <View>
      <Text style={cal.stepTitle}>Pick Time</Text>
      <View style={tp.summary}>
        <Text style={tp.summaryTxt}>{summary}</Text>
      </View>
      <View style={tp.pickerWrap}>
        <Col values={HOURS} selected={hour} onChange={onHour} />
        <Text style={tp.sep}>:</Text>
        <Col values={MINS} selected={min} onChange={onMin} />
        <Col values={AMPM} selected={ampm} onChange={onAmpm} />
      </View>
    </View>
  );
}

const tp = StyleSheet.create({
  summary: { backgroundColor: BG_INPUT, borderRadius: 14, paddingVertical: 12, marginBottom: 14, alignItems: "center" },
  summaryTxt: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: TEXT1 },
  pickerWrap: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: BG_INPUT, borderRadius: 16, padding: 14 },
  col: { flex: 1, gap: 6 },
  item: { height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "transparent" },
  itemSel: { backgroundColor: CARD, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 6, elevation: 3 },
  itemTxt: { fontSize: 16, fontFamily: "Inter_400Regular", color: TEXT2 },
  itemTxtSel: { fontSize: 18, fontFamily: "Inter_700Bold", color: TEXT1 },
  sep: { fontSize: 22, fontFamily: "Inter_700Bold", color: TEXT1, marginBottom: 2 },
});

/* ── Note step ──────────────────────────────────────────────────── */
function StepNote({ note, onNote }: { note: string; onNote: (s: string) => void }) {
  return (
    <View>
      <Text style={ns.label}>Additional note (optional)</Text>
      <TextInput
        style={ns.input}
        multiline
        numberOfLines={5}
        placeholder="The candidate will receive this as a message in their inbox"
        placeholderTextColor="#BDBDBD"
        value={note}
        onChangeText={onNote}
        textAlignVertical="top"
      />
    </View>
  );
}

const ns = StyleSheet.create({
  label: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: TEXT1, marginBottom: 12 },
  input: { backgroundColor: BG_INPUT, borderRadius: 16, borderWidth: 1, borderColor: BORDER, padding: 16, height: 140, fontSize: 14, fontFamily: "Inter_400Regular", color: TEXT1 },
});

/* ── Main sheet ─────────────────────────────────────────────────── */
export default function RequestInterviewSheet({
  visible,
  candidateName,
  onClose,
  onSent,
}: {
  visible: boolean;
  candidateName?: string;
  onClose: () => void;
  onSent?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(700)).current;

  const today = new Date();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [date, setDate] = useState({ day: today.getDate(), month: today.getMonth(), year: today.getFullYear() });
  const [hour, setHour] = useState("12");
  const [min, setMin] = useState("00");
  const [ampm, setAmpm] = useState("AM");
  const [note, setNote] = useState("");

  useEffect(() => {
    const native = Platform.OS !== "web";
    if (visible) {
      setStep(1);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: native,
        tension: 60,
        friction: 12,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 700,
        duration: 240,
        useNativeDriver: native,
      }).start();
    }
  }, [visible]);

  const nextLabel = step === 1 ? "Pick Time" : step === 2 ? "Next" : "Send Request";

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else {
      onSent?.();
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      {/* Dim backdrop */}
      <Pressable style={s.backdrop} onPress={onClose} />

      {/* Sheet */}
      <Animated.View
        style={[s.sheet, { transform: [{ translateY }], paddingBottom: Math.max(insets.bottom + 12, 24) }]}
      >
        {/* Handle */}
        <View style={s.handle} />

        {/* Title */}
        <Text style={s.sheetTitle}>Request Interview</Text>

        {/* Content */}
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {step === 1 && (
            <StepDate selected={date} onChange={setDate} />
          )}
          {step === 2 && (
            <StepTime
              hour={hour} min={min} ampm={ampm}
              onHour={setHour} onMin={setMin} onAmpm={setAmpm}
            />
          )}
          {step === 3 && (
            <StepNote note={note} onNote={setNote} />
          )}
        </ScrollView>

        {/* Buttons */}
        <View style={s.btnRow}>
          <Pressable style={s.cancelBtn} onPress={onClose}>
            <Text style={s.cancelTxt}>Cancel</Text>
          </Pressable>
          <View style={s.nextShadow}>
            <Pressable style={s.nextClip} onPress={handleNext}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.nextGrad}>
                <Text style={s.nextTxt}>{nextLabel}</Text>
                {step < 3 && (
                  <Feather name="arrow-right" size={16} color="#FFF" style={{ marginLeft: 6 }} />
                )}
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: CARD,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 22,
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 20,
    maxHeight: "90%",
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#D0D0E0", alignSelf: "center", marginBottom: 16 },
  sheetTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: TEXT1, textAlign: "center", marginBottom: 20 },
  btnRow: { flexDirection: "row", gap: 12, marginTop: 20 },
  cancelBtn: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: BORDER,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: CARD,
  },
  cancelTxt: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: TEXT2 },
  nextShadow: {
    flex: 2,
    borderRadius: 26,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.38,
    shadowRadius: 14,
    elevation: 8,
  },
  nextClip: { borderRadius: 26, overflow: "hidden" },
  nextGrad: { height: 52, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  nextTxt: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});
