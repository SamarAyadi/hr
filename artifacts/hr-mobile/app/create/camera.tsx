import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCreate } from "@/context/CreateContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const MAX_DURATION = 60; // seconds

/* ── Web fallback ─────────────────────────────── */
function WebCameraFallback() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" />
      <Pressable onPress={() => router.back()} style={[styles.iconBtn, { margin: 16 }]}>
        <Feather name="x" size={22} color="#FFF" />
      </Pressable>
      <View style={styles.center}>
        <Feather name="video-off" size={56} color="rgba(255,255,255,0.3)" />
        <Text style={styles.fallbackTitle}>Camera not available on web</Text>
        <Text style={styles.fallbackSub}>Use the iOS or Android app to record a video.</Text>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnLabel}>Go Back</Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ── Native camera ────────────────────────────── */
let CameraView: any;
let useCameraPermissions: any;
let useMicrophonePermissions: any;

if (Platform.OS !== "web") {
  const cam = require("expo-camera");
  CameraView = cam.CameraView;
  useCameraPermissions = cam.useCameraPermissions;
  useMicrophonePermissions = cam.useMicrophonePermissions;
}

function NativeCamera() {
  const insets = useSafeAreaInsets();
  const { setVideoUri } = useCreate();

  const [camPermission, requestCamPerm] = useCameraPermissions();
  const [micPermission, requestMicPerm] = useMicrophonePermissions();

  const [facing, setFacing] = useState<"front" | "back">("back");
  const [flash, setFlash] = useState<"off" | "on">("off");
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [mode, setMode] = useState<"video" | "photo">("video");
  const [cameraReady, setCameraReady] = useState(false);

  const cameraRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ── Timer ─────────────────────────────── */
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setElapsed((e) => {
          if (e + 1 >= MAX_DURATION) {
            stopRecording();
            return e + 1;
          }
          return e + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const startRecording = async () => {
    if (!cameraRef.current || !cameraReady) return;
    setElapsed(0);
    setIsRecording(true);
    try {
      const opts: Record<string, unknown> = {
        maxDuration: MAX_DURATION,
      };
      /**
       * iOS: default codec is HEVC (.mov) which expo-av can struggle with.
       * Requesting 'avc1' (H.264) gives us a standard mp4-compatible stream
       * that expo-av plays reliably on both iOS and Android.
       */
      if (Platform.OS === "ios") {
        opts.codec = "avc1";
      }

      const video = await cameraRef.current.recordAsync(opts);

      if (video?.uri) {
        setVideoUri(video.uri);
        router.push("/create/preview");
      }
    } catch (err) {
      console.error("[Camera] Recording error:", err);
      /* recording was cancelled or device denied mid-record */
    } finally {
      setIsRecording(false);
      setElapsed(0);
    }
  };

  const stopRecording = useCallback(async () => {
    if (!cameraRef.current || !isRecording) return;
    try {
      await cameraRef.current.stopRecording();
    } catch { /* ignore */ }
  }, [isRecording]);

  const handleRecord = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  /* ── Permissions ────────────────────────── */
  if (!camPermission || !micPermission) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color="#5334FE" size="large" />
      </View>
    );
  }

  if (!camPermission.granted || !micPermission.granted) {
    return (
      <View style={[styles.root, styles.center, { padding: 32 }]}>
        <StatusBar barStyle="light-content" />
        <Feather name="video" size={56} color="#5334FE" />
        <Text style={styles.fallbackTitle}>Camera & Mic Access Required</Text>
        <Text style={styles.fallbackSub}>
          HireReel needs camera and microphone access to record your WorkShot.
        </Text>
        <Pressable
          style={styles.permBtn}
          onPress={() => {
            requestCamPerm();
            requestMicPerm();
          }}
        >
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.permBtnInner}>
            <Text style={styles.backBtnLabel}>Allow Access</Text>
          </LinearGradient>
        </Pressable>
        <Pressable onPress={() => router.back()} style={{ marginTop: 12 }}>
          <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 14 }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  /* ── Camera progress ring % ─────────────── */
  const progress = elapsed / MAX_DURATION;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" hidden />

      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flash}
        mode={mode}
        onCameraReady={() => setCameraReady(true)}
      />

      {/* ── Top controls ──────────────────── */}
      <View style={[styles.topControls, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="x" size={22} color="#FFF" />
        </Pressable>

        <View style={styles.topRight}>
          <Pressable
            style={styles.iconBtn}
            onPress={() => setFlash(flash === "off" ? "on" : "off")}
            hitSlop={12}
          >
            <Feather
              name={flash === "on" ? "zap" : "zap-off"}
              size={20}
              color={flash === "on" ? "#FFD166" : "#FFF"}
            />
          </Pressable>
          <Pressable
            style={styles.iconBtn}
            onPress={() => setFacing(facing === "back" ? "front" : "back")}
            hitSlop={12}
          >
            <Feather name="refresh-cw" size={20} color="#FFF" />
          </Pressable>
        </View>
      </View>

      {/* ── Timer ─────────────────────────── */}
      {isRecording && (
        <View style={styles.timerContainer}>
          <View style={styles.recDot} />
          <Text style={styles.timerText}>{formatTime(elapsed)}</Text>
        </View>
      )}

      {/* ── Progress bar ──────────────────── */}
      {isRecording && (
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      )}

      {/* ── Bottom controls ───────────────── */}
      <View style={[styles.bottomControls, { paddingBottom: insets.bottom + 24 }]}>
        {/* Mode toggle */}
        <View style={styles.modeToggle}>
          {(["Photo", "Video"] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => !isRecording && setMode(m.toLowerCase() as "video" | "photo")}
              style={[
                styles.modeTab,
                mode === m.toLowerCase() && styles.modeTabActive,
              ]}
            >
              <Text
                style={[
                  styles.modeLabel,
                  mode === m.toLowerCase() && styles.modeLabelActive,
                ]}
              >
                {m}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Record button */}
        <View style={styles.recordRow}>
          <Pressable onPress={handleRecord} style={styles.recordBtn}>
            <LinearGradient
              colors={isRecording ? ["#FF3A3A", "#FF6B6B"] : BRAND}
              style={styles.recordRing}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View
                style={[
                  styles.recordInner,
                  isRecording && styles.recordInnerActive,
                ]}
              />
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function CameraScreen() {
  if (Platform.OS === "web") return <WebCameraFallback />;
  return <NativeCamera />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  center: { alignItems: "center", justifyContent: "center", gap: 16 },
  topControls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 10,
  },
  topRight: { flexDirection: "row", gap: 12 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  timerContainer: {
    position: "absolute",
    top: "50%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 24,
    zIndex: 10,
  },
  recDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF3A3A",
  },
  timerText: {
    color: "#FFF",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  progressBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.2)",
    zIndex: 20,
  },
  progressFill: {
    height: 3,
    backgroundColor: "#F530FF",
  },
  bottomControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 16,
    zIndex: 10,
  },
  modeToggle: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: 3,
  },
  modeTab: {
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 17,
  },
  modeTabActive: {
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  modeLabel: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  modeLabelActive: {
    color: "#FFF",
    fontFamily: "Inter_600SemiBold",
  },
  recordRow: {
    alignItems: "center",
  },
  recordBtn: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  recordRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  recordInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF",
  },
  recordInnerActive: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: "#FFF",
  },
  fallbackTitle: {
    color: "#FFF",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginTop: 8,
  },
  fallbackSub: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
    marginTop: 8,
  },
  backBtnLabel: {
    color: "#FFF",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  permBtn: { width: "100%", borderRadius: 16, overflow: "hidden", marginTop: 8 },
  permBtnInner: { height: 52, alignItems: "center", justifyContent: "center" },
});
