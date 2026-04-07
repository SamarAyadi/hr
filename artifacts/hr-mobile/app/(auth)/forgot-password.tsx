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
import { useSmartBack } from "@/hooks/useSmartBack";

const BRAND = ["#5334FE", "#F530FF"] as const;

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const goBack = useSmartBack("/(auth)/login");
  const [value, setValue] = useState("");
  const [tab, setTab] = useState<"email" | "phone">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const isEmail = tab === "email";
  const isValid = value.trim().length > 0;

  const handleVerify = async () => {
    if (!value.trim()) { setError(isEmail ? "Email is required" : "Phone is required"); return; }
    if (isEmail && !/\S+@\S+\.\S+/.test(value)) { setError("Enter a valid email address"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    router.push({ pathname: "/(auth)/otp-verification", params: { contact: value.trim(), type: tab } });
  };

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["#F0EEFF", "#F8F7FF", "#FFFFFF"]}
        locations={[0, 0.4, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView style={styles.kav} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <Pressable onPress={goBack} style={styles.backBtn}>
            <View style={styles.backCircle}>
              <Feather name="chevron-left" size={20} color="#5334FE" />
            </View>
          </Pressable>

          {/* Icon */}
          <View style={styles.iconWrap}>
            <LinearGradient colors={BRAND} style={styles.iconCircle} start={{ x: 0.1, y: 0 }} end={{ x: 1, y: 1 }}>
              <Feather name="lock" size={28} color="#FFFFFF" />
            </LinearGradient>
          </View>

          {/* Header */}
          <Text style={styles.title}>Forget Password?</Text>
          <Text style={styles.subtitle}>
            Enter your email or phone number to receive a verification code.
          </Text>

          {/* Tab toggle */}
          <View style={styles.tabRow}>
            {(["email", "phone"] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => { setTab(t); setValue(""); setError(""); }}
                style={[styles.tab, tab === t && styles.tabActive]}
              >
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                  {t === "email" ? "Email" : "Phone Number"}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Input */}
          <View style={[styles.inputWrap, !!error && { borderColor: "#EF4444" }]}>
            <Feather
              name={isEmail ? "mail" : "phone"}
              size={18}
              color="#9CA3AF"
              style={styles.inputIcon}
            />
            <NativeInput
              style={styles.input}
              value={value}
              onChangeText={(v) => { setValue(v); setError(""); }}
              placeholder={isEmail ? "Enter your email" : "Enter phone number"}
              placeholderTextColor="#C4C4CC"
              keyboardType={isEmail ? "email-address" : "phone-pad"}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleVerify}
            />
          </View>
          {!!error && <Text style={styles.errorText}>{error}</Text>}

          {/* Verify Button */}
          <View style={[styles.btnShadow, { marginTop: 28 }, !isValid && { shadowOpacity: 0.06 }]}>
            <Pressable
              onPress={handleVerify}
              disabled={loading || !isValid}
              style={({ pressed }) => [
                styles.btnClip,
                !isValid && { opacity: 0.5 },
                pressed && { opacity: 0.87 },
              ]}
            >
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnGrad}>
                <Text style={styles.btnText}>{loading ? "Sending…" : "Verify"}</Text>
              </LinearGradient>
            </Pressable>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => router.push("/(auth)/login")}>
              <Text style={styles.footerLink}>Sign In</Text>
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
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 8, justifyContent: "center" },

  backBtn: { marginBottom: 32, alignSelf: "flex-start" },
  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(83,52,254,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },

  iconWrap: { alignItems: "center", marginBottom: 28 },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },

  title: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
    letterSpacing: -0.5,
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#9CA3AF",
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 28,
    paddingHorizontal: 8,
  },

  tabRow: {
    flexDirection: "row",
    backgroundColor: "rgba(83,52,254,0.08)",
    borderRadius: 16,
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
  tabText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#9CA3AF" },
  tabTextActive: { color: "#FFFFFF" },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#1A1A2E",
    height: "100%",
  },
  errorText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#EF4444",
    marginTop: 6,
    marginLeft: 2,
  },

  btnShadow: {
    borderRadius: 16,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 32,
  },
  btnClip: { borderRadius: 16, overflow: "hidden" },
  btnGrad: { height: 56, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF", letterSpacing: 0.2 },

  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  footerText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#9CA3AF" },
  footerLink: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#5334FE" },
});
