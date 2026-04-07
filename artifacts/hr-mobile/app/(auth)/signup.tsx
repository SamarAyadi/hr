import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import NativeInput from "@/components/NativeInput";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { useTranslation } from "react-i18next";
import { useAuth, UserRole, ONBOARDING_ACCOUNT_TYPE_KEY } from "@/context/AuthContext";
import { useSmartBack } from "@/hooks/useSmartBack";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const { signUp, isLoading } = useAuth();
  const goBack = useSmartBack("/(auth)/login");

  const [role, setRole] = useState<UserRole>("employee");
  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_ACCOUNT_TYPE_KEY).then((stored) => {
      setRole(stored === "company" ? "company" : "employee");
    });
  }, []);

  const [fullName, setFullName]           = useState("");
  const [companyName, setCompanyName]     = useState("");
  const [email, setEmail]                 = useState("");
  const [password, setPassword]           = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass]           = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);
  const [loading, setLoading]             = useState(false);
  const [focused, setFocused]             = useState<string | null>(null);
  const [errors, setErrors]               = useState<{
    fullName?: string; companyName?: string; email?: string;
    password?: string; confirmPassword?: string; general?: string;
  }>({});

  const { t } = useTranslation();
  const topPad    = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const isCompany = role === "company";

  /* ── Content entrance animation ───────────────────────────────── */
  const contentFade  = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(18)).current;
  useEffect(() => {
    const native = Platform.OS !== "web";
    Animated.parallel([
      Animated.timing(contentFade,  { toValue: 1, duration: 500, delay: 200, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
      Animated.timing(contentSlide, { toValue: 0, duration: 500, delay: 200, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
    ]).start();
  }, []);

  /* ── Validation ────────────────────────────────────────────────── */
  const validate = () => {
    const e: typeof errors = {};
    if (isCompany && !companyName.trim()) e.companyName = t("auth.error_companyname_required");
    if (!isCompany && !fullName.trim())   e.fullName = t("auth.error_fullname_required");
    if (!email.trim())                    e.email = t("auth.error_email_required");
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = t("auth.error_invalid_email");
    if (!password)                        e.password = t("auth.error_password_required");
    else if (password.length < 6)         e.password = t("auth.error_password_short");
    if (password !== confirmPassword)     e.confirmPassword = t("auth.error_passwords_mismatch");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    const result = await signUp({
      email: email.trim(),
      password,
      role,
      fullName: isCompany ? undefined : fullName.trim(),
      companyName: isCompany ? companyName.trim() : undefined,
    });
    setLoading(false);
    if (result.error) {
      setErrors({ general: result.error });
    } else {
      router.replace(role === "company" ? "/profile-setup/company" : "/profile-setup/employee");
    }
  };

  /* ── Input helper ──────────────────────────────────────────────── */
  const inputBorder = (field: string, err?: string) =>
    err ? "#EF4444" : focused === field ? "#5334FE" : "rgba(83,52,254,0.15)";
  const iconColor = (field: string) =>
    focused === field ? "#5334FE" : "#9CA3AF";

  return (
    <LinearGradient
      colors={["#F0EEFF", "#F8F7FF", "#FFFFFF"]}
      locations={[0, 0.45, 1]}
      style={styles.root}
    >
      {/* Ambient blobs */}
      <View style={styles.blobPurple} />
      <View style={styles.blobPink} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: topPad + 16, paddingBottom: bottomPad + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          <Pressable onPress={goBack} style={styles.backBtn} testID="back-btn">
            <View style={styles.backCircle}>
              <Feather name="chevron-left" size={20} color="#5334FE" />
            </View>
          </Pressable>

          {/* Logo — centered with entrance animation */}
          <View style={styles.logoWrap}>
            <AnimatedLogo size={78} showGlow duration={700} />
          </View>

          {/* Role badge */}
          <Animated.View
            style={[
              styles.badgeRow,
              { opacity: contentFade, transform: [{ translateY: contentSlide }] },
            ]}
          >
            <View
              style={[
                styles.roleBadge,
                {
                  backgroundColor: isCompany
                    ? "rgba(255,71,87,0.1)"
                    : "rgba(83,52,254,0.1)",
                },
              ]}
            >
              <Feather
                name={isCompany ? "briefcase" : "user"}
                size={13}
                color={isCompany ? "#FF4757" : "#5334FE"}
              />
              <Text
                style={[
                  styles.roleBadgeText,
                  { color: isCompany ? "#FF4757" : "#5334FE" },
                ]}
              >
                {isCompany ? t("onboarding.company") : t("onboarding.personal")}
              </Text>
            </View>
          </Animated.View>

          {/* Title + subtitle */}
          <Animated.View
            style={[
              styles.header,
              { opacity: contentFade, transform: [{ translateY: contentSlide }] },
            ]}
          >
            <Text style={styles.title}>{t("auth.signup_title")}</Text>
            <Text style={styles.subtitle}>{isCompany ? t("auth.signup_subtitle_company") : t("auth.signup_subtitle_employee")}</Text>
          </Animated.View>

          {/* Form card */}
          <Animated.View
            style={[
              styles.card,
              { opacity: contentFade, transform: [{ translateY: contentSlide }] },
            ]}
          >
            {/* Name / Company */}
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>
                {isCompany ? t("auth.company_name") : t("auth.full_name")}
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { borderColor: inputBorder(isCompany ? "companyName" : "fullName", isCompany ? errors.companyName : errors.fullName) },
                ]}
              >
                <Feather
                  name={isCompany ? "briefcase" : "user"}
                  size={18}
                  color={iconColor(isCompany ? "companyName" : "fullName")}
                  style={styles.inputIcon}
                />
                <NativeInput
                  testID={isCompany ? "company-name-input" : "full-name-input"}
                  value={isCompany ? companyName : fullName}
                  onChangeText={isCompany ? setCompanyName : setFullName}
                  placeholder={isCompany ? t("auth.company_name_placeholder") : t("auth.full_name_placeholder")}
                  placeholderTextColor="#C0BDCF"
                  autoCapitalize="words"
                  returnKeyType="next"
                  style={styles.input}
                  onFocus={() => setFocused(isCompany ? "companyName" : "fullName")}
                  onBlur={() => setFocused(null)}
                />
              </View>
              {(isCompany ? errors.companyName : errors.fullName) ? (
                <Text style={styles.errorText}>{isCompany ? errors.companyName : errors.fullName}</Text>
              ) : null}
            </View>

            {/* Email */}
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>{t("auth.email")}</Text>
              <View style={[styles.inputWrap, { borderColor: inputBorder("email", errors.email) }]}>
                <Feather name="mail" size={18} color={iconColor("email")} style={styles.inputIcon} />
                <NativeInput
                  testID="email-input"
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t("auth.email_placeholder")}
                  placeholderTextColor="#C0BDCF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  style={styles.input}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                />
              </View>
              {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
            </View>

            {/* Password */}
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>{t("auth.password")}</Text>
              <View style={[styles.inputWrap, { borderColor: inputBorder("password", errors.password) }]}>
                <Feather name="lock" size={18} color={iconColor("password")} style={styles.inputIcon} />
                <NativeInput
                  testID="password-input"
                  value={password}
                  onChangeText={setPassword}
                  placeholder={t("auth.password_placeholder")}
                  placeholderTextColor="#C0BDCF"
                  secureTextEntry={!showPass}
                  returnKeyType="next"
                  style={styles.input}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                />
                <Pressable onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                  <Feather name={showPass ? "eye-off" : "eye"} size={18} color="#9CA3AF" />
                </Pressable>
              </View>
              {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
            </View>

            {/* Confirm Password */}
            <View style={[styles.fieldWrap, { marginBottom: 0 }]}>
              <Text style={styles.label}>{t("auth.confirm_password")}</Text>
              <View style={[styles.inputWrap, { borderColor: inputBorder("confirmPassword", errors.confirmPassword) }]}>
                <Feather name="shield" size={18} color={iconColor("confirmPassword")} style={styles.inputIcon} />
                <NativeInput
                  testID="confirm-password-input"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder={t("auth.confirm_password_placeholder")}
                  placeholderTextColor="#C0BDCF"
                  secureTextEntry={!showConfirm}
                  returnKeyType="done"
                  onSubmitEditing={handleSignup}
                  style={styles.input}
                  onFocus={() => setFocused("confirmPassword")}
                  onBlur={() => setFocused(null)}
                />
                <Pressable onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
                  <Feather name={showConfirm ? "eye-off" : "eye"} size={18} color="#9CA3AF" />
                </Pressable>
              </View>
              {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword}</Text> : null}
            </View>

            {/* General error */}
            {errors.general ? (
              <View style={styles.generalError}>
                <Feather name="alert-circle" size={14} color="#EF4444" />
                <Text style={styles.generalErrorText}>{errors.general}</Text>
              </View>
            ) : null}

            {/* Gradient button with purple glow */}
            <View style={styles.btnShadow}>
              <Pressable
                testID="signup-btn"
                onPress={handleSignup}
                disabled={loading || isLoading}
                style={({ pressed }) => [
                  styles.btnClip,
                  pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
                ]}
              >
                <LinearGradient
                  colors={BRAND}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.btnGrad, (loading || isLoading) && { opacity: 0.6 }]}
                >
                  <Text style={styles.btnText}>
                    {loading || isLoading ? t("common.loading") : t("auth.create_account")}
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          </Animated.View>

          {/* Footer */}
          <Animated.View
            style={[
              styles.footer,
              { opacity: contentFade },
            ]}
          >
            <Text style={styles.footerText}>{t("auth.already_account")} </Text>
            <Pressable onPress={() => router.push("/(auth)/login")} testID="login-link">
              <Text style={styles.footerLink}>{t("auth.login_link")}</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },
  flex: { flex: 1 },

  /* Ambient blobs */
  blobPurple: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: "rgba(83,52,254,0.08)",
    top: -140,
    left: -120,
  },
  blobPink: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(245,48,255,0.06)",
    bottom: -100,
    right: -80,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },

  /* Back */
  backBtn: { marginBottom: 20 },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(83,52,254,0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.07)",
  },

  /* Logo */
  logoWrap: {
    alignItems: "center",
    marginBottom: 20,
  },

  /* Role badge */
  badgeRow: {
    alignItems: "flex-start",
    marginBottom: 14,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  roleBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },

  /* Header */
  header: { marginBottom: 24 },
  title: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#9CA3AF",
    lineHeight: 20,
  },

  /* Form card */
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 24,
    elevation: 4,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.07)",
  },

  /* Field */
  fieldWrap: { marginBottom: 16 },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#6B7280",
    marginBottom: 7,
    letterSpacing: 0.2,
  },

  /* Input */
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: "#FAFAFE",
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A2E",
    height: "100%",
  },
  eyeBtn: { padding: 4 },
  errorText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#EF4444",
    marginTop: 5,
    marginLeft: 2,
  },

  /* General error */
  generalError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(239,68,68,0.07)",
    borderRadius: 10,
    padding: 10,
    marginTop: 16,
    marginBottom: 4,
  },
  generalErrorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#EF4444",
    flex: 1,
  },

  /* Button */
  btnShadow: {
    marginTop: 20,
    borderRadius: 16,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  btnClip: {
    borderRadius: 16,
    overflow: "hidden",
  },
  btnGrad: {
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },

  /* Footer */
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#9CA3AF",
  },
  footerLink: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#5334FE",
  },
});
