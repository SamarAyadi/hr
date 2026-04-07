import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import NativeInput from "@/components/NativeInput";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG     = "#F0F2FA";
const CARD   = "#FFFFFF";
const TEXT1  = "#1A1535";
const TEXT2  = "#7A7A9A";
const BORDER = "#EAEAF2";
const PURPLE = "#5334FE";

const EMPLOYEE_PROFILE_KEY = "@hirereel_employee_profile";

const SUGGESTED = [
  "UX Writing", "Figma", "Team Leadership", "Github",
  "Photoshop", "Excel", "React Native", "Design Systems",
  "Prototyping", "Branding", "User Research", "TypeScript",
];

export default function AddSkillScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateProfile } = useAuth();
  const inputRef = useRef<TextInput>(null);
  const botPad = Platform.OS === "web" ? 32 : insets.bottom;

  const [inputValue, setInputValue] = useState("");
  const [skills, setSkills]         = useState<string[]>(user?.skills ?? []);
  const [saving, setSaving]         = useState(false);

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed || skills.includes(trimmed)) return;
    setSkills((prev) => [...prev, trimmed]);
    setInputValue("");
    inputRef.current?.focus();
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const handleAdd = async () => {
    if (skills.length === 0 || saving) return;
    setSaving(true);
    try {
      await updateProfile({ skills });
      const raw = await AsyncStorage.getItem(EMPLOYEE_PROFILE_KEY);
      const existing = raw ? JSON.parse(raw) : {};
      await AsyncStorage.setItem(EMPLOYEE_PROFILE_KEY, JSON.stringify({ ...existing, skills }));
      router.back();
    } catch {
      setSaving(false);
    }
  };

  const remaining = SUGGESTED.filter((s) => !skills.includes(s));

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
        <Text style={s.title}>Add Skill</Text>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={[s.scroll, { paddingBottom: botPad + 24 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Skill input */}
            <View style={s.inputGroup}>
              <Text style={s.label}>Skill</Text>
              <NativeInput
                ref={inputRef}
                style={f.input}
                value={inputValue}
                onChangeText={setInputValue}
                placeholder="e.g. Project Management"
                placeholderTextColor="rgba(100,100,140,0.45)"
                returnKeyType="done"
                onSubmitEditing={() => addSkill(inputValue)}
                testID="skill-input"
              />
            </View>

            {/* Added skills */}
            {skills.length > 0 && (
              <View style={s.section}>
                <Text style={s.sectionTitle}>Added</Text>
                <View style={s.chipsRow}>
                  {skills.map((skill) => (
                    <Pressable
                      key={skill}
                      onPress={() => removeSkill(skill)}
                      style={s.addedChip}
                      testID={`remove-${skill}`}
                    >
                      <Text style={s.addedChipText}>{skill}</Text>
                      <View style={s.removeX}>
                        <Text style={s.removeXText}>×</Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* Suggested chips */}
            {remaining.length > 0 && (
              <View style={s.section}>
                <View style={s.chipsRow}>
                  {remaining.slice(0, 10).map((skill) => (
                    <Pressable
                      key={skill}
                      onPress={() => addSkill(skill)}
                      style={({ pressed }) => [s.suggestChip, pressed && { opacity: 0.7 }]}
                      testID={`suggest-${skill}`}
                    >
                      <Text style={s.suggestText}>{skill}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* Buttons */}
            <View style={s.btnRow}>
              <Pressable onPress={() => router.back()} style={s.cancelBtn}>
                <Text style={s.cancelText}>Cancel</Text>
              </Pressable>
              <View style={[s.addShadow, skills.length === 0 && { shadowOpacity: 0 }]}>
                <Pressable
                  onPress={handleAdd}
                  disabled={skills.length === 0 || saving}
                  style={({ pressed }) => [
                    s.addClip,
                    skills.length === 0 && { opacity: 0.45 },
                    pressed && { opacity: 0.88 },
                  ]}
                  testID="save-skills-btn"
                >
                  <LinearGradient
                    colors={BRAND}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={s.addGrad}
                  >
                    <Text style={s.addText}>{saving ? "Saving…" : "Add"}</Text>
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

const f = StyleSheet.create({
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

  inputGroup: { marginBottom: 20 },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: TEXT1,
    marginBottom: 10,
  },

  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: TEXT2,
    marginBottom: 10,
  },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },

  addedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(83,52,254,0.08)",
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.2)",
  },
  addedChipText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: PURPLE,
  },
  removeX: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(83,52,254,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  removeXText: {
    fontSize: 14,
    color: PURPLE,
    lineHeight: 16,
    textAlign: "center",
  },

  suggestChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: CARD,
    borderWidth: 1.5,
    borderColor: BORDER,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  suggestText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: TEXT1,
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
