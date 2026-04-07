import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

const AVAILABILITY_OPTS = ["Available only", "All"];
const JOB_TYPE_OPTS = ["Engineer", "Designer", "Manager", "All"];

export default function FiltersSheet({
  visible,
  onClose,
  onApply,
}: {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: Record<string, string>) => void;
}) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(700)).current;

  const [availability, setAvailability] = useState("Available only");
  const [jobType, setJobType] = useState("Engineer");
  const [experience, setExperience] = useState("2");
  const [skill, setSkill] = useState("");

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
        toValue: 700,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleApply = () => {
    onApply({ availability, jobType, experience, skill });
    onClose();
  };

  const incrementExp = () => {
    const n = parseInt(experience, 10);
    if (!isNaN(n)) setExperience(String(n + 1));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={s.backdrop} onPress={onClose} />

      <Animated.View
        style={[
          s.sheet,
          { paddingBottom: Math.max(insets.bottom + 16, 24) },
          { transform: [{ translateY }] },
        ]}
      >
        {/* Handle */}
        <View style={s.handle} />

        {/* Header */}
        <View style={s.header}>
          <Text style={s.title}>Filters</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Availability */}
          <Section label="Availability">
            <DropdownPill
              label={availability}
              onPress={() => {
                const idx = AVAILABILITY_OPTS.indexOf(availability);
                setAvailability(
                  AVAILABILITY_OPTS[(idx + 1) % AVAILABILITY_OPTS.length]
                );
              }}
            />
          </Section>

          {/* Job Type */}
          <Section label="Job Type">
            <DropdownPill
              label={jobType}
              onPress={() => {
                const idx = JOB_TYPE_OPTS.indexOf(jobType);
                setJobType(JOB_TYPE_OPTS[(idx + 1) % JOB_TYPE_OPTS.length]);
              }}
            />
          </Section>

          {/* Experience */}
          <Section label="Experience">
            <View style={s.expRow}>
              <Text style={s.expValue}>{experience} Years</Text>
              <Pressable onPress={incrementExp} style={s.plusBtn} hitSlop={6}>
                <Feather name="plus" size={16} color="#5334FE" />
              </Pressable>
            </View>
          </Section>

          {/* Skills */}
          <Section label="Skills">
            <Pressable style={s.dropdownRow}>
              <TextInput
                style={s.skillInput}
                placeholder="ex: project management"
                placeholderTextColor="#BDBDBD"
                value={skill}
                onChangeText={setSkill}
              />
              <Feather name="chevron-down" size={16} color="#BDBDBD" />
            </Pressable>
          </Section>
        </ScrollView>

        {/* Apply button */}
        <View style={s.btnWrap}>
          <View style={s.applyShadow}>
            <Pressable
              style={({ pressed }) => [s.applyClip, pressed && { opacity: 0.88 }]}
              onPress={handleApply}
            >
              <LinearGradient
                colors={BRAND}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.applyGrad}
              >
                <Text style={s.applyText}>Apply Filters</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={fs.section}>
      <Text style={fs.label}>{label}</Text>
      {children}
    </View>
  );
}

function DropdownPill({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={s.dropdownRow}>
      <Text style={s.dropdownLabel}>{label}</Text>
      <Feather name="chevron-down" size={16} color="#BDBDBD" />
    </Pressable>
  );
}

const s = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#F4F4F8",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: "88%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D0D0DA",
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#1A1535",
  },

  /* Dropdown pill */
  dropdownRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAEAF2",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  dropdownLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#4A4A6A",
  },

  /* Experience row */
  expRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EAEAF2",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  expValue: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: "#4A4A6A",
  },
  plusBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(83,52,254,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },

  /* Skills */
  skillInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#4A4A6A",
    padding: 0,
  },

  /* Apply button */
  btnWrap: { marginTop: 20 },
  applyShadow: {
    borderRadius: 30,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  applyClip: { borderRadius: 30, overflow: "hidden" },
  applyGrad: { height: 52, alignItems: "center", justifyContent: "center" },
  applyText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
});

const fs = StyleSheet.create({
  section: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#1A1535",
    marginBottom: 8,
  },
});
