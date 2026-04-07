import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform } from "react-native";
import { Logo } from "./Logo";

type Props = {
  size?: number;
  showGlow?: boolean;
  delay?: number;
  duration?: number;
};

export function AnimatedLogo({
  size = 80,
  showGlow = true,
  delay = 0,
  duration = 700,
}: Props) {
  const fade  = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    const native = Platform.OS !== "web";
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: native,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.back(1.06)),
        useNativeDriver: native,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fade, transform: [{ scale }] }}>
      <Logo size={size} showGlow={showGlow} />
    </Animated.View>
  );
}
