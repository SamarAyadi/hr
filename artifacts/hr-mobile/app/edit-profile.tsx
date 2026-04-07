import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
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
import { useAuth } from "@/context/AuthContext";
import { useSmartBack } from "@/hooks/useSmartBack";

const BRAND: [string, string]  = ["#5334FE", "#F530FF"];
const BG     = "#F0F2FA";
const CARD   = "#FFFFFF";
const TEXT1  = "#1A1535";
const TEXT2  = "#7A7A9A";
const BORDER = "#EAEAF2";
const INPUT_BG = "#F5F5FA";
const PURPLE = "#5334FE";
const GREEN  = "#27AE60";

const EMPLOYEE_PROFILE_KEY = "@hirereel_employee_profile";
const COMPANY_PROFILE_KEY  = "@hirereel_company_profile";

const STATUS_OPTIONS = ["Available", "Not Available", "Open to opportunities"];
const COUNTRY_OPTIONS = ["United States", "United Kingdom", "France", "UAE", "Saudi Arabia", "Other"];
const INDUSTRIES = [
  "Technology", "Finance", "Healthcare", "Education",
  "Retail", "Media", "Consulting", "Manufacturing", "Other",
];

/* ── Light Field ──────────────────────────────────────────────── */
function LightField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
  autoCapitalize,
  testID,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "url" | "email-address";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  testID?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[f.group, !label && { marginBottom: 0 }]}>
      {!!label && <Text style={f.label}>{label}</Text>}
      <NativeInput
        testID={testID}
        style={[
          f.input,
          multiline && f.inputMulti,
          focused && f.inputFocused,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(100,100,140,0.45)"
        multiline={multiline}
        numberOfLines={multiline ? 5 : 1}
        textAlignVertical={multiline ? "top" : "center"}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

/* ── Light Dropdown ───────────────────────────────────────────── */
function LightDropdown({
  label,
  value,
  options,
  onChange,
  green,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  green?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const isGreen = green && value === "Available";
  return (
    <View style={f.group}>
      {!!label && <Text style={f.label}>{label}</Text>}
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={[
          f.input,
          f.row,
          isGreen && f.inputGreen,
          open && f.inputFocused,
        ]}
      >
        {isGreen && <View style={f.greenDot} />}
        <Text style={[f.inputText, isGreen && { color: GREEN }]}>
          {value || options[0]}
        </Text>
        <Feather
          name={open ? "chevron-up" : "chevron-down"}
          size={16}
          color={isGreen ? GREEN : TEXT2}
        />
      </Pressable>
      {open && (
        <View style={f.dropdown}>
          {options.map((opt, idx) => (
            <Pressable
              key={opt}
              onPress={() => { onChange(opt); setOpen(false); }}
              style={[
                f.dropItem,
                value === opt && f.dropItemActive,
                idx === options.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <Text style={[f.dropText, value === opt && f.dropTextActive]}>
                {opt}
              </Text>
              {value === opt && <Feather name="check" size={14} color={PURPLE} />}
            </Pressable>
          ))}
        </View>
      )}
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
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  inputMulti: {
    height: 130,
    paddingTop: 16,
    paddingBottom: 16,
    borderRadius: 20,
  },
  inputFocused: {
    borderColor: PURPLE,
    borderWidth: 1.5,
  },
  inputGreen: {
    borderColor: "rgba(39,174,96,0.35)",
    backgroundColor: "rgba(39,174,96,0.06)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  inputText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: TEXT1,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GREEN,
    marginRight: 8,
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
  },
  dropItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  dropItemActive: { backgroundColor: "rgba(83,52,254,0.05)" },
  dropText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: TEXT1,
  },
  dropTextActive: {
    fontFamily: "Inter_600SemiBold",
    color: PURPLE,
  },
});

/* ── Row pair (2 dropdowns side by side) ─────────────────────── */
function RowPair({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 12, marginBottom: 18 }}>
      <View style={{ flex: 1 }}>{left}</View>
      <View style={{ flex: 1 }}>{right}</View>
    </View>
  );
}

/* ── Screen ───────────────────────────────────────────────────── */
export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateProfile } = useAuth();

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const isCompany = user?.role === "company";
  const profileFallback = isCompany ? "/(company)/profile" : "/(employee)/profile";
  const goBack = useSmartBack(profileFallback);

  /* Employee fields */
  const [fullName,   setFullName]   = useState(user?.fullName  ?? "");
  const [headline,   setHeadline]   = useState(user?.headline  ?? "");
  const [location,   setLocation]   = useState(user?.location  ?? "");
  const [bio,        setBio]        = useState(user?.bio       ?? "");
  const [status,     setStatus]     = useState("Available");
  const [country,    setCountry]    = useState(COUNTRY_OPTIONS[0]);

  /* Company fields */
  const [companyName,  setCompanyName]  = useState(user?.companyName  ?? "");
  const [industry,     setIndustry]     = useState(user?.industry     ?? "");
  const [description,  setDescription]  = useState(user?.description  ?? "");
  const [website,      setWebsite]      = useState(user?.website      ?? "");

  const [saving, setSaving] = useState(false);

  const canSave = isCompany
    ? companyName.trim().length > 0
    : fullName.trim().length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaving(true);
    try {
      if (isCompany) {
        const data = {
          companyName: companyName.trim(),
          industry,
          description,
          website: website.trim(),
          location: location.trim(),
        };
        await AsyncStorage.setItem(COMPANY_PROFILE_KEY, JSON.stringify(data));
        await updateProfile(data);
      } else {
        const data = {
          fullName: fullName.trim(),
          headline: headline.trim(),
          bio,
          location: location.trim(),
        };
        await AsyncStorage.setItem(EMPLOYEE_PROFILE_KEY, JSON.stringify(data));
        await updateProfile(data);
      }
      goBack();
    } catch {
      setSaving(false);
    }
  };

  const nameInitial = (isCompany ? companyName : fullName)?.charAt(0)?.toUpperCase() || "U";

  return (
    <View style={s.root}>
      {/* Light background gradient */}
      <LinearGradient
        colors={["#ECEEf9", "#F4F5FB", BG]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* ── Header ──────────────────────────────────────────── */}
        <View style={[s.header, { paddingTop: topPad + 8 }]}>
          <Pressable onPress={goBack} style={s.backBtn} hitSlop={8}>
            <View style={s.backCircle}>
              <Feather name="chevron-left" size={20} color={TEXT1} />
            </View>
          </Pressable>
          <Text style={s.headerTitle}>Edit Profile</Text>
          {/* Save button */}
          <Pressable
            onPress={handleSave}
            disabled={!canSave || saving}
            style={({ pressed }) => [
              s.saveBtn,
              !canSave && { opacity: 0.4 },
              pressed && { opacity: 0.82 },
            ]}
          >
            <LinearGradient
              colors={canSave ? BRAND : (["#C8C8D8", "#C8C8D8"] as [string, string])}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={s.saveBtnGrad}
            >
              <Text style={s.saveBtnText}>{saving ? "Saving…" : "Save"}</Text>
            </LinearGradient>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={[s.scroll, { paddingBottom: botPad + 60 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Avatar row ────────────────────────────────────── */}
          <View style={s.avatarSection}>
            <View style={s.avatarGlow}>
              <LinearGradient
                colors={BRAND}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={s.avatarRing}
              >
                <View style={s.avatarGap}>
                  <LinearGradient
                    colors={["#7B5FFF", "#5334FE"]}
                    style={s.avatarInner}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={s.avatarInitial}>{nameInitial}</Text>
                  </LinearGradient>
                </View>
              </LinearGradient>
              {/* Camera overlay */}
              <Pressable style={s.cameraOverlay} hitSlop={4}>
                <LinearGradient
                  colors={["#3E9BFF", "#2272FF"]}
                  style={s.cameraGrad}
                >
                  <Feather name="camera" size={14} color="#FFFFFF" />
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          {/* ── Fields ────────────────────────────────────────── */}
          <View style={s.fields}>
            {isCompany ? (
              <>
                <LightField
                  label="Company Name"
                  value={companyName}
                  onChangeText={setCompanyName}
                  placeholder="Acme Inc."
                  autoCapitalize="words"
                  testID="company-name-input"
                />
                <LightField
                  label="Website"
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="https://yourcompany.com"
                  keyboardType="url"
                  autoCapitalize="none"
                  testID="website-input"
                />
                <LightField
                  label="Location"
                  value={location}
                  onChangeText={setLocation}
                  placeholder="San Francisco, CA"
                  testID="location-input"
                />
                <LightDropdown
                  label="Industry"
                  value={industry}
                  options={INDUSTRIES}
                  onChange={setIndustry}
                />
                <LightField
                  label="About"
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Describe your company, mission, and culture..."
                  multiline
                  testID="description-input"
                />
              </>
            ) : (
              <>
                <LightField
                  label="Name"
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Mark Martinez"
                  autoCapitalize="words"
                  testID="fullname-input"
                />
                <LightField
                  label="Position"
                  value={headline}
                  onChangeText={setHeadline}
                  placeholder="Software Engineer"
                  testID="headline-input"
                />

                {/* Availability row: Country + City */}
                <View style={f.group}>
                  <Text style={f.label}>Availability</Text>
                  <RowPair
                    left={
                      <LightDropdown
                        label=""
                        value={country}
                        options={COUNTRY_OPTIONS}
                        onChange={setCountry}
                      />
                    }
                    right={
                      <LightField
                        label=""
                        value={location}
                        onChangeText={setLocation}
                        placeholder="City"
                        testID="location-input"
                      />
                    }
                  />
                </View>

                {/* Status */}
                <LightDropdown
                  label="Status"
                  value={status}
                  options={STATUS_OPTIONS}
                  onChange={setStatus}
                  green
                />

                {/* About */}
                <LightField
                  label="About"
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell employers about yourself..."
                  multiline
                  testID="bio-input"
                />
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 12,
  },
  backBtn: {},
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: CARD,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: TEXT1,
  },
  saveBtn: {
    borderRadius: 22,
    overflow: "hidden",
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  saveBtnGrad: {
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  saveBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },

  scroll: { paddingHorizontal: 20 },

  /* Avatar */
  avatarSection: {
    alignItems: "center",
    paddingVertical: 24,
  },
  avatarGlow: {
    position: "relative",
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
    borderRadius: 60,
  },
  avatarRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    padding: 3,
  },
  avatarGap: {
    flex: 1,
    borderRadius: 57,
    padding: 3,
    backgroundColor: "#FFFFFF",
  },
  avatarInner: {
    flex: 1,
    borderRadius: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 42,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  cameraOverlay: {
    position: "absolute",
    bottom: 4,
    right: 4,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  cameraGrad: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  fields: { gap: 0 },
});
