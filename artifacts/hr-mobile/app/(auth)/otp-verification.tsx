import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSmartBack } from "@/hooks/useSmartBack";
import { OTPInput } from "@/components/OTPInput";

const BRAND = ["#5334FE", "#F530FF"] as const;
const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export default function OTPVerificationScreen() {
  const insets = useSafeAreaInsets();
  const goBack = useSmartBack("/(auth)/forgot-password");
  const params = useLocalSearchParams<{ contact?: string; type?: string }>();
  const contact = params.contact ?? "your email";
  const masked = contact.includes("@")
    ? contact.replace(/(.{2})(.*)(@.*)/, "$1***$3")
    : contact.replace(/(\d{3})\d+(\d{3})/, "$1****$2");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(RESEND_SECONDS);
  const [error, setError] = useState("");

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const isComplete = otp.length === OTP_LENGTH;

  /* Countdown */
  useEffect(() => {
    if (timer <= 0) return;
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timer]);

  const handleResend = () => {
    setOtp("");
    setError("");
    setTimer(RESEND_SECONDS);
  };

  const handleVerify = async () => {
    if (!isComplete) return;
    setLoading(true);
    setError("");
    /* Mock verification — replace with real API call when available */
    await new Promise((r) => setTimeout(r, 900));
    setLoading(false);
    router.replace("/(auth)/auth-success");
  };

  const mins = String(Math.floor(timer / 60)).padStart(1, "0");
  const secs = String(timer % 60).padStart(2, "0");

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
              <Feather name="shield" size={28} color="#FFFFFF" />
            </LinearGradient>
          </View>

          {/* Header */}
          <Text style={styles.title}>Verification Code</Text>
          <Text style={styles.subtitle}>
            We sent a 6-digit code to{"\n"}
            <Text style={styles.contactHighlight}>{masked}</Text>
          </Text>

          {/* OTP boxes */}
          <View style={styles.otpWrap}>
            <OTPInput length={OTP_LENGTH} value={otp} onChange={(v) => { setOtp(v); setError(""); }} />
          </View>

          {/* Error */}
          {!!error && (
            <View style={styles.errorWrap}>
              <Feather name="alert-circle" size={13} color="#EF4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Timer / Resend */}
          <View style={styles.resendRow}>
            {timer > 0 ? (
              <Text style={styles.timerText}>
                Resend code in{" "}
                <Text style={styles.timerCount}>{mins}:{secs}</Text>
              </Text>
            ) : (
              <View style={styles.resendRow}>
                <Text style={styles.timerText}>Didn't receive code? </Text>
                <Pressable onPress={handleResend}>
                  <Text style={styles.resendLink}>Resend</Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Verify Button */}
          <View style={[styles.btnShadow, !isComplete && { shadowOpacity: 0.06, elevation: 2 }]}>
            <Pressable
              onPress={handleVerify}
              disabled={loading || !isComplete}
              style={({ pressed }) => [
                styles.btnClip,
                !isComplete && { opacity: 0.5 },
                pressed && { opacity: 0.87 },
              ]}
              testID="verify-btn"
            >
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnGrad}>
                <Text style={styles.btnText}>{loading ? "Verifying…" : "Verify & Continue"}</Text>
              </LinearGradient>
            </Pressable>
          </View>

          {/* Footer */}
          <Pressable
            style={styles.supportRow}
            onPress={() => Linking.openURL("mailto:support@hirereel.com")}
          >
            <Text style={styles.supportText}>
              Need help?{" "}
              <Text style={styles.supportLink}>Contact Support</Text>
            </Text>
          </Pressable>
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
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#9CA3AF",
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 36,
    paddingHorizontal: 12,
  },
  contactHighlight: {
    fontFamily: "Inter_600SemiBold",
    color: "#5334FE",
  },

  otpWrap: { marginBottom: 20 },

  errorWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#EF4444",
  },

  resendRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
  },
  timerText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#9CA3AF",
  },
  timerCount: {
    fontFamily: "Inter_600SemiBold",
    color: "#5334FE",
  },
  resendLink: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#5334FE",
  },

  btnShadow: {
    borderRadius: 16,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 28,
  },
  btnClip: { borderRadius: 16, overflow: "hidden" },
  btnGrad: { height: 56, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF", letterSpacing: 0.2 },

  supportRow: { alignItems: "center" },
  supportText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#9CA3AF",
  },
  supportLink: {
    fontFamily: "Inter_600SemiBold",
    color: "#5334FE",
  },
});
