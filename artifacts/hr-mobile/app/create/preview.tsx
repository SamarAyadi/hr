import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCreate } from "@/context/CreateContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

/** Public sample video used in DEV so the preview works without recording */
const DEV_TEST_URI =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

/* ─────────────────────────────────────────────────────────────────
   Web fallback — expo-av's Video element cannot play remote streams
   in the web preview.  Show a platform message instead.
───────────────────────────────────────────────────────────────── */
function WebPreview({
  uri,
  insets,
}: {
  uri: string;
  insets: ReturnType<typeof useSafeAreaInsets>;
}) {
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={["rgba(0,0,0,0.65)", "transparent"]}
        style={[styles.topGrad, { pointerEvents: "none" } as any]}
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.82)"]}
        style={[styles.bottomGrad, { pointerEvents: "none" } as any]}
      />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="chevron-left" size={22} color="#FFF" />
        </Pressable>
        <Text style={styles.topTitle}>Preview</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Center message */}
      <View style={styles.center}>
        <View style={styles.webIconWrap}>
          <LinearGradient colors={BRAND} style={styles.webIconGrad}>
            <Feather name="smartphone" size={34} color="#FFF" />
          </LinearGradient>
        </View>
        <Text style={styles.webTitle}>Video Preview</Text>
        <Text style={styles.webSub}>
          Video playback is available on iOS and Android.{"\n"}
          Open the app in Expo Go to preview your recording.
        </Text>
      </View>

      {/* Bottom controls */}
      <View style={[styles.bottomControls, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>00:00</Text>
          <Text style={styles.timeText}>--:--</Text>
        </View>
        <View style={styles.actionRow}>
          <Pressable
            style={styles.editBtn}
            onPress={() => router.push("/create/edit")}
          >
            <Feather name="edit-2" size={16} color="#FFF" />
            <Text style={styles.editBtnLabel}>Edit</Text>
          </Pressable>
          <Pressable
            style={styles.nextBtn}
            onPress={() => router.push("/create/share")}
          >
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
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Native preview — uses expo-av's Video component (iOS + Android)
───────────────────────────────────────────────────────────────── */
let Video: any;
let ResizeMode: any;
type AVPlaybackStatus = any;

if (Platform.OS !== "web") {
  const av = require("expo-av");
  Video = av.Video;
  ResizeMode = av.ResizeMode;
}

function NativePreview({
  uri,
  insets,
}: {
  uri: string;
  insets: ReturnType<typeof useSafeAreaInsets>;
}) {
  const videoRef = useRef<any>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorDetail, setErrorDetail] = useState("");
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);

  /* ── URI validation ── */
  useEffect(() => {
    // Warn about unresolved library URIs — these won't play in expo-av
    if (
      uri.startsWith("assets-library://") ||
      uri.startsWith("content://media") ||
      uri.startsWith("ph://")
    ) {
      const msg =
        "Unresolved library URI — expo-av cannot play assets-library:// or content:// URIs. " +
        "Use MediaLibrary.getAssetInfoAsync() to get the local file:// path first.";
      console.error("[PreviewScreen]", msg);
      setErrorDetail(msg);
      setHasError(true);
      setIsLoading(false);
    }
  }, [uri]);

  /* ── Playback status ── */
  const handlePlaybackStatus = useCallback((status: AVPlaybackStatus) => {
    if (!status.isLoaded) {
      if (status.error) {
        console.error("[PreviewScreen] Playback error:", status.error);
        setErrorDetail(String(status.error));
        setHasError(true);
        setIsLoading(false);
      }
      return;
    }
    setIsLoading(false);
    setIsPlaying(status.isPlaying ?? false);
    // Guard against NaN — use || 0 (catches both undefined and NaN)
    setDuration(
      typeof status.durationMillis === "number" && !isNaN(status.durationMillis)
        ? status.durationMillis
        : 0
    );
    setPosition(
      typeof status.positionMillis === "number" && !isNaN(status.positionMillis)
        ? status.positionMillis
        : 0
    );

    if (status.didJustFinish) {
      videoRef.current?.setPositionAsync(0);
      videoRef.current?.playAsync();
    }
  }, []);

  /* ── onReadyForDisplay — correct expo-av callback ── */
  const handleReadyForDisplay = useCallback(() => {
    setIsLoading(false);
  }, []);

  /* ── onError ── */
  const handleError = useCallback((err: any) => {
    const msg = typeof err === "string" ? err : JSON.stringify(err) || "Unknown error";
    console.error("[PreviewScreen] Video error:", msg);
    setErrorDetail(msg);
    setHasError(true);
    setIsLoading(false);
  }, []);

  /* ── Toggle play / pause ── */
  const togglePlay = async () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
  };

  /* ── Retry ── */
  const handleRetry = () => {
    setHasError(false);
    setErrorDetail("");
    setIsLoading(true);
    videoRef.current?.loadAsync({ uri }, {}, false);
  };

  const formatTime = (ms: number) => {
    if (!ms || isNaN(ms)) return "00:00";
    const s = Math.floor(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  /* Guard against division by zero / NaN */
  const rawProgress = duration > 0 ? position / duration : 0;
  const progress = isNaN(rawProgress) ? 0 : Math.max(0, Math.min(1, rawProgress));

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" hidden />

      {/* Video — only rendered when no error */}
      {!hasError && (
        <Video
          ref={videoRef}
          source={{ uri }}
          style={styles.video}
          resizeMode={ResizeMode.COVER}
          isLooping={false}
          shouldPlay
          volume={1.0}
          isMuted={false}
          useNativeControls={false}
          /* iOS: keep playback in-app, prevent AirPlay hand-off issues */
          allowsExternalPlayback={false}
          onPlaybackStatusUpdate={handlePlaybackStatus}
          onReadyForDisplay={handleReadyForDisplay}
          onError={handleError}
        />
      )}

      {/* Loading spinner — only while loading and not yet errored */}
      {isLoading && !hasError && (
        <View style={styles.overlay}>
          <ActivityIndicator color="#FFF" size="large" />
          <Text style={styles.loadingHint}>Loading…</Text>
        </View>
      )}

      {/* Error state — clear and actionable */}
      {hasError && (
        <View style={styles.overlay}>
          <Feather name="alert-circle" size={44} color="rgba(255,100,100,0.85)" />
          <Text style={styles.errorTitle}>Failed to load video</Text>
          {!!errorDetail && (
            <Text style={styles.errorDetail} numberOfLines={3}>{errorDetail}</Text>
          )}
          <View style={styles.errorActions}>
            <Pressable onPress={handleRetry} style={styles.retryBtn}>
              <LinearGradient
                colors={BRAND}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.retryBtnInner}
              >
                <Feather name="refresh-cw" size={15} color="#FFF" />
                <Text style={styles.retryBtnLabel}>Retry</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={() => router.back()} style={styles.goBackBtn}>
              <Text style={styles.goBackLabel}>Go Back</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Gradient overlays — behind controls */}
      <LinearGradient
        colors={["rgba(0,0,0,0.65)", "transparent"]}
        style={[styles.topGrad, { pointerEvents: "none" } as any]}
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.82)"]}
        style={[styles.bottomGrad, { pointerEvents: "none" } as any]}
      />

      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="chevron-left" size={22} color="#FFF" />
        </Pressable>
        <Text style={styles.topTitle}>Preview</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tap center to play/pause */}
      {!isLoading && !hasError && (
        <Pressable onPress={togglePlay} style={styles.playArea}>
          {!isPlaying && (
            <View style={styles.playCircle}>
              <Feather name="play" size={36} color="#FFF" style={{ marginLeft: 4 }} />
            </View>
          )}
        </Pressable>
      )}

      {/* Bottom controls */}
      <View style={[styles.bottomControls, { paddingBottom: insets.bottom + 24 }]}>
        {/* Progress — flex-based, NaN-safe */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { flex: progress }]} />
          <View style={{ flex: Math.max(0, 1 - progress) }} />
        </View>

        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(position)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            style={styles.editBtn}
            onPress={() => router.push("/create/edit")}
          >
            <Feather name="edit-2" size={16} color="#FFF" />
            <Text style={styles.editBtnLabel}>Edit</Text>
          </Pressable>

          <Pressable
            style={styles.nextBtn}
            onPress={() => router.push("/create/share")}
          >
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
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Root screen — resolves URI and dispatches to platform renderer
───────────────────────────────────────────────────────────────── */
export default function PreviewScreen() {
  const insets = useSafeAreaInsets();
  const { draft } = useCreate();

  // In DEV, fall back to a public sample video so the screen is testable
  const uri: string | null =
    draft.videoUri ?? (__DEV__ ? DEV_TEST_URI : null);

  useEffect(() => {
    if (!uri) {
      router.back();
    }
  }, [uri]);

  if (!uri) return null;

  return Platform.OS === "web" ? (
    <WebPreview uri={uri} insets={insets} />
  ) : (
    <NativePreview uri={uri} insets={insets} />
  );
}

/* ─────────────────────────────────────────────────────────────────
   Styles — shared between Web + Native renderers
───────────────────────────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
  },

  /* Full-screen video (native only) */
  video: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    zIndex: 1,
  },

  /* Shared overlay (loading + error) */
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    zIndex: 30,
  },
  loadingHint: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },

  /* Error */
  errorTitle: {
    color: "#FFF",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  errorDetail: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 32,
    lineHeight: 18,
  },
  errorActions: {
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  retryBtn: {
    borderRadius: 24,
    overflow: "hidden",
  },
  retryBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
  },
  retryBtnLabel: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  goBackBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  goBackLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },

  /* Gradient bars */
  topGrad: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 140,
    zIndex: 2,
  },
  bottomGrad: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 300,
    zIndex: 2,
  },

  /* Top bar */
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    color: "#FFF",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },

  /* Play / pause */
  playArea: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 5,
  },
  playCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },

  /* Bottom controls */
  bottomControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    gap: 12,
    zIndex: 10,
  },
  progressTrack: {
    height: 3,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 2,
    overflow: "hidden",
    flexDirection: "row",
  },
  progressFill: {
    height: 3,
    backgroundColor: "#FFF",
    borderRadius: 2,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  editBtn: {
    flex: 1,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  editBtnLabel: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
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

  /* Web fallback specific */
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 40,
  },
  webIconWrap: {
    borderRadius: 48,
    overflow: "hidden",
    marginBottom: 8,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  webIconGrad: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  webTitle: {
    color: "#FFF",
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  webSub: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
});
