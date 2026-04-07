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

const COMPANY_PROFILE_KEY = "@hirereel_company_profile";

const BRAND = {
  purple: "#5334FE",
  pink: "#F530FF",
  grad: ["#5334FE", "#F530FF"] as const,
  title: "#1A1A2E",
  body: "#6B7280",
  card: "#FFFFFF",
  error: "#EF4444",
};

const INDUSTRIES = [
  "Technology",
  "Finance",
  "Healthcare",
  "Education",
  "Retail",
  "Media",
  "Consulting",
  "Manufacturing",
  "Other",
];

interface CompanyProfile {
  companyName: string;
  industry: string;
  description: string;
  website: string;
  location: string;
}

export default function CompanyProfileSetup() {
  const insets = useSafeAreaInsets();
  const { user, updateProfile, completeProfileSetup } = useAuth();
  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const [form, setForm] = useState<CompanyProfile>({
    companyName: user?.companyName ?? "",
    industry: user?.industry ?? "",
    description: user?.description ?? "",
    website: user?.website ?? "",
    location: user?.location ?? "",
  });
  const [industryOpen, setIndustryOpen] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof CompanyProfile, string>>>({});
  const [saving, setSaving] = useState(false);

  // Load previously saved profile data (handles back-navigation & app restarts)
  useEffect(() => {
    AsyncStorage.getItem(COMPANY_PROFILE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const saved: CompanyProfile = JSON.parse(raw);
        setForm((prev) => ({
          companyName: saved.companyName || prev.companyName,
          industry: saved.industry || prev.industry,
          description: saved.description || prev.description,
          website: saved.website || prev.website,
          location: saved.location || prev.location,
        }));
      } catch {}
    });
  }, []);

  const set = (field: keyof CompanyProfile) => (val: string) =>
    setForm((f) => ({ ...f, [field]: val }));

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.companyName.trim()) errs.companyName = "Company name is required";
    if (!form.industry) errs.industry = "Please select an industry";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaving(true);
    try {
      await AsyncStorage.setItem(COMPANY_PROFILE_KEY, JSON.stringify(form));
      await updateProfile({
        companyName: form.companyName,
        industry: form.industry,
        description: form.description,
        website: form.website,
        location: form.location,
      });
      await completeProfileSetup();
      router.replace("/(company)");
    } catch {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await completeProfileSetup();
    router.replace("/(company)");
  };

  const canSave = form.companyName.trim().length > 0 && form.industry.length > 0;

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["#EDE9FE", "#F5F3FF", "#FFFFFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glowPink} />

      <View style={styles.topBar}>
        <View style={styles.stepBadge}>
          <LinearGradient
            colors={BRAND.grad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.stepBadgeGrad}
          >
            <Text style={styles.stepBadgeText}>Company Setup</Text>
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
              <Feather name="briefcase" size={26} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.title}>Set Up Your{"\n"}Company Profile</Text>
            <Text style={styles.subtitle}>Help candidates learn about your company</Text>
          </View>

          {/* Company Info */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Company Info</Text>
            <View style={styles.card}>
              <FormField
                label="Company Name"
                icon="briefcase"
                required
                value={form.companyName}
                onChangeText={set("companyName")}
                placeholder="Acme Inc."
                autoCapitalize="words"
                error={errors.companyName}
                testID="company-name-input"
              />
              <FormField
                label="Website"
                icon="globe"
                value={form.website}
                onChangeText={set("website")}
                placeholder="https://yourcompany.com"
                keyboardType="url"
                autoCapitalize="none"
                testID="website-input"
              />
              <FormField
                label="Location"
                icon="map-pin"
                value={form.location}
                onChangeText={set("location")}
                placeholder="e.g. San Francisco, CA"
                testID="location-input"
              />
            </View>
          </View>

          {/* Industry */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Industry</Text>
            <View style={styles.card}>
              <View style={styles.fieldWrap}>
                <View style={styles.fieldLabel}>
                  <Feather name="tag" size={14} color={BRAND.purple} />
                  <Text style={styles.labelText}>
                    Select Industry <Text style={styles.required}>*</Text>
                  </Text>
                </View>

                <Pressable
                  testID="industry-picker"
                  onPress={() => setIndustryOpen((o) => !o)}
                  style={[
                    styles.pickerBtn,
                    errors.industry ? styles.inputError : undefined,
                    form.industry ? styles.pickerBtnSelected : undefined,
                  ]}
                >
                  <Text style={[styles.pickerText, !form.industry && { color: BRAND.body }]}>
                    {form.industry || "Choose your industry"}
                  </Text>
                  <Feather
                    name={industryOpen ? "chevron-up" : "chevron-down"}
                    size={16}
                    color={form.industry ? BRAND.purple : BRAND.body}
                  />
                </Pressable>

                {errors.industry && (
                  <View style={styles.errorRow}>
                    <Feather name="alert-circle" size={12} color={BRAND.error} />
                    <Text style={styles.errorText}>{errors.industry}</Text>
                  </View>
                )}

                {industryOpen && (
                  <View style={styles.dropdown}>
                    {INDUSTRIES.map((ind, idx) => (
                      <Pressable
                        key={ind}
                        testID={`industry-${ind.toLowerCase()}`}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          setForm((f) => ({ ...f, industry: ind }));
                          setIndustryOpen(false);
                          if (errors.industry) setErrors((e) => ({ ...e, industry: undefined }));
                        }}
                        style={[
                          styles.dropdownItem,
                          form.industry === ind && styles.dropdownItemSelected,
                          idx === INDUSTRIES.length - 1 && { borderBottomWidth: 0 },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            form.industry === ind && {
                              color: BRAND.purple,
                              fontFamily: "Inter_600SemiBold",
                            },
                          ]}
                        >
                          {ind}
                        </Text>
                        {form.industry === ind && (
                          <Feather name="check" size={14} color={BRAND.purple} />
                        )}
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>About</Text>
            <View style={styles.card}>
              <View style={styles.fieldWrap}>
                <View style={styles.fieldLabel}>
                  <Feather name="file-text" size={14} color={BRAND.purple} />
                  <Text style={styles.labelText}>Company Description</Text>
                </View>
                <NativeInput
                  testID="description-input"
                  style={styles.textArea}
                  value={form.description}
                  onChangeText={set("description")}
                  placeholder="Describe your company, mission, culture, and what makes it a great place to work..."
                  placeholderTextColor={BRAND.body}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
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
  keyboardType,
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
  keyboardType?: "default" | "url" | "email-address";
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
        keyboardType={keyboardType}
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
  glowPink: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(245,48,255,0.1)",
    top: -60,
    right: -60,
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

  pickerBtn: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FAFAFF",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pickerBtnSelected: {
    borderColor: BRAND.purple,
    backgroundColor: "#FFFFFF",
  },
  pickerText: { fontSize: 15, fontFamily: "Inter_400Regular", color: BRAND.title },

  dropdown: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    marginTop: 4,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(83,52,254,0.06)",
  },
  dropdownItemSelected: { backgroundColor: "rgba(83,52,254,0.06)" },
  dropdownItemText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: BRAND.title,
  },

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
