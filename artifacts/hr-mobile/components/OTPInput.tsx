import React, { useRef } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import NativeInput from "@/components/NativeInput";

type OTPInputProps = {
  length?: number;
  value: string;
  onChange: (val: string) => void;
};

export function OTPInput({ length = 6, value, onChange }: OTPInputProps) {
  const inputRef = useRef<TextInput>(null);

  const digits = value.padEnd(length, "").split("").slice(0, length);
  const activeIndex = Math.min(value.length, length - 1);

  const handleChange = (text: string) => {
    const clean = text.replace(/[^0-9]/g, "").slice(0, length);
    onChange(clean);
  };

  const focusInput = () => inputRef.current?.focus();

  return (
    <Pressable onPress={focusInput} style={styles.container}>
      {/* Hidden single text input that captures all keypresses */}
      <NativeInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={length}
        style={styles.hiddenInput}
        autoFocus
        caretHidden
        testID="otp-hidden-input"
      />

      {/* Visible digit boxes */}
      <View style={styles.row}>
        {Array.from({ length }).map((_, i) => {
          const filled = i < value.length;
          const focused = i === activeIndex;
          return (
            <Pressable key={i} onPress={focusInput} testID={`otp-box-${i}`}>
              <View
                style={[
                  styles.box,
                  focused && styles.boxFocused,
                  filled && styles.boxFilled,
                ]}
              >
                <Text style={[styles.digit, filled && styles.digitFilled]}>
                  {digits[i]?.trim() || ""}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
    top: 0,
    left: 0,
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  box: {
    width: 50,
    height: 58,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "rgba(83,52,254,0.15)",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  boxFocused: {
    borderColor: "#5334FE",
    borderWidth: 2,
    shadowColor: "#5334FE",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  boxFilled: {
    backgroundColor: "rgba(83,52,254,0.06)",
    borderColor: "#5334FE",
    borderWidth: 1.5,
  },
  digit: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#C4C4CC",
  },
  digitFilled: {
    color: "#1A1A2E",
  },
});
