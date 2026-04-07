import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Alert,
  Image,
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
import { useTranslation } from "react-i18next";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { useAuth } from "@/context/AuthContext";
import { useSmartBack } from "@/hooks/useSmartBack";

const BRAND = ["#5334FE", "#F530FF"] as const;
type Tab = "email" | "phone";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const goBack = useSmartBack("/(onboarding)/onboarding");

  const [tab, setTab] = useState<Tab>("email");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState<{ field?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);

  const { t } = useTranslation();
  const passwordRef = useRef<TextInput>(null);
  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const isValid = emailOrPhone.trim().length > 0 && password.length >= 1;

  const validate = () => {
    if (!emailOrPhone.trim()) {
      setErrors({ field: tab === "email" ? t("auth.error_email_required") : t("auth.error_phone_required") });
      return false;
    }
    if (tab === "email" && !/\S+@\S+\.\S+/.test(emailOrPhone)) {
      setErrors({ field: t("auth.error_invalid_email") });
      return false;
    }
    if (!password) {
      setErrors({ field: t("auth.error_password_required") });
      return false;
    }
    setErrors({});
    return true;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await signIn(emailOrPhone.trim(), password);
    setLoading(false);
    if (result.error) {
      setErrors({ general: result.error });
    } else {
      router.replace("/");
    }
  };

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      {/* Background */}
      <LinearGradient
        colors={["#F0EEFF", "#F8F7FF", "#FFFFFF"]}
        locations={[0, 0.4, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* DEV ONLY: quick access to preview navigator */}
      {__DEV__ && (
        <Pressable
          onPress={() => router.push("/dev-preview")}
          testID="dev-preview-login-btn"
          style={styles.devCornerBtn}
        >
          <Text style={styles.devCornerText}>🛠 DEV</Text>
        </Pressable>
      )}

      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <Pressable onPress={goBack} style={styles.backBtn} testID="back-btn">
            <View style={styles.backCircle}>
              <Feather name="chevron-left" size={20} color="#5334FE" />
            </View>
          </Pressable>

          {/* Logo */}
          <View style={styles.logoWrap}>
            <AnimatedLogo size={78} showGlow duration={700} />
          </View>

          {/* Header text */}
          <View style={styles.header}>
            <Text style={styles.title}>{t("auth.login_title")}</Text>
            <Text style={styles.subtitle}>{t("auth.login_subtitle")}</Text>
          </View>

          {/* Tab Toggle */}
          <View style={styles.tabRow}>
            {(["email", "phone"] as Tab[]).map((tabKey) => (
              <Pressable
                key={tabKey}
                onPress={() => { setTab(tabKey); setEmailOrPhone(""); setErrors({}); }}
                style={[styles.tab, tab === tabKey && styles.tabActive]}
              >
                <Text style={[styles.tabText, tab === tabKey && styles.tabTextActive]}>
                  {tabKey === "email" ? t("auth.tab_email") : t("auth.tab_phone")}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Email / Phone input */}
            <View style={[styles.inputWrap, errors.field && { borderColor: "#EF4444" }]}>
              <Feather
                name={tab === "email" ? "mail" : "phone"}
                size={18}
                color="#9CA3AF"
                style={styles.inputIcon}
              />
              <NativeInput
                style={styles.input}
                value={emailOrPhone}
                onChangeText={(v) => { setEmailOrPhone(v); setErrors({}); }}
                placeholder={tab === "email" ? t("auth.email_placeholder") : t("auth.phone_placeholder")}
                placeholderTextColor="#C4C4CC"
                keyboardType={tab === "email" ? "email-address" : "phone-pad"}
                autoCapitalize="none"
                autoComplete={tab === "email" ? "email" : "tel"}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                testID="email-input"
              />
            </View>

            {/* Password input */}
            <View style={[styles.inputWrap, { marginTop: 14 }]}>
              <Feather name="lock" size={18} color="#9CA3AF" style={styles.inputIcon} />
              <NativeInput
                ref={passwordRef}
                style={styles.input}
                value={password}
                onChangeText={(v) => { setPassword(v); setErrors({}); }}
                placeholder={t("auth.password_placeholder")}
                placeholderTextColor="#C4C4CC"
                secureTextEntry={!showPwd}
                autoComplete="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                testID="password-input"
              />
              <Pressable onPress={() => setShowPwd((p) => !p)} style={styles.eyeBtn}>
                <Feather name={showPwd ? "eye" : "eye-off"} size={18} color="#9CA3AF" />
              </Pressable>
            </View>

            {/* Inline error */}
            {errors.field && (
              <Text style={styles.errorText}>{errors.field}</Text>
            )}

            {/* Forgot Password */}
            <Pressable
              onPress={() => router.push("/(auth)/forgot-password")}
              style={styles.forgotRow}
              testID="forgot-password-btn"
            >
              <Text style={styles.forgotText}>{t("auth.forgot_password")}</Text>
            </Pressable>

            {/* General error */}
            {errors.general && (
              <View style={styles.generalError}>
                <Feather name="alert-circle" size={13} color="#EF4444" />
                <Text style={styles.generalErrorText}>{errors.general}</Text>
              </View>
            )}

            {/* Login Button */}
            <View style={styles.btnShadow}>
              <Pressable
                onPress={handleLogin}
                disabled={loading || !isValid}
                style={({ pressed }) => [
                  styles.btnClip,
                  (!isValid || loading) && { opacity: 0.5 },
                  pressed && { opacity: 0.87 },
                ]}
                testID="login-btn"
              >
                <LinearGradient
                  colors={BRAND}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.btnGrad}
                >
                  {loading ? (
                    <Text style={styles.btnText}>{t("common.loading")}</Text>
                  ) : (
                    <Text style={styles.btnText}>{t("auth.sign_in")}</Text>
                  )}
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          {/* OR divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t("common.or")}</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social login */}
          <View style={styles.socialRow}>
            {[
              { icon: "google", label: "G" },
              { icon: "apple", label: "" },
              { icon: "facebook", label: "f" },
            ].map((s, i) => (
              <Pressable
                key={i}
                style={[styles.socialBtn, { opacity: 0.45 }]}
                onPress={() => Alert.alert("Coming soon", "Social login will be available in a future update.")}
              >
                <Text style={styles.socialIcon}>
                  {s.label || <Feather name="smartphone" size={18} color="#1A1A2E" />}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>{t("auth.no_account")} </Text>
            <Pressable onPress={() => router.push("/(auth)/signup")} testID="signup-link">
              <Text style={styles.footerLink}>{t("auth.signup_link")}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  kav: { flex: 1 },
  devCornerBtn: {
    position: "absolute",
    top: 12,
    right: 16,
    zIndex: 99,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.4)",
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  devCornerText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#F59E0B",
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
  },

  backBtn: { marginBottom: 20 },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(83,52,254,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },

  logoWrap: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  header: { marginBottom: 28 },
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

  /* Toggle tabs */
  tabRow: {
    flexDirection: "row",
    backgroundColor: "rgba(83,52,254,0.08)",
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  tabActive: {
    backgroundColor: "#5334FE",
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tabText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#9CA3AF",
  },
  tabTextActive: { color: "#FFFFFF" },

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

  /* Input */
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FAFAFE",
    paddingHorizontal: 16,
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
    marginTop: 6,
    marginLeft: 2,
  },

  forgotRow: {
    alignSelf: "flex-end",
    marginTop: 12,
    marginBottom: 18,
  },
  forgotText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#5334FE",
  },

  generalError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(239,68,68,0.07)",
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  generalErrorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#EF4444",
    flex: 1,
  },

  /* Button */
  btnShadow: {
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

  /* Divider */
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: "rgba(83,52,254,0.12)" },
  dividerText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "#9CA3AF",
  },

  /* Social */
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginBottom: 28,
  },
  socialBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.12)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  socialIcon: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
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
    fontFamily: "Inter_700Bold",
    color: "#5334FE",
  },
});
