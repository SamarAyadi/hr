import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { STORAGE_KEYS } from "@/constants/storage-keys";

type InitState =
  | "loading"
  | "onboarding"
  | "auth"
  | "profile-setup-employee"
  | "profile-setup-company"
  | "employee"
  | "company";

const LOGO = require("../assets/images/logo-transparent.png");
const IS_NATIVE = Platform.OS !== "web";

export default function IndexScreen() {
  const { user, isLoading: authLoading, isAuthenticated, profileSetupComplete } = useAuth();
  const [initState, setInitState] = useState<InitState>("loading");
  const insets = useSafeAreaInsets();

  /* ── Animations ─────────────────────────────────────── */
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const scaleAnim  = useRef(new Animated.Value(0.88)).current;
  const pulseAnim  = useRef(new Animated.Value(0)).current;   // 0 → 1, looping
  const shimmerAnim = useRef(new Animated.Value(0)).current;  // used for inner ring second pulse

  useEffect(() => {
    // Entrance: fade + scale in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 750,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: IS_NATIVE,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 750,
        easing: Easing.out(Easing.back(1.08)),
        useNativeDriver: IS_NATIVE,
      }),
    ]).start(() => {
      // After entrance — start slow glow pulse loop
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: IS_NATIVE,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: IS_NATIVE,
          }),
        ])
      ).start();

      // Offset second shimmer ring by half a cycle for depth
      setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(shimmerAnim, {
              toValue: 1,
              duration: 1800,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: IS_NATIVE,
            }),
            Animated.timing(shimmerAnim, {
              toValue: 0,
              duration: 1800,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: IS_NATIVE,
            }),
          ])
        ).start();
      }, 900);
    });
  }, []);

  /* ── Routing ─────────────────────────────────────────────
   * Authenticated users get a short 400 ms splash so the
   * logo appears but they aren't blocked.
   * New/unauthenticated users get 1 000 ms for the animation.
   * ──────────────────────────────────────────────────────── */
  useEffect(() => {
    if (authLoading) return;
    const startedAt = Date.now();

    const navigate = (state: InitState, minMs: number) => {
      const elapsed = Date.now() - startedAt;
      const delay = Math.max(0, minMs - elapsed);
      setTimeout(() => setInitState(state), delay);
    };

    const init = async () => {
      if (isAuthenticated && user) {
        if (!profileSetupComplete) {
          navigate(user.role === "company" ? "profile-setup-company" : "profile-setup-employee", 400);
          return;
        }
        navigate(user.role === "company" ? "company" : "employee", 400);
        return;
      }
      const onboardingDone = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE);
      navigate(onboardingDone === "true" ? "auth" : "onboarding", 1000);
    };
    init();
  }, [authLoading, isAuthenticated, user, profileSetupComplete]);

  /* ── Splash ──────────────────────────────────────────── */
  if (initState === "loading") {
    /* Interpolated values for glow layers */
    const outerScale   = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1,    1.12] });
    const outerOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.22, 0.42] });

    const midScale     = shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: [1,    1.09] });
    const midOpacity   = shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: [0.30, 0.55] });

    const innerScale   = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.04] });
    const innerOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.85] });

    return (
      <LinearGradient
        colors={["#EAE4FF", "#F5F2FF", "#FFF0FD", "#FFFFFF"]}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.root}
      >
        {/* Ambient background blobs */}
        <View style={styles.blobPurple} />
        <View style={styles.blobPink} />

        {/* Entire logo+glow group fades + scales in */}
        <Animated.View
          style={[
            styles.logoGroup,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          {/* ── Glow layer 1 — outermost, soft purple ring ── */}
          <Animated.View
            style={[
              styles.glowOuter,
              { opacity: outerOpacity, transform: [{ scale: outerScale }] },
            ]}
          />

          {/* ── Glow layer 2 — mid pink ring (offset pulse) ── */}
          <Animated.View
            style={[
              styles.glowMid,
              { opacity: midOpacity, transform: [{ scale: midScale }] },
            ]}
          />

          {/* ── Glow layer 3 — inner core bloom ── */}
          <Animated.View
            style={[
              styles.glowInner,
              { opacity: innerOpacity, transform: [{ scale: innerScale }] },
            ]}
          />

          {/* ── Logo image ── */}
          <Image
            source={LOGO}
            style={styles.logo}
            resizeMode="contain"
            testID="splash-logo"
          />

          {/* ── "HireReel" wordmark ── */}
          <Animated.Text
            style={[
              styles.wordmark,
              { opacity: fadeAnim },
            ]}
          >
            HireReel
          </Animated.Text>
        </Animated.View>

        {/* DEV-only shortcut */}
        {__DEV__ && (
          <Pressable
            onPress={() => router.push("/dev-preview")}
            testID="dev-preview-btn"
            style={[
              styles.devBtn,
              { top: (Platform.OS === "web" ? 12 : insets.top) + 8, right: 16 },
            ]}
          >
            <Text style={styles.devBtnText}>🛠 DEV</Text>
          </Pressable>
        )}
      </LinearGradient>
    );
  }

  if (initState === "onboarding")             return <Redirect href="/(onboarding)/onboarding" />;
  if (initState === "auth")                   return <Redirect href="/(auth)/login" />;
  if (initState === "profile-setup-employee") return <Redirect href="/profile-setup/employee" />;
  if (initState === "profile-setup-company")  return <Redirect href="/profile-setup/company" />;
  if (initState === "company")                return <Redirect href="/(company)" />;
  return <Redirect href="/(employee)" />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  /* ── Ambient background blobs ── */
  blobPurple: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: "rgba(83,52,254,0.10)",
    top: -170,
    left: -140,
  },
  blobPink: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "rgba(245,48,255,0.08)",
    bottom: -120,
    right: -110,
  },

  /* ── Logo group (animated together) ── */
  logoGroup: {
    alignItems: "center",
    justifyContent: "center",
  },

  /* ── Glow rings (all absolutely centered) ── */

  // Outermost — large, very soft purple bloom
  glowOuter: {
    position: "absolute",
    width: 320,
    height: 220,
    borderRadius: 160,
    backgroundColor: "rgba(83,52,254,0.18)",
    // iOS shadow for extra softness
    ...Platform.select({
      ios: {
        shadowColor: "#5334FE",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 55,
      },
    }),
  },

  // Mid — slightly smaller, pink-shifted
  glowMid: {
    position: "absolute",
    width: 240,
    height: 160,
    borderRadius: 120,
    backgroundColor: "rgba(180,60,255,0.22)",
    ...Platform.select({
      ios: {
        shadowColor: "#C050FF",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.85,
        shadowRadius: 40,
      },
    }),
  },

  // Inner core — tight, bright pink bloom
  glowInner: {
    position: "absolute",
    width: 160,
    height: 100,
    borderRadius: 80,
    backgroundColor: "rgba(245,48,255,0.18)",
    ...Platform.select({
      ios: {
        shadowColor: "#F530FF",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 28,
      },
    }),
  },

  /* ── Logo ── */
  logo: {
    width: 200,
    height: 130,
  },

  /* ── "HireReel" wordmark ── */
  wordmark: {
    marginTop: 14,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(83,52,254,0.55)",
    letterSpacing: 3.5,
    textTransform: "uppercase",
  },

  /* ── DEV shortcut ── */
  devBtn: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.5)",
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  devBtnText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#F59E0B",
    letterSpacing: 0.3,
  },
});
