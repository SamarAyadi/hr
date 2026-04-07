import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BRAND = ["#5334FE", "#F530FF"] as const;

export default function AuthSuccessScreen() {
  const insets = useSafeAreaInsets();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;
  const native = Platform.OS !== "web";

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        damping: 14,
        stiffness: 100,
        useNativeDriver: native,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: 300,
        useNativeDriver: native,
      }),
    ]).start();
  }, []);

  const handleContinue = () => {
    router.replace("/");
  };

  return (
    <View style={[styles.root, { paddingTop: topPad, paddingBottom: botPad }]}>
      <LinearGradient
        colors={["#F0EEFF", "#F8F7FF", "#FFFFFF"]}
        locations={[0, 0.4, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.inner}>
        {/* Checkmark circle */}
        <Animated.View style={[styles.circleWrap, { transform: [{ scale: scaleAnim }] }]}>
          {/* Outer glow ring */}
          <View style={styles.glowRing} />
          {/* Gradient circle */}
          <LinearGradient
            colors={BRAND}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.checkCircle}
          >
            <Feather name="check" size={44} color="#FFFFFF" strokeWidth={3} />
          </LinearGradient>
        </Animated.View>

        {/* Text */}
        <Animated.View style={[styles.textWrap, { opacity: fadeAnim }]}>
          <Text style={styles.title}>Account Created!</Text>
          <Text style={styles.subtitle}>
            Your account has been successfully created.{"\n"}Welcome to HireReel!
          </Text>
        </Animated.View>

        {/* Button */}
        <Animated.View style={[styles.btnArea, { opacity: fadeAnim }]}>
          <View style={styles.btnShadow}>
            <Pressable
              onPress={handleContinue}
              style={({ pressed }) => [styles.btnClip, pressed && { opacity: 0.87 }]}
              testID="lets-start-btn"
            >
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnGrad}>
                <Text style={styles.btnText}>Let's Start</Text>
                <Feather name="arrow-right" size={18} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 0,
  },

  circleWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 36,
    position: "relative",
  },
  glowRing: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(83,52,254,0.12)",
  },
  checkCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 14,
  },

  textWrap: { alignItems: "center", marginBottom: 52 },
  title: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: "#1A1A2E",
    letterSpacing: -0.5,
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#9CA3AF",
    lineHeight: 22,
    textAlign: "center",
  },

  btnArea: { width: "100%" },
  btnShadow: {
    borderRadius: 16,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  btnClip: { borderRadius: 16, overflow: "hidden" },
  btnGrad: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF", letterSpacing: 0.2 },
});
