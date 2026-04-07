import AsyncStorage from "@react-native-async-storage/async-storage";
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
import type { Experience } from "./(employee)/profile";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG     = "#F0F2FA";
const CARD   = "#FFFFFF";
const TEXT1  = "#1A1535";
const TEXT2  = "#7A7A9A";
const BORDER = "#EAEAF2";
const PURPLE = "#5334FE";

const EXP_KEY = "@hirereel_experience";

const LOCATION_TYPES = ["Remote", "Hybrid", "On-site"];

export default function AddExperienceScreen() {
  const insets = useSafeAreaInsets();
  const botPad = Platform.OS === "web" ? 32 : insets.bottom;

  const [jobTitle,     setJobTitle]     = useState("");
  const [company,      setCompany]      = useState("");
  const [location,     setLocation]     = useState("");
  const [startDate,    setStartDate]    = useState("");
  const [endDate,      setEndDate]      = useState("");
  const [currentJob,   setCurrentJob]   = useState(false);
  const [description,  setDescription]  = useState("");
  const [locType,      setLocType]      = useState("Remote");
  const [saving,       setSaving]       = useState(false);

  const isValid = jobTitle.trim().length > 0 && company.trim().length > 0;

  const cycleLocType = () => {
    const idx = LOCATION_TYPES.indexOf(locType);
    setLocType(LOCATION_TYPES[(idx + 1) % LOCATION_TYPES.length]);
  };

  const handleAdd = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      const newItem: Experience = {
        id: Date.now().toString(),
        jobTitle: jobTitle.trim(),
        company: company.trim(),
        location: location.trim() || locType,
        startDate: startDate.trim(),
        endDate: currentJob ? "" : endDate.trim(),
        currentJob,
        description: description.trim(),
      };
      const raw = await AsyncStorage.getItem(EXP_KEY);
      const existing: Experience[] = raw ? JSON.parse(raw) : [];
      await AsyncStorage.setItem(EXP_KEY, JSON.stringify([newItem, ...existing]));
      router.back();
    } catch {
      setSaving(false);
    }
  };

  return (
    <View style={s.root}>
      {/* Soft gradient background */}
      <LinearGradient
        colors={["#E8EAFA", "#EEF0FA", BG]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Sheet card */}
      <View style={s.sheet}>
        {/* Handle */}
        <View style={s.handle} />

        {/* Title */}
        <Text style={s.title}>Add Experience</Text>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={[s.scroll, { paddingBottom: botPad + 24 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Job Title */}
            <Field label="Job Title">
              <NativeInput
                style={f.input}
                value={jobTitle}
                onChangeText={setJobTitle}
                placeholder="e.g. Senior Product Designer"
                placeholderTextColor="rgba(100,100,140,0.45)"
                returnKeyType="next"
                testID="job-title-input"
              />
            </Field>

            {/* Company Name */}
            <Field label="Company Name">
              <NativeInput
                style={f.input}
                value={company}
                onChangeText={setCompany}
                placeholder="e.g. TechCorp Inc."
                placeholderTextColor="rgba(100,100,140,0.45)"
                returnKeyType="next"
                testID="company-input"
              />
            </Field>

            {/* Location */}
            <Field label="Location">
              <NativeInput
                style={f.input}
                value={location}
                onChangeText={setLocation}
                placeholder="e.g. San Francisco, CA or Remote"
                placeholderTextColor="rgba(100,100,140,0.45)"
                returnKeyType="next"
              />
            </Field>

            {/* Dates row */}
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
                  style={[f.input, { height: 48 }, currentJob && s.inputDisabled]}
                  value={currentJob ? "Present" : endDate}
                  onChangeText={setEndDate}
                  placeholder="MM / YYYY"
                  placeholderTextColor="rgba(100,100,140,0.45)"
                  editable={!currentJob}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>

            {/* Checkbox */}
            <Pressable onPress={() => setCurrentJob((v) => !v)} style={s.checkRow}>
              <View style={[s.checkbox, currentJob && s.checkboxOn]}>
                {currentJob && (
                  <View style={s.checkMark} />
                )}
              </View>
              <Text style={s.checkLabel}>I currently work here</Text>
            </Pressable>

            {/* Description */}
            <Field label="Description">
              <NativeInput
                style={[f.input, f.textarea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your responsibilities and achievements…"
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
                  testID="add-experience-btn"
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
  root: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: "flex-end",
  },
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
  scroll: {
    paddingHorizontal: 20,
  },

  /* Dates */
  dateGroup: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 18,
  },
  dateHalf: { flex: 1 },
  inputDisabled: {
    color: TEXT2,
    backgroundColor: "#F0F0F8",
  },

  /* Checkbox */
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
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
  checkboxOn: {
    borderColor: PURPLE,
    backgroundColor: PURPLE,
  },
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

  /* Buttons */
  btnRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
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
  cancelText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: TEXT1,
  },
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
  addGrad: {
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  addText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
});
