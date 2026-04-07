import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";

const BRAND_GRAD: [string, string] = ["#5334FE", "#F530FF"];

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  style?: ViewStyle;
  fullWidth?: boolean;
  testID?: string;
}

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  style,
  fullWidth = true,
  testID,
}: PrimaryButtonProps) {
  const colors = useColors();

  const handlePress = () => {
    if (!loading && !disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getSolidStyle = () => {
    switch (variant) {
      case "secondary":
        return { backgroundColor: colors.secondary };
      case "outline":
        return { backgroundColor: "transparent", borderWidth: 1.5, borderColor: colors.primary };
      case "ghost":
        return { backgroundColor: "transparent" };
      case "danger":
        return { backgroundColor: colors.destructive };
      default:
        return {};
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case "secondary": return colors.foreground;
      case "outline":   return colors.primary;
      case "ghost":     return colors.primary;
      case "danger":    return colors.destructiveForeground;
      default:          return "#FFFFFF";
    }
  };

  const isPrimary = variant === "primary";

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        !isPrimary && getSolidStyle(),
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {isPrimary && (
        <LinearGradient
          colors={BRAND_GRAD}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {loading ? (
        <ActivityIndicator
          color={isPrimary || variant === "danger" ? "#FFFFFF" : colors.primary}
          size="small"
        />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    overflow: "hidden",
  },
  fullWidth: {
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.87,
    transform: [{ scale: 0.985 }],
  },
  text: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
});
