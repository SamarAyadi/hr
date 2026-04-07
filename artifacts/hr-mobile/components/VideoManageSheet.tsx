import { Feather } from "@expo/vector-icons";
import { ResizeMode, Video } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

type Props = {
  visible: boolean;
  currentUri: string | undefined;
  onClose: () => void;
  onSave: (uri: string | null) => Promise<void>;
};

export default function VideoManageSheet({
  visible,
  currentUri,
  onClose,
  onSave,
}: Props) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(700)).current;
  const videoRef = useRef<Video | null>(null);

  const [pendingUri, setPendingUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);

  /* The URI shown in preview: pending first, then existing */
  const previewUri = pendingUri ?? currentUri ?? null;
  const hasChanges = pendingUri !== null;
  const hasVideo = previewUri !== null;

  /* ── Sheet animation ────────────────────────────────────────── */
  useEffect(() => {
    if (visible) {
      setPendingUri(null);
      setIsPlaying(false);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: false,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 700,
        duration: 220,
        useNativeDriver: false,
      }).start();
    }
  }, [visible]);

  /* Pause video when sheet closes */
  useEffect(() => {
    if (!visible) {
      videoRef.current?.pauseAsync().catch(() => {});
      setIsPlaying(false);
    }
  }, [visible]);

  /* ── Pick video from gallery ────────────────────────────────── */
  const pickVideo = async () => {
    if (picking) return;
    try {
      setPicking(true);

      if (Platform.OS !== "web") {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permission needed",
            "Please allow access to your media library to upload a video.",
            [{ text: "OK" }]
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "videos",
        allowsEditing: true,
        quality: 1,
        videoMaxDuration: 120,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setPendingUri(result.assets[0].uri);
        setIsPlaying(false);
        videoRef.current?.pauseAsync().catch(() => {});
      }
    } catch (err) {
      Alert.alert("Error", "Could not pick a video. Please try again.");
    } finally {
      setPicking(false);
    }
  };

  /* ── Toggle play/pause ──────────────────────────────────────── */
  const togglePlay = async () => {
    const vid = videoRef.current;
    if (!vid || !hasVideo) return;
    if (isPlaying) {
      await vid.pauseAsync().catch(() => {});
      setIsPlaying(false);
    } else {
      await vid.playAsync().catch(() => {});
      setIsPlaying(true);
    }
  };

  /* ── Save video ─────────────────────────────────────────────── */
  const handleSave = async () => {
    if (!hasChanges || saving) return;
    try {
      setSaving(true);
      await onSave(pendingUri);
      onClose();
    } catch {
      Alert.alert("Error", "Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  /* ── Remove video ───────────────────────────────────────────── */
  const handleRemove = () => {
    Alert.alert(
      "Remove Video",
      "Are you sure you want to remove your intro video?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              setSaving(true);
              await onSave(null);
              setPendingUri(null);
              onClose();
            } catch {
              Alert.alert("Error", "Failed to remove. Please try again.");
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  const botPad = Math.max(insets.bottom + 16, 28);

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
      <Animated.View style={[s.sheet, { paddingBottom: botPad, transform: [{ translateY }] }]}>
        {/* Handle */}
        <View style={s.handle} />

        {/* Header */}
        <View style={s.header}>
          <Text style={s.title}>Intro Video</Text>
          <Pressable onPress={onClose} hitSlop={8} style={s.closeBtn}>
            <Feather name="x" size={18} color="rgba(255,255,255,0.5)" />
          </Pressable>
        </View>

        {/* ── Video preview area ─────────────────────────────── */}
        {hasVideo ? (
          <View style={s.previewWrap}>
            {/* Video player */}
            <Video
              ref={videoRef}
              source={{ uri: previewUri! }}
              style={s.video}
              resizeMode={ResizeMode.COVER}
              isLooping
              shouldPlay={false}
              onPlaybackStatusUpdate={(status) => {
                if (status.isLoaded) {
                  setIsPlaying(status.isPlaying);
                }
              }}
              onError={() => {
                Alert.alert("Playback error", "Could not play this video.");
              }}
            />

            {/* Overlay gradient */}
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.55)"]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />

            {/* Play/Pause button */}
            <Pressable style={s.playBtn} onPress={togglePlay}>
              <View style={s.playBtnInner}>
                <Feather
                  name={isPlaying ? "pause" : "play"}
                  size={22}
                  color="#FFFFFF"
                />
              </View>
            </Pressable>

            {/* Changed badge */}
            {hasChanges && (
              <View style={s.newBadge}>
                <Feather name="check-circle" size={11} color="#38EF7D" />
                <Text style={s.newBadgeText}>New video selected</Text>
              </View>
            )}
          </View>
        ) : (
          /* ── Empty state ────────────────────────────────────── */
          <View style={s.emptyWrap}>
            <LinearGradient
              colors={["rgba(83,52,254,0.12)", "rgba(245,48,255,0.06)"]}
              style={s.emptyGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={s.emptyIconWrap}>
                <LinearGradient colors={BRAND} style={s.emptyIconBg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                  <Feather name="video" size={28} color="#FFFFFF" />
                </LinearGradient>
              </View>
              <Text style={s.emptyTitle}>No intro video yet</Text>
              <Text style={s.emptyBody}>
                Upload a short video to stand out to employers and let them see the real you.
              </Text>
            </LinearGradient>
          </View>
        )}

        {/* ── Action buttons ─────────────────────────────────── */}
        <View style={s.actions}>
          {/* Upload / Replace */}
          <View style={s.primaryShadow}>
            <Pressable
              style={({ pressed }) => [s.primaryClip, pressed && { opacity: 0.86 }]}
              onPress={pickVideo}
              disabled={picking}
            >
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.primaryGrad}>
                <Feather name={hasVideo ? "refresh-cw" : "upload"} size={16} color="#FFFFFF" />
                <Text style={s.primaryText}>
                  {picking ? "Opening…" : hasVideo ? "Replace Video" : "Upload Video"}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

          {/* Row: Remove (if video exists) + Save (if pending changes) */}
          {(hasVideo || hasChanges) && (
            <View style={s.secondaryRow}>
              {currentUri && (
                <Pressable
                  style={({ pressed }) => [s.outlineBtn, pressed && { opacity: 0.7 }]}
                  onPress={handleRemove}
                  disabled={saving}
                >
                  <Feather name="trash-2" size={15} color="#FF4D6D" />
                  <Text style={[s.outlineBtnText, { color: "#FF4D6D" }]}>Remove</Text>
                </Pressable>
              )}

              {hasChanges && (
                <Pressable
                  style={({ pressed }) => [s.saveBtn, pressed && { opacity: 0.82 }]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  <Feather name="check" size={15} color="#38EF7D" />
                  <Text style={[s.outlineBtnText, { color: "#38EF7D" }]}>
                    {saving ? "Saving…" : "Save"}
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#0D0B2A",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: "rgba(255,255,255,0.08)",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },

  /* Preview */
  previewWrap: {
    width: "100%",
    height: 220,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#0A0618",
    marginBottom: 16,
    position: "relative",
  },
  video: { width: "100%", height: "100%" },
  playBtn: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -26 }, { translateY: -26 }],
  },
  playBtnInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  newBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: "rgba(56,239,125,0.3)",
  },
  newBadgeText: { fontSize: 11, fontFamily: "Inter_500Medium", color: "#38EF7D" },

  /* Empty state */
  emptyWrap: { marginBottom: 16 },
  emptyGrad: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.2)",
    padding: 28,
    alignItems: "center",
  },
  emptyIconWrap: {
    marginBottom: 16,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  emptyIconBg: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.45)",
    textAlign: "center",
    lineHeight: 19,
    maxWidth: 280,
  },

  /* Actions */
  actions: { gap: 10 },
  primaryShadow: {
    borderRadius: 30,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 9,
  },
  primaryClip: { borderRadius: 30, overflow: "hidden" },
  primaryGrad: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  primaryText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },

  secondaryRow: { flexDirection: "row", gap: 10 },
  outlineBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "rgba(255,77,109,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,77,109,0.25)",
  },
  saveBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "rgba(56,239,125,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,239,125,0.3)",
  },
  outlineBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
