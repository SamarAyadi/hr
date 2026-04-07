import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  ActivityIndicator,
  PanResponder,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import { useCreate } from "@/context/CreateContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const TRACK_H = 52;
const HANDLE_W = 18;

export default function EditScreen() {
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const trackW = Math.min(winW, 480) - 48; // horizontal padding

  const { draft, setTrim } = useCreate();
  const videoRef = useRef<Video>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);

  /* ── Trim handles: 0..1 ─────────────────────── */
  const [trimStart, setTrimStart] = useState(draft.trimStart / 100);
  const [trimEnd, setTrimEnd] = useState(draft.trimEnd / 100);

  const handleStatus = (s: AVPlaybackStatus) => {
    if (!s.isLoaded) return;
    setIsLoading(false);
    setIsPlaying(s.isPlaying);
    setDuration(s.durationMillis ?? 0);
    setPosition(s.positionMillis ?? 0);

    if (s.didJustFinish) {
      videoRef.current?.setPositionAsync((trimStart * (s.durationMillis ?? 0)));
      videoRef.current?.playAsync();
    }
  };

  const togglePlay = async () => {
    if (isPlaying) {
      await videoRef.current?.pauseAsync();
    } else {
      await videoRef.current?.playAsync();
    }
  };

  /* ── Pan responder for trim handles ──────── */
  const makePanHandle = useCallback(
    (isLeft: boolean) =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (_, gs) => {
          const delta = gs.dx / trackW;
          if (isLeft) {
            setTrimStart((prev) => Math.max(0, Math.min(prev + delta, trimEnd - 0.05)));
          } else {
            setTrimEnd((prev) => Math.min(1, Math.max(prev + delta, trimStart + 0.05)));
          }
        },
        onPanResponderRelease: async (_, gs) => {
          const delta = gs.dx / trackW;
          const newVal = isLeft
            ? Math.max(0, Math.min(trimStart + delta, trimEnd - 0.05))
            : Math.min(1, Math.max(trimEnd + delta, trimStart + 0.05));

          if (isLeft) {
            setTrimStart(newVal);
            if (duration) {
              await videoRef.current?.setPositionAsync(newVal * duration);
            }
          } else {
            setTrimEnd(newVal);
          }
        },
      }),
    [trackW, trimStart, trimEnd, duration]
  );

  const leftHandle = React.useMemo(() => makePanHandle(true), [makePanHandle]);
  const rightHandle = React.useMemo(() => makePanHandle(false), [makePanHandle]);

  const handleNext = () => {
    setTrim(trimStart * 100, trimEnd * 100);
    router.push("/create/share");
  };

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  const resolvedUri = draft.videoUri ?? (__DEV__ ? "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" : null);

  useEffect(() => {
    if (!resolvedUri) {
      router.back();
    }
  }, [resolvedUri]);

  const progress = duration > 0 ? position / duration : 0;

  if (!resolvedUri) return null;

  /* ── Timeline bar coords ─────────────────── */
  const leftX = trimStart * trackW;
  const rightX = trimEnd * trackW;
  const playheadX = progress * trackW;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" />

      {/* ── Header ───────────────────────────── */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="chevron-left" size={22} color="#FFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Video</Text>
        <Pressable style={styles.downloadBtn}>
          <Feather name="download" size={18} color="rgba(255,255,255,0.7)" />
        </Pressable>
      </View>

      {/* ── Video preview ────────────────────── */}
      <View style={styles.videoWrap}>
        <Video
          ref={videoRef}
          source={{ uri: resolvedUri! }}
          style={StyleSheet.absoluteFill}
          resizeMode={ResizeMode.COVER}
          shouldPlay
          isLooping={false}
          volume={1.0}
          isMuted={false}
          useNativeControls={false}
          onPlaybackStatusUpdate={handleStatus}
          onReadyForDisplay={() => {
            setIsLoading(false);
          }}
          onError={(err) => {
            console.error("[EditScreen] Video error:", err);
            setIsLoading(false);
          }}
        />

        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator color="#FFF" size="large" />
          </View>
        )}

        {/* Play/pause tap */}
        <Pressable style={StyleSheet.absoluteFill} onPress={togglePlay}>
          {!isPlaying && (
            <View style={styles.playOverlay}>
              <View style={styles.playCircle}>
                <Feather name="play" size={28} color="#FFF" style={{ marginLeft: 3 }} />
              </View>
            </View>
          )}
        </Pressable>

        {/* Duration badge */}
        <LinearGradient
          colors={["#5334FE", "#F530FF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.durationBadge}
        >
          <Text style={styles.durationText}>
            {formatTime(trimStart * duration)} – {formatTime(trimEnd * duration)}
          </Text>
        </LinearGradient>
      </View>

      {/* ── Timeline label ───────────────────── */}
      <View style={styles.timelineHeader}>
        <Text style={styles.timelineTitle}>Timeline</Text>
        <Text style={styles.timelineHint}>Drag handles to trim</Text>
        <Text style={styles.timelineTotal}>{formatTime(duration)}</Text>
      </View>

      {/* ── Timeline scrubber ────────────────── */}
      <View style={[styles.timelineWrap, { marginHorizontal: 24 }]}>
        <View style={[styles.track, { width: trackW, height: TRACK_H }]}>
          {/* Background track */}
          <LinearGradient
            colors={["#1A1F40", "#1A1F40"]}
            style={[StyleSheet.absoluteFill, { borderRadius: 8 }]}
          />

          {/* Selected region */}
          <LinearGradient
            colors={["rgba(83,52,254,0.35)", "rgba(245,48,255,0.35)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.selectedRegion,
              {
                left: leftX + HANDLE_W / 2,
                width: rightX - leftX - HANDLE_W,
              },
            ]}
          />

          {/* Tick marks (waveform simulation) */}
          {Array.from({ length: 20 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.tick,
                {
                  left: (i / 20) * trackW + HANDLE_W / 2,
                  height: i % 4 === 0 ? 24 : 14,
                  opacity:
                    i / 20 >= trimStart && i / 20 <= trimEnd ? 0.6 : 0.2,
                },
              ]}
            />
          ))}

          {/* Playhead */}
          <View style={[styles.playhead, { left: playheadX }]} />

          {/* Left trim handle */}
          <View
            {...leftHandle.panHandlers}
            style={[styles.handle, styles.handleLeft, { left: leftX }]}
          >
            <View style={styles.handleBar} />
            <View style={styles.handleBar} />
          </View>

          {/* Right trim handle */}
          <View
            {...rightHandle.panHandlers}
            style={[styles.handle, styles.handleRight, { left: rightX - HANDLE_W }]}
          >
            <View style={styles.handleBar} />
            <View style={styles.handleBar} />
          </View>
        </View>

        {/* Time labels */}
        <View style={styles.timeLabels}>
          <Text style={styles.timeLabel}>{formatTime(trimStart * duration)}</Text>
          <Text style={styles.timeLabel}>{formatTime(position)}</Text>
          <Text style={styles.timeLabel}>{formatTime(trimEnd * duration)}</Text>
        </View>
      </View>

      {/* ── Trim info ────────────────────────── */}
      <View style={styles.trimInfo}>
        <View style={styles.trimChip}>
          <Feather name="scissors" size={12} color="#5334FE" />
          <Text style={styles.trimChipText}>
            Clip: {formatTime((trimEnd - trimStart) * duration)}
          </Text>
        </View>
      </View>

      {/* ── Bottom actions ───────────────────── */}
      <View style={[styles.bottomActions, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          style={styles.cancelBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelLabel}>Cancel</Text>
        </Pressable>

        <Pressable style={styles.nextBtn} onPress={handleNext}>
          <LinearGradient
            colors={BRAND}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextBtnInner}
          >
            <Text style={styles.nextBtnLabel}>Next</Text>
            <Feather name="arrow-right" size={18} color="#FFF" />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0F2E" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.06)",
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
  downloadBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },
  videoWrap: {
    width: "100%",
    aspectRatio: 9 / 16,
    maxHeight: 320,
    backgroundColor: "#000",
    position: "relative",
    overflow: "hidden",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  playCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  durationBadge: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  durationText: {
    color: "#FFF",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
  timelineHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 10,
  },
  timelineTitle: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  timelineHint: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 2,
    textAlign: "center",
  },
  timelineTotal: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
    textAlign: "right",
  },
  timelineWrap: { gap: 8 },
  track: {
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedRegion: {
    position: "absolute",
    top: 0,
    bottom: 0,
    borderRadius: 4,
  },
  tick: {
    position: "absolute",
    width: 2,
    backgroundColor: "#FFF",
    borderRadius: 1,
  },
  playhead: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2.5,
    backgroundColor: "#FFF",
    borderRadius: 2,
  },
  handle: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: HANDLE_W,
    backgroundColor: "#5334FE",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    zIndex: 10,
  },
  handleLeft: { borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
  handleRight: { borderTopRightRadius: 6, borderBottomRightRadius: 6 },
  handleBar: {
    width: 3,
    height: 16,
    backgroundColor: "#FFF",
    borderRadius: 2,
    opacity: 0.8,
  },
  timeLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeLabel: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  trimInfo: {
    alignItems: "center",
    paddingVertical: 12,
  },
  trimChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(83,52,254,0.12)",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(83,52,254,0.3)",
  },
  trimChipText: {
    color: "#A594FF",
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  bottomActions: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 8,
    marginTop: "auto",
  },
  cancelBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  cancelLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  nextBtn: {
    flex: 2,
    height: 52,
    borderRadius: 14,
    overflow: "hidden",
  },
  nextBtnInner: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnLabel: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
