import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useSmartBack } from "@/hooks/useSmartBack";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

type SettingsItem = {
  key: string;
  label: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  onPress: () => void;
  danger?: boolean;
};

function SettingsItemCard({ item, isDark }: { item: SettingsItem; isDark: boolean }) {
  return (
    <View style={[s.cardShadow, { shadowOpacity: isDark ? 0.35 : 0.06 }]}>
      <Pressable
        style={({ pressed }) => [
          s.card,
          {
            backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#FFFFFF",
            borderColor: isDark ? "rgba(255,255,255,0.08)" : "#EAEAF2",
          },
          pressed && { opacity: 0.75 },
        ]}
        onPress={item.onPress}
        android_ripple={{ color: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)" }}
      >
        <View style={[
          s.iconCircle,
          {
            backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "#F0F2FA",
            borderColor: isDark ? "rgba(255,255,255,0.06)" : "#EAEAF2",
          },
        ]}>
          <Feather
            name={item.icon}
            size={17}
            color={item.danger ? "#FF5C5C" : isDark ? "rgba(255,255,255,0.7)" : "#5334FE"}
          />
        </View>

        <Text style={[
          s.cardLabel,
          { color: isDark ? "rgba(255,255,255,0.88)" : "#1A1535" },
          item.danger && s.cardLabelDanger,
        ]}>
          {item.label}
        </Text>

        <View style={{ flex: 1 }} />

        <View style={[
          s.arrowWrap,
          { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "#F0F2FA" },
        ]}>
          <Feather
            name="chevron-right"
            size={17}
            color={isDark ? "rgba(255,255,255,0.3)" : "#CDCDE0"}
          />
        </View>
      </Pressable>
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { signOut, user } = useAuth();
  const profileFallback = user?.role === "company" ? "/(company)/profile" : "/(employee)/profile";
  const goBack = useSmartBack(profileFallback);
  const { effectiveScheme } = useTheme();
  const isDark = effectiveScheme === "dark";
  const [loggingOut, setLoggingOut] = useState(false);

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const bg = isDark ? "#080B1A" : "#F0F2FA";
  const gradColors: [string, string, string] = isDark
    ? ["#0D0B2A", "#090A18", "#060811"]
    : ["#F0F2FA", "#F0F2FA", "#F0F2FA"];

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action is permanent and cannot be undone. All your data will be deleted.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => {} },
      ]
    );
  };

  const performLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      router.replace("/(auth)/login");
    } catch {
      setLoggingOut(false);
      Alert.alert("Error", "Failed to sign out. Please try again.");
    }
  };

  const handleLogout = () => {
    Alert.alert(t("settings.sign_out"), t("settings.sign_out_confirm"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("settings.sign_out"), style: "destructive", onPress: performLogout },
    ]);
  };

  const ITEMS: SettingsItem[] = [
    {
      key: "language",
      label: t("settings.language"),
      icon: "globe",
      onPress: () => router.push("/settings/language"),
    },
    {
      key: "app-mode",
      label: t("settings.display_mode"),
      icon: "moon",
      onPress: () => router.push("/settings/app-mode"),
    },
    {
      key: "privacy",
      label: t("settings.privacy"),
      icon: "file-text",
      onPress: () => {},
    },
    {
      key: "help",
      label: t("settings.help"),
      icon: "help-circle",
      onPress: () => {},
    },
  ];

  return (
    <View style={[s.root, { backgroundColor: bg }]}>
      <LinearGradient
        colors={gradColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 8 }]}>
        <Pressable onPress={goBack} style={s.backBtn} hitSlop={8}>
          <View style={[
            s.backCircle,
            {
              backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#FFFFFF",
              borderColor: isDark ? "rgba(255,255,255,0.07)" : "#EAEAF2",
            },
          ]}>
            <Feather
              name="chevron-left"
              size={20}
              color={isDark ? "rgba(255,255,255,0.85)" : "#1A1535"}
            />
          </View>
        </Pressable>
        <Text style={[s.headerTitle, { color: isDark ? "#FFFFFF" : "#1A1535" }]}>
          {t("settings.title")}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.list, { paddingBottom: botPad + 32 }]}
      >
        {ITEMS.map((item) => (
          <SettingsItemCard key={item.key} item={item} isDark={isDark} />
        ))}

        {/* Logout */}
        <View style={s.logoutWrap}>
          <Pressable
            style={({ pressed }) => [
              s.logoutBtn,
              loggingOut && s.logoutBtnDisabled,
              !loggingOut && pressed && { opacity: 0.7 },
            ]}
            onPress={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color="#FF5C5C" />
            ) : (
              <Feather name="log-out" size={16} color="#FF5C5C" />
            )}
            <Text style={s.logoutText}>
              {loggingOut ? t("common.loading") : t("settings.sign_out")}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: { padding: 2 },
  backCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: -0.2,
  },

  list: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
  },

  cardShadow: {
    borderRadius: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    gap: 14,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  cardLabel: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  cardLabelDanger: {
    color: "#FF5C5C",
  },
  arrowWrap: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  logoutWrap: {
    marginTop: 8,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255,92,92,0.10)",
    borderRadius: 18,
    paddingVertical: 17,
    borderWidth: 1,
    borderColor: "rgba(255,92,92,0.15)",
  },
  logoutBtnDisabled: {
    opacity: 0.5,
  },
  logoutText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FF5C5C",
  },
});
