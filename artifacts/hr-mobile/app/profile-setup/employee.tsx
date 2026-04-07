import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { useAuth } from "@/context/AuthContext";

const PROFILE_DATA_KEY = "@hirereel_employee_profile";

const BRAND = {
  purple: "#5334FE",
  pink: "#F530FF",
  grad: ["#5334FE", "#F530FF"] as const,
  title: "#1A1A2E",
  body: "#6B7280",
  card: "#FFFFFF",
  error: "#EF4444",
};

interface EmployeeProfile {
  fullName: string;
  headline: string;
  bio: string;
  skills: string[];
  location: string;
}

export default function EmployeeProfileSetup() {
  const insets = useSafeAreaInsets();
  const { user, updateProfile, completeProfileSetup } = useAuth();
  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const [form, setForm] = useState<EmployeeProfile>({
    fullName: user?.fullName ?? "",
    headline: user?.headline ?? "",
    bio: user?.bio ?? "",
    skills: user?.skills ?? [],
    location: user?.location ?? "",
  });
  const [skillInput, setSkillInput] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof EmployeeProfile, string>>>({});
  const [saving, setSaving] = useState(false);

  // Load previously saved profile data (handles back-navigation & app restarts)
  useEffect(() => {
    AsyncStorage.getItem(PROFILE_DATA_KEY).then((raw) => {
      if (!raw) return;
      try {
        const saved: EmployeeProfile = JSON.parse(raw);
        setForm((prev) => ({
          fullName: saved.fullName || prev.fullName,
          headline: saved.headline || prev.headline,
          bio: saved.bio || prev.bio,
          skills: saved.skills?.length ? saved.skills : prev.skills,
          location: saved.location || prev.location,
        }));
      } catch {}
    });
  }, []);

  const set = (field: keyof EmployeeProfile) => (val: string) =>
    setForm((f) => ({ ...f, [field]: val }));

  const addSkill = () => {
    const skill = skillInput.trim();
    if (!skill || form.skills.includes(skill)) { setSkillInput(""); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setForm((f) => ({ ...f, skills: [...f.skills, skill] }));
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setForm((f) => ({ ...f, skills: f.skills.filter((s) => s !== skill) }));
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.fullName.trim()) errs.fullName = "Full name is required";
    if (!form.headline.trim()) errs.headline = "Headline is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaving(true);
    try {
      await AsyncStorage.setItem(PROFILE_DATA_KEY, JSON.stringify(form));
      await updateProfile({
        fullName: form.fullName,
        headline: form.headline,
        bio: form.bio,
        skills: form.skills,
        location: form.location,
      });
      await completeProfileSetup();
      router.replace("/(employee)");
    } catch {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await completeProfileSetup();
    router.replace("/(employee)");
  };

  const canSave = form.fullName.trim().length > 0 && form.headline.trim().length > 0;

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["#EDE9FE", "#F5F3FF", "#FFFFFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glowPurple} />

      <View style={styles.topBar}>
        <View style={styles.stepBadge}>
          <LinearGradient
            colors={BRAND.grad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.stepBadgeGrad}
          >
            <Text style={styles.stepBadgeText}>Profile Setup</Text>
          </LinearGradient>
        </View>
        <Pressable testID="skip-profile-setup" onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 100 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <LinearGradient
              colors={BRAND.grad}
              style={styles.headerIcon}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Feather name="user" size={26} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.title}>Complete Your{"\n"}Profile</Text>
            <Text style={styles.subtitle}>Help employers get to know you better</Text>
          </View>

          {/* Personal Details */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Personal Details</Text>
            <View style={styles.card}>
              <FormField
                label="Full Name"
                icon="user"
                required
                value={form.fullName}
                onChangeText={set("fullName")}
                placeholder="Jane Smith"
                autoCapitalize="words"
                error={errors.fullName}
                testID="fullname-input"
              />
              <FormField
                label="Professional Headline"
                icon="align-left"
                required
                value={form.headline}
                onChangeText={set("headline")}
                placeholder="e.g. Senior Product Designer"
                error={errors.headline}
                testID="headline-input"
              />
              <FormField
                label="Location"
                icon="map-pin"
                value={form.location}
                onChangeText={set("location")}
                placeholder="e.g. London, UK"
                testID="location-input"
              />
            </View>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>About You</Text>
            <View style={styles.card}>
              <View style={styles.fieldWrap}>
                <View style={styles.fieldLabel}>
                  <Feather name="file-text" size={14} color={BRAND.purple} />
                  <Text style={styles.labelText}>Bio</Text>
                </View>
                <NativeInput
                  testID="bio-input"
                  style={styles.textArea}
                  value={form.bio}
                  onChangeText={set("bio")}
                  placeholder="Tell recruiters about yourself, your experience, and what you're looking for..."
                  placeholderTextColor={BRAND.body}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </View>
          </View>

          {/* Skills */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Skills</Text>
            <View style={styles.card}>
              <View style={styles.fieldWrap}>
                <View style={styles.fieldLabel}>
                  <Feather name="zap" size={14} color={BRAND.purple} />
                  <Text style={styles.labelText}>Add Skills</Text>
                </View>
                <View style={styles.skillInputRow}>
                  <NativeInput
                    testID="skill-input"
                    style={styles.skillInput}
                    value={skillInput}
                    onChangeText={setSkillInput}
                    placeholder="e.g. React Native"
                    placeholderTextColor={BRAND.body}
                    returnKeyType="done"
                    onSubmitEditing={addSkill}
                  />
                  <Pressable
                    testID="add-skill-btn"
                    onPress={addSkill}
                    style={({ pressed }) => [styles.addSkillBtn, pressed && { opacity: 0.8 }]}
                  >
                    <LinearGradient
                      colors={BRAND.grad}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.addSkillGrad}
                    >
                      <Feather name="plus" size={18} color="#FFF" />
                    </LinearGradient>
                  </Pressable>
                </View>

                {form.skills.length > 0 ? (
                  <View style={styles.skillTags}>
                    {form.skills.map((skill) => (
                      <View key={skill} style={styles.skillTag}>
                        <Text style={styles.skillTagText}>{skill}</Text>
                        <Pressable
                          testID={`remove-skill-${skill}`}
                          onPress={() => removeSkill(skill)}
                          style={styles.skillTagRemove}
                        >
                          <Feather name="x" size={12} color={BRAND.purple} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.skillHint}>
                    Type a skill and press Enter or tap + to add it
                  </Text>
                )}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer — outer View carries shadow; inner Pressable clips gradient */}
      <View style={[styles.footer, { paddingBottom: botPad + 20 }]}>
        <View style={[styles.saveShadow, !canSave && styles.saveShadowDisabled]}>
          <Pressable
            testID="save-profile-btn"
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [
              styles.saveClip,
              pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
            ]}
          >
            <LinearGradient
              colors={canSave ? BRAND.grad : (["#C4BDF9", "#F5AAFE"] as const)}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveInner}
            >
              <Text style={styles.saveBtnText}>
                {saving ? "Saving..." : "Save & Continue"}
              </Text>
              {!saving && <Feather name="arrow-right" size={18} color="#FFF" />}
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function FormField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  error,
  required,
  autoCapitalize,
  testID,
}: {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  error?: string;
  required?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  testID?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      <View style={styles.fieldLabel}>
        <Feather name={icon} size={14} color={BRAND.purple} />
        <Text style={styles.labelText}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      </View>
      <NativeInput
        testID={testID}
        style={[
          styles.input,
          focused && styles.inputFocused,
          !!error && styles.inputError,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={BRAND.body}
        autoCapitalize={autoCapitalize}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {error && (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={12} color={BRAND.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  glowPurple: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(83,52,254,0.12)",
    top: -80,
    right: -80,
    opacity: 0.5,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  stepBadge: { borderRadius: 20, overflow: "hidden" },
  stepBadgeGrad: { paddingVertical: 6, paddingHorizontal: 14 },
  stepBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#FFF" },
  skipText: { fontSize: 15, fontFamily: "Inter_500Medium", color: BRAND.body },

  scroll: { paddingHorizontal: 20, paddingTop: 4 },

  header: { marginBottom: 24 },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: BRAND.purple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: BRAND.title,
    lineHeight: 36,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", color: BRAND.body },

  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: BRAND.purple,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 10,
    marginLeft: 2,
  },
  card: {
    backgroundColor: BRAND.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.1)",
    padding: 16,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  fieldWrap: { gap: 6 },
  fieldLabel: { flexDirection: "row", alignItems: "center", gap: 6 },
  labelText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: BRAND.title },
  required: { color: BRAND.pink },

  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FAFAFF",
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: BRAND.title,
  },
  inputFocused: {
    borderColor: BRAND.purple,
    backgroundColor: "#FFFFFF",
    shadowColor: BRAND.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  inputError: { borderColor: BRAND.error },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  errorText: { fontSize: 12, fontFamily: "Inter_400Regular", color: BRAND.error },

  textArea: {
    minHeight: 100,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FAFAFF",
    paddingHorizontal: 14,
    paddingTop: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: BRAND.title,
    lineHeight: 22,
  },

  skillInputRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  skillInput: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FAFAFF",
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: BRAND.title,
  },
  addSkillBtn: { borderRadius: 12, overflow: "hidden" },
  addSkillGrad: { width: 46, height: 46, alignItems: "center", justifyContent: "center" },
  skillTags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: `${BRAND.purple}12`,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: `${BRAND.purple}25`,
    paddingVertical: 6,
    paddingLeft: 12,
    paddingRight: 8,
  },
  skillTagText: { fontSize: 13, fontFamily: "Inter_500Medium", color: BRAND.purple },
  skillTagRemove: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: `${BRAND.purple}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  skillHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: BRAND.body,
    fontStyle: "italic",
  },

  footer: { paddingHorizontal: 20, paddingTop: 8 },

  // Two-layer button: outer shadow (no overflow) + inner clip
  saveShadow: {
    borderRadius: 16,
    shadowColor: BRAND.purple,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  saveShadowDisabled: { shadowOpacity: 0.1, elevation: 2 },
  saveClip: {
    borderRadius: 16,
    overflow: "hidden",
  },
  saveInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 54,
    gap: 8,
  },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_600SemiBold", color: "#FFF" },
});
