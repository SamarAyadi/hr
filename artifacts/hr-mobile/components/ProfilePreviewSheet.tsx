import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

export type WorkshotUser = {
  id: string;
  name: string;
  initials: string;
  gradColors: [string, string];
  title: string;
  location: string;
  followers: string;
  experience: string;
  education?: string;
  age?: string;
  available: boolean;
};

export default function ProfilePreviewSheet({
  visible,
  user,
  onClose,
  onViewProfile,
}: {
  visible: boolean;
  user: WorkshotUser | null;
  onClose: () => void;
  onViewProfile: () => void;
}) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(500)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 500,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!user) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Pressable style={s.backdrop} onPress={onClose} />

      {/* Sheet */}
      <Animated.View
        style={[
          s.sheet,
          { paddingBottom: Math.max(insets.bottom + 16, 28) },
          { transform: [{ translateY }] },
        ]}
      >
        {/* Avatar — floats on the top edge of the sheet */}
        <View style={s.avatarWrap}>
          <LinearGradient
            colors={user.gradColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.avatar}
          >
            <Text style={s.avatarText}>{user.initials}</Text>
          </LinearGradient>
        </View>

        {/* Drag handle */}
        <View style={s.handle} />

        {/* Name / Title */}
        <Text style={s.name}>{user.name}</Text>
        <Text style={s.title}>{user.title}</Text>

        {/* Open to work badge */}
        {user.available && (
          <View style={s.openBadge}>
            <View style={s.openDot} />
            <Text style={s.openText}>Open to work</Text>
          </View>
        )}

        {/* 2×2 stat cards */}
        <View style={s.grid}>
          {/* Experience */}
          <View style={[s.card, s.cardYellow]}>
            <Text style={s.cardLabel}>Experience</Text>
            <View style={s.cardRow}>
              <Feather name="briefcase" size={14} color="#B8860B" />
              <Text style={[s.cardValue, { color: "#7A5C00" }]}>
                {user.experience}
              </Text>
            </View>
          </View>

          {/* Location */}
          <View style={[s.card, s.cardPurple]}>
            <Text style={s.cardLabel}>Location</Text>
            <View style={s.cardRow}>
              <Feather name="map-pin" size={14} color="#7B5FFF" />
              <Text style={[s.cardValue, { color: "#4B2FC4" }]}>
                {user.location}
              </Text>
            </View>
          </View>

          {/* Education */}
          <View style={[s.card, s.cardYellow]}>
            <Text style={s.cardLabel}>Education</Text>
            <View style={s.cardRow}>
              <Feather name="book-open" size={14} color="#B8860B" />
              <Text style={[s.cardValue, { color: "#7A5C00" }]}>
                {user.education ?? "Bachelor's"}
              </Text>
            </View>
          </View>

          {/* Age */}
          <View style={[s.card, s.cardPurple]}>
            <Text style={s.cardLabel}>Age</Text>
            <View style={s.cardRow}>
              <Feather name="user" size={14} color="#7B5FFF" />
              <Text style={[s.cardValue, { color: "#4B2FC4" }]}>
                {user.age ?? "28 years"}
              </Text>
            </View>
          </View>
        </View>

        {/* CTA */}
        <View style={s.ctaShadow}>
          <Pressable
            style={({ pressed }) => [s.ctaClip, pressed && { opacity: 0.88 }]}
            onPress={onViewProfile}
          >
            <LinearGradient
              colors={BRAND}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={s.ctaGrad}
            >
              <Text style={s.ctaText}>View Profile</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#F4F4F8",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 0,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 16,
  },

  /* Floating avatar */
  avatarWrap: {
    marginTop: -40,
    marginBottom: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  avatarText: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#FFFFFF" },

  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(0,0,0,0.15)",
    marginBottom: 14,
  },

  name: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#1A1535",
    letterSpacing: -0.3,
    textAlign: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#7A7A9A",
    textAlign: "center",
    marginBottom: 10,
  },

  /* Open to work badge */
  openBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(39,174,96,0.3)",
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  openDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#27AE60",
  },
  openText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "#27AE60",
  },

  /* 2×2 grid */
  grid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  card: {
    width: "47.5%",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 6,
  },
  cardYellow: { backgroundColor: "#FFF8E1" },
  cardPurple: { backgroundColor: "#EDE7FF" },
  cardLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "#9E9E9E",
  },
  cardRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },

  /* CTA */
  ctaShadow: {
    width: "100%",
    borderRadius: 30,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 10,
  },
  ctaClip: { borderRadius: 30, overflow: "hidden" },
  ctaGrad: {
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
});
