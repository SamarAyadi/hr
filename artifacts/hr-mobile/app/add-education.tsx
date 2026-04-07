import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import NativeInput from "@/components/NativeInput";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Education } from "./(employee)/profile";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG     = "#F0F2FA";
const CARD   = "#FFFFFF";
const TEXT1  = "#1A1535";
const TEXT2  = "#7A7A9A";
const BORDER = "#EAEAF2";
const PURPLE = "#5334FE";

const EDU_KEY = "@hirereel_education";

const DEGREE_TYPES = ["Bachelor's", "Master's", "PhD", "Associate", "Diploma", "Certificate", "High School"];
const FIELDS_OF_STUDY = [
  "Computer Science", "Design", "Business", "Engineering", "Marketing",
  "Finance", "Psychology", "Art", "Medicine", "Law", "Other",
];

export default function AddEducationScreen() {
  const insets = useSafeAreaInsets();
  const botPad = Platform.OS === "web" ? 32 : insets.bottom;

  const [school,            setSchool]            = useState("");
  const [degree,            setDegree]            = useState(DEGREE_TYPES[0]);
  const [fieldOfStudy,      setFieldOfStudy]      = useState("");
  const [startDate,         setStartDate]         = useState("");
  const [endDate,           setEndDate]           = useState("");
  const [currentlyStudying, setCurrentlyStudying] = useState(false);
  const [description,       setDescription]       = useState("");
  const [degreeOpen,        setDegreeOpen]        = useState(false);
  const [fieldOpen,         setFieldOpen]         = useState(false);
  const [saving,            setSaving]            = useState(false);

  const isValid = school.trim().length > 0;

  const handleAdd = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      const newItem: Education = {
        id: Date.now().toString(),
        school: school.trim(),
        degree,
        fieldOfStudy: fieldOfStudy.trim(),
        startDate: startDate.trim(),
        endDate: currentlyStudying ? "" : endDate.trim(),
        currentlyStudying,
        description: description.trim(),
      };
      const raw = await AsyncStorage.getItem(EDU_KEY);
      const existing: Education[] = raw ? JSON.parse(raw) : [];
      await AsyncStorage.setItem(EDU_KEY, JSON.stringify([newItem, ...existing]));
      router.back();
    } catch {
      setSaving(false);
    }
  };

  return (
    <View style={s.root}>
      <LinearGradient
        colors={["#E8EAFA", "#EEF0FA", BG]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={s.sheet}>
        <View style={s.handle} />
        <Text style={s.title}>Add Education</Text>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={[s.scroll, { paddingBottom: botPad + 24 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* School */}
            <Field label="School">
              <NativeInput
                style={f.input}
                value={school}
                onChangeText={setSchool}
                placeholder="e.g. Boston University"
                placeholderTextColor="rgba(100,100,140,0.45)"
                returnKeyType="next"
                testID="school-input"
              />
            </Field>

            {/* Degree picker */}
            <View style={f.group}>
              <Text style={f.label}>Degree</Text>
              <Pressable
                onPress={() => { setDegreeOpen((o) => !o); setFieldOpen(false); }}
                style={[f.input, s.pickerRow]}
              >
                <Text style={s.pickerText}>{degree}</Text>
                <Feather name={degreeOpen ? "chevron-up" : "chevron-down"} size={16} color={TEXT2} />
              </Pressable>
              {degreeOpen && (
                <View style={s.dropdown}>
                  {DEGREE_TYPES.map((d, idx) => (
                    <Pressable
                      key={d}
                      onPress={() => { setDegree(d); setDegreeOpen(false); }}
                      style={[
                        s.dropItem,
                        degree === d && s.dropItemActive,
                        idx === DEGREE_TYPES.length - 1 && { borderBottomWidth: 0 },
                      ]}
                    >
                      <Text style={[s.dropText, degree === d && s.dropTextActive]}>{d}</Text>
                      {degree === d && <Feather name="check" size={13} color={PURPLE} />}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Field of study picker */}
            <View style={f.group}>
              <Text style={f.label}>Field of study</Text>
              <Pressable
                onPress={() => { setFieldOpen((o) => !o); setDegreeOpen(false); }}
                style={[f.input, s.pickerRow]}
              >
                <Text style={[s.pickerText, !fieldOfStudy && { color: "rgba(100,100,140,0.45)" }]}>
                  {fieldOfStudy || "e.g. Business"}
                </Text>
                <Feather name={fieldOpen ? "chevron-up" : "chevron-down"} size={16} color={TEXT2} />
              </Pressable>
              {fieldOpen && (
                <View style={s.dropdown}>
                  {FIELDS_OF_STUDY.map((fos, idx) => (
                    <Pressable
                      key={fos}
                      onPress={() => { setFieldOfStudy(fos); setFieldOpen(false); }}
                      style={[
                        s.dropItem,
                        fieldOfStudy === fos && s.dropItemActive,
                        idx === FIELDS_OF_STUDY.length - 1 && { borderBottomWidth: 0 },
                      ]}
                    >
                      <Text style={[s.dropText, fieldOfStudy === fos && s.dropTextActive]}>{fos}</Text>
                      {fieldOfStudy === fos && <Feather name="check" size={13} color={PURPLE} />}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Dates */}
            <View style={s.dateGroup}>
              <View style={s.dateHalf}>
                <Text style={f.label}>Start Date</Text>
                <NativeInput
                  style={[f.input, { height: 48 }]}
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="MM / YYYY"
                  placeholderTextColor="rgba(100,100,140,0.45)"
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <View style={s.dateHalf}>
                <Text style={f.label}>End Date</Text>
                <NativeInput
                  style={[f.input, { height: 48 }, currentlyStudying && s.inputDisabled]}
                  value={currentlyStudying ? "Present" : endDate}
                  onChangeText={setEndDate}
                  placeholder="MM / YYYY"
                  placeholderTextColor="rgba(100,100,140,0.45)"
                  editable={!currentlyStudying}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>

            {/* Checkbox */}
            <Pressable onPress={() => setCurrentlyStudying((v) => !v)} style={s.checkRow}>
              <View style={[s.checkbox, currentlyStudying && s.checkboxOn]}>
                {currentlyStudying && <View style={s.checkMark} />}
              </View>
              <Text style={s.checkLabel}>I am currently studying in this role</Text>
            </Pressable>

            {/* Description */}
            <Field label="Description">
              <NativeInput
                style={[f.input, f.textarea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Relevant coursework, achievements, activities…"
                placeholderTextColor="rgba(100,100,140,0.45)"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </Field>

            {/* Buttons */}
            <View style={s.btnRow}>
              <Pressable onPress={() => router.back()} style={s.cancelBtn}>
                <Text style={s.cancelText}>Cancel</Text>
              </Pressable>
              <View style={[s.addShadow, !isValid && { shadowOpacity: 0 }]}>
                <Pressable
                  onPress={handleAdd}
                  disabled={!isValid || saving}
                  style={({ pressed }) => [
                    s.addClip,
                    !isValid && { opacity: 0.45 },
                    pressed && { opacity: 0.88 },
                  ]}
                  testID="add-education-btn"
                >
                  <LinearGradient
                    colors={BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.addGrad}
                  >
                    <Text style={s.addText}>{saving ? "Adding…" : "Add"}</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={f.group}>
      <Text style={f.label}>{label}</Text>
      {children}
    </View>
  );
}

const f = StyleSheet.create({
  group: { marginBottom: 18 },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: TEXT1,
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderRadius: 26,
    backgroundColor: CARD,
    paddingHorizontal: 18,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: TEXT1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  textarea: {
    height: 120,
    paddingTop: 16,
    paddingBottom: 16,
    borderRadius: 20,
    textAlignVertical: "top",
  },
});

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG, justifyContent: "flex-end" },
  sheet: {
    flex: 1,
    backgroundColor: "#FAFBFE",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D0D0E0",
    alignSelf: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  scroll: { paddingHorizontal: 20 },

  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pickerText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: TEXT1,
  },
  dropdown: {
    marginTop: 6,
    borderRadius: 16,
    backgroundColor: CARD,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: "hidden",
    marginBottom: 4,
  },
  dropItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  dropItemActive: { backgroundColor: "rgba(83,52,254,0.05)" },
  dropText: { fontSize: 14, fontFamily: "Inter_400Regular", color: TEXT1 },
  dropTextActive: { fontFamily: "Inter_600SemiBold", color: PURPLE },

  dateGroup: { flexDirection: "row", gap: 12, marginBottom: 18 },
  dateHalf: { flex: 1 },
  inputDisabled: { color: TEXT2, backgroundColor: "#F0F0F8" },

  checkRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: BORDER,
    backgroundColor: CARD,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { borderColor: PURPLE, backgroundColor: PURPLE },
  checkMark: {
    width: 10,
    height: 6,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#FFFFFF",
    transform: [{ rotate: "-45deg" }, { translateY: -1 }],
  },
  checkLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: TEXT1,
    flex: 1,
  },

  btnRow: { flexDirection: "row", gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: CARD,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cancelText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: TEXT1 },
  addShadow: {
    flex: 1,
    borderRadius: 27,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  addClip: { borderRadius: 27, overflow: "hidden" },
  addGrad: { height: 54, alignItems: "center", justifyContent: "center" },
  addText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
});
