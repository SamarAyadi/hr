import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useCreate } from "@/context/CreateContext";
import { useAuth } from "@/context/AuthContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG = "#0A0F2E";
const SURFACE = "rgba(255,255,255,0.05)";
const BORDER = "rgba(255,255,255,0.1)";

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Freelance",
  "Internship",
  "Remote",
];

const EXPERIENCE_OPTIONS = [
  "Entry Level (0-1 yrs)",
  "Junior (1-3 yrs)",
  "Mid (3-5 yrs)",
  "Senior (5-8 yrs)",
  "Lead (8+ yrs)",
];

export default function ShareScreen() {
  const insets = useSafeAreaInsets();
  const { draft, setCoverUri, setCaption, setJobType, setPosition, setExperience, resetDraft } = useCreate();
  const { updateProfile } = useAuth();

  const [publishing, setPublishing] = useState(false);
  const [showJobTypePicker, setShowJobTypePicker] = useState(false);
  const [showExpPicker, setShowExpPicker] = useState(false);

  /* ── Pick cover image ───────────────────── */
  const pickCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [9, 16],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setCoverUri(result.assets[0].uri);
    }
  };

  /* ── Validate & publish ─────────────────── */
  const handleShare = async () => {
    if (!draft.videoUri) {
      Alert.alert("No video", "Please select or record a video first.");
      return;
    }
    if (!draft.caption.trim()) {
      Alert.alert("Caption required", "Add a caption for your WorkShot.");
      return;
    }
    if (!draft.jobType) {
      Alert.alert("Job type required", "Please select a job type.");
      return;
    }

    setPublishing(true);
    try {
      // Save to profile (mock – ready for backend)
      await updateProfile({
        videoUri: draft.videoUri,
        videoUpdatedAt: new Date().toISOString(),
      });

      await new Promise((r) => setTimeout(r, 1400)); // simulate upload

      resetDraft();
      Alert.alert(
        "WorkShot Published! 🎉",
        "Your WorkShot is now live on the feed.",
        [{ text: "View Feed", onPress: () => router.replace("/(employee)" as any) }]
      );
    } catch {
      Alert.alert("Error", "Failed to publish. Please try again.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: BG }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" />

      {/* ── Header ───────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="chevron-left" size={22} color="#FFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Share WorkShot</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Cover image ──────────────────────── */}
        <View style={styles.coverSection}>
          <Pressable style={styles.coverCard} onPress={pickCover}>
            {draft.coverUri ? (
              <>
                <Image
                  source={{ uri: draft.coverUri }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                <View style={styles.coverEditBadge}>
                  <Feather name="edit-2" size={14} color="#FFF" />
                </View>
              </>
            ) : (
              <View style={styles.coverEmpty}>
                <LinearGradient
                  colors={["rgba(83,52,254,0.2)", "rgba(245,48,255,0.15)"]}
                  style={styles.coverIconBg}
                >
                  <Feather name="upload" size={28} color="#A594FF" />
                </LinearGradient>
                <Text style={styles.coverLabel}>Upload Cover Image</Text>
                <Text style={styles.coverSub}>Tap to select thumbnail</Text>
              </View>
            )}
          </Pressable>
          <Text style={styles.sectionHint}>Cover • Optional</Text>
        </View>

        {/* ── Caption ──────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Caption</Text>
          <View style={[styles.inputWrap, draft.caption.length > 0 && styles.inputWrapActive]}>
            <TextInput
              style={styles.captionInput}
              placeholder="Tell us about your WorkShot…"
              placeholderTextColor="rgba(255,255,255,0.28)"
              value={draft.caption}
              onChangeText={setCaption}
              multiline
              maxLength={300}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{draft.caption.length}/300</Text>
          </View>
        </View>

        {/* ── Job Details ──────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Details</Text>

          <View style={styles.card}>
            {/* Job Type */}
            <View style={styles.cardRow}>
              <View style={styles.cardRowLeft}>
                <LinearGradient colors={["#4BA6FF22", "#4BA6FF11"]} style={styles.fieldIcon}>
                  <Feather name="briefcase" size={14} color="#4BA6FF" />
                </LinearGradient>
                <Text style={styles.fieldLabel}>Job Type</Text>
              </View>
              <Pressable
                style={styles.selectBtn}
                onPress={() => {
                  setShowJobTypePicker(!showJobTypePicker);
                  setShowExpPicker(false);
                }}
              >
                <Text style={[styles.selectValue, !draft.jobType && styles.selectPlaceholder]}>
                  {draft.jobType || "Select…"}
                </Text>
                <Feather name="chevron-down" size={14} color="rgba(255,255,255,0.4)" />
              </Pressable>
            </View>

            {showJobTypePicker && (
              <View style={styles.picker}>
                {JOB_TYPES.map((jt) => (
                  <Pressable
                    key={jt}
                    style={[styles.pickerItem, draft.jobType === jt && styles.pickerItemActive]}
                    onPress={() => {
                      setJobType(jt);
                      setShowJobTypePicker(false);
                    }}
                  >
                    <Text style={[styles.pickerLabel, draft.jobType === jt && styles.pickerLabelActive]}>
                      {jt}
                    </Text>
                    {draft.jobType === jt && <Feather name="check" size={14} color="#5334FE" />}
                  </Pressable>
                ))}
              </View>
            )}

            <View style={styles.divider} />

            {/* Position */}
            <View style={styles.cardRow}>
              <View style={styles.cardRowLeft}>
                <LinearGradient colors={["#38EF7D22", "#38EF7D11"]} style={styles.fieldIcon}>
                  <Feather name="user" size={14} color="#38EF7D" />
                </LinearGradient>
                <Text style={styles.fieldLabel}>Position</Text>
              </View>
              <TextInput
                style={styles.inlineInput}
                placeholder="e.g. UX/UI Designer"
                placeholderTextColor="rgba(255,255,255,0.28)"
                value={draft.position}
                onChangeText={setPosition}
              />
            </View>

            <View style={styles.divider} />

            {/* Experience */}
            <View style={styles.cardRow}>
              <View style={styles.cardRowLeft}>
                <LinearGradient colors={["#F530FF22", "#F530FF11"]} style={styles.fieldIcon}>
                  <Feather name="award" size={14} color="#F530FF" />
                </LinearGradient>
                <Text style={styles.fieldLabel}>Experience</Text>
              </View>
              <Pressable
                style={styles.selectBtn}
                onPress={() => {
                  setShowExpPicker(!showExpPicker);
                  setShowJobTypePicker(false);
                }}
              >
                <Text style={[styles.selectValue, !draft.experience && styles.selectPlaceholder]}>
                  {draft.experience || "Select…"}
                </Text>
                <Feather name="chevron-down" size={14} color="rgba(255,255,255,0.4)" />
              </Pressable>
            </View>

            {showExpPicker && (
              <View style={styles.picker}>
                {EXPERIENCE_OPTIONS.map((exp) => (
                  <Pressable
                    key={exp}
                    style={[styles.pickerItem, draft.experience === exp && styles.pickerItemActive]}
                    onPress={() => {
                      setExperience(exp);
                      setShowExpPicker(false);
                    }}
                  >
                    <Text style={[styles.pickerLabel, draft.experience === exp && styles.pickerLabelActive]}>
                      {exp}
                    </Text>
                    {draft.experience === exp && <Feather name="check" size={14} color="#5334FE" />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* ── Validation hint ──────────────────── */}
        {!draft.caption.trim() || !draft.jobType ? (
          <View style={styles.validationHint}>
            <Feather name="info" size={13} color="rgba(255,255,255,0.35)" />
            <Text style={styles.validationText}>
              Caption and job type are required to share.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* ── Bottom action bar ────────────────── */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          style={styles.cancelBtn}
          onPress={() => {
            Alert.alert("Discard WorkShot?", "Your draft will be lost.", [
              { text: "Keep Editing", style: "cancel" },
              {
                text: "Discard",
                style: "destructive",
                onPress: () => {
                  resetDraft();
                  router.dismissAll();
                },
              },
            ]);
          }}
          disabled={publishing}
        >
          <Text style={styles.cancelLabel}>Cancel</Text>
        </Pressable>

        <Pressable
          style={[styles.shareBtn, (!draft.caption.trim() || !draft.jobType) && styles.shareBtnDisabled]}
          onPress={handleShare}
          disabled={publishing || !draft.caption.trim() || !draft.jobType}
        >
          <LinearGradient
            colors={publishing || !draft.caption.trim() || !draft.jobType
              ? ["#333", "#444"]
              : BRAND}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.shareBtnInner}
          >
            {publishing ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Feather name="share-2" size={16} color="#FFF" />
                <Text style={styles.shareBtnLabel}>Share Job Post</Text>
              </>
            )}
          </LinearGradient>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  headerTitle: {
    color: "#FFF",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    padding: 20,
    gap: 24,
  },
  coverSection: { gap: 8, alignItems: "center" },
  coverCard: {
    width: 160,
    height: 220,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1.5,
    borderColor: BORDER,
    borderStyle: "dashed",
  },
  coverEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
  },
  coverIconBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  coverLabel: {
    color: "#FFF",
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  coverSub: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  coverEditBadge: {
    position: "absolute",
    bottom: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(83,52,254,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHint: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  section: { gap: 10 },
  sectionTitle: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  inputWrap: {
    backgroundColor: SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    gap: 8,
  },
  inputWrapActive: {
    borderColor: "rgba(83,52,254,0.5)",
  },
  captionInput: {
    color: "#FFF",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 80,
    lineHeight: 20,
  },
  charCount: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    alignSelf: "flex-end",
  },
  card: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: "hidden",
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  cardRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  fieldIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  selectBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1.4,
    justifyContent: "flex-end",
  },
  selectValue: {
    color: "#FFF",
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textAlign: "right",
    flex: 1,
  },
  selectPlaceholder: {
    color: "rgba(255,255,255,0.28)",
  },
  inlineInput: {
    color: "#FFF",
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textAlign: "right",
    flex: 1.4,
  },
  divider: {
    height: 1,
    backgroundColor: BORDER,
    marginHorizontal: 16,
  },
  picker: {
    backgroundColor: "rgba(10,15,46,0.95)",
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  pickerItemActive: {
    backgroundColor: "rgba(83,52,254,0.1)",
  },
  pickerLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  pickerLabelActive: {
    color: "#A594FF",
    fontFamily: "Inter_600SemiBold",
  },
  validationHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.04)",
    padding: 12,
    borderRadius: 10,
  },
  validationText: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  bottomBar: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: BG,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  cancelBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: BORDER,
  },
  cancelLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  shareBtn: {
    flex: 2.2,
    height: 52,
    borderRadius: 14,
    overflow: "hidden",
  },
  shareBtnDisabled: { opacity: 0.6 },
  shareBtnInner: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  shareBtnLabel: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
