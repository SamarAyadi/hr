import { BlurView } from "expo-blur";
import { Tabs, router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useHireReelTheme } from "@/hooks/useHireReelTheme";

const TAB_BAR_H = Platform.OS === "web" ? 84 : 60;
const BRAND: [string, string] = ["#5334FE", "#F530FF"];

function CreateTabButton() {
  return (
    <Pressable
      onPress={() => router.push("/create")}
      style={({ pressed }) => [styles.createBtn, pressed && { opacity: 0.82, transform: [{ scale: 0.94 }] }]}
      hitSlop={8}
      accessibilityLabel="Create WorkShot"
      accessibilityRole="button"
    >
      <LinearGradient
        colors={BRAND}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.createBtnInner}
      >
        <Feather name="plus" size={24} color="#FFF" />
      </LinearGradient>
    </Pressable>
  );
}

export default function EmployeeLayout() {
  const colors = useColors();
  const { isDark } = useHireReelTheme();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 8,
          height: isWeb ? 84 : 60,
          paddingBottom: isIOS ? 0 : 4,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={80}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
          ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Feed",
          tabBarIcon: ({ color }) => <Feather name="play-circle" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "Discover",
          tabBarIcon: ({ color }) => <Feather name="search" size={22} color={color} />,
        }}
      />

      {/* ── Center "+" Create tab ─── */}
      <Tabs.Screen
        name="chats"
        options={{
          title: "",
          tabBarButton: () => <CreateTabButton />,
        }}
      />

      <Tabs.Screen
        name="interviews"
        options={{
          title: "Interview",
          tabBarIcon: ({ color, focused }) =>
            focused ? (
              <LinearGradient
                colors={["#5334FE", "#F530FF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" }}
              >
                <Feather name="calendar" size={16} color="#FFF" />
              </LinearGradient>
            ) : (
              <Feather name="calendar" size={22} color={color} />
            ),
        }}
      />
      <Tabs.Screen name="applications" options={{ href: null }} />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <Feather name="user" size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  createBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  createBtnInner: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 8,
  },
});
