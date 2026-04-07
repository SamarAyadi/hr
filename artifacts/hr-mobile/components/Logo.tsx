import React from "react";
import { Image, Platform, StyleSheet, View } from "react-native";

const logoSource = require("../assets/images/logo-transparent.png");

type LogoProps = {
  size?: number;
  showGlow?: boolean;
};

export function Logo({ size = 120, showGlow = false }: LogoProps) {
  const imgWidth = size * 1.85;
  const imgHeight = size;

  const glowStyle = showGlow
    ? Platform.select({
        ios: {
          shadowColor: "#7B5CFE",
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.45,
          shadowRadius: 24,
        },
        android: {
          elevation: 8,
        },
        default: {},
      })
    : {};

  return (
    <View style={glowStyle}>
      <Image
        source={logoSource}
        style={{ width: imgWidth, height: imgHeight }}
        resizeMode="contain"
        fadeDuration={0}
      />
    </View>
  );
}

const styles = StyleSheet.create({});
