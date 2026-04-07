import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Image,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
  StatusBar,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as MediaLibrary from "expo-media-library";
import { useCreate } from "@/context/CreateContext";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];
const BG = "#080B1A";
const SURFACE = "#0E1330";
const COLS = 3;
const GAP = 2;

type MediaSection = {
  title: string;
  data: MediaLibrary.Asset[];
};

/* ── Root: routes web vs native ────────────────────────────── */
export default function PickVideoScreen() {
  if (Platform.OS === "web") return <WebFallback />;
  return <NativePickVideoScreen />;
}

/* ── Native-only screen (uses MediaLibrary hooks safely) ─────── */
function NativePickVideoScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const capped = Math.min(width, 480);
  const thumbSize = (capped - GAP * (COLS + 1)) / COLS;

  const { setVideoUri } = useCreate();

  const [permission, requestPermission] = MediaLibrary.usePermissions();
  const [assets, setAssets] = useState<MediaLibrary.Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortLabel, setSortLabel] = useState("Recents");

  /* ── Load media ─────────────────────────────────────── */
  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const result = await MediaLibrary.getAssetsAsync({
        mediaType: ["video", "photo"],
        sortBy: MediaLibrary.SortBy.creationTime,
        first: 80,
      });
      setAssets(result.assets);
      if (result.assets.length > 0) setSelectedId(result.assets[0].id);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (permission?.granted) {
      loadAssets();
    }
  }, [permission?.granted, loadAssets]);

  /* ── Group by day ─────────────────────────────────── */
  const sections: MediaSection[] = React.useMemo(() => {
    if (!assets.length) return [];
    const today: MediaLibrary.Asset[] = [];
    const yesterday: MediaLibrary.Asset[] = [];
    const older: MediaLibrary.Asset[] = [];
    const now = Date.now();
    const DAY = 86_400_000;
    assets.forEach((a) => {
      const dt = a.creationTime * 1000;
      const diff = now - dt;
      if (diff < DAY) today.push(a);
      else if (diff < 2 * DAY) yesterday.push(a);
      else older.push(a);
    });
    const result: MediaSection[] = [];
    if (today.length) result.push({ title: "Today", data: today });
    if (yesterday.length) result.push({ title: "Yesterday", data: yesterday });
    if (older.length) result.push({ title: "Recents", data: older });
    return result;
  }, [assets]);

  /* ── Flat list items for sections ─────────────────── */
  type ListItem =
    | { type: "header"; title: string; key: string }
    | { type: "row"; assets: MediaLibrary.Asset[]; key: string };

  const listItems = React.useMemo((): ListItem[] => {
    const items: ListItem[] = [];
    sections.forEach((sec) => {
      items.push({ type: "header", title: sec.title, key: `h-${sec.title}` });
      for (let i = 0; i < sec.data.length; i += COLS) {
        items.push({
          type: "row",
          assets: sec.data.slice(i, i + COLS),
          key: `r-${sec.title}-${i}`,
        });
      }
    });
    return items;
  }, [sections]);

  /* ── Selected asset ─────────────────────────────── */
  const selectedAsset = assets.find((a) => a.id === selectedId);

  const handleSelect = (asset: MediaLibrary.Asset) => {
    setSelectedId(asset.id);
  };

  const handleNext = async () => {
    if (!selectedAsset) return;
    try {
      /**
       * CRITICAL: selectedAsset.uri from MediaLibrary is an
       * "assets-library://" (iOS) or "content://" (Android) URI.
       * expo-av cannot play those directly.
       * getAssetInfoAsync resolves the real local file:// path.
       */
      const info = await MediaLibrary.getAssetInfoAsync(selectedAsset);
      const localUri = info.localUri ?? selectedAsset.uri;

      if (!localUri) {
        Alert.alert("Error", "Could not resolve the video file path. Please try another.");
        return;
      }

      setVideoUri(localUri);
      router.push("/create/preview");
    } catch (err) {
      console.error("[PickVideo] URI resolution failed:", err);
      Alert.alert("Error", "Failed to access the selected video. Please pick another.");
    }
  };

  /* ── Permission denied ──────────────────────────── */
  if (permission && !permission.granted && !permission.canAskAgain) {
    return (
      <View style={[styles.center, { backgroundColor: BG, paddingTop: insets.top }]}>
        <Feather name="image" size={48} color="#5334FE" />
        <Text style={styles.permTitle}>Media Access Required</Text>
        <Text style={styles.permSub}>
          Enable photo & video access in Settings to pick media.
        </Text>
      </View>
    );
  }

  if (!permission?.granted) {
    return (
      <View style={[styles.center, { backgroundColor: BG, paddingTop: insets.top }]}>
        <LinearGradient colors={BRAND} style={styles.permIcon}>
          <Feather name="image" size={32} color="#FFF" />
        </LinearGradient>
        <Text style={styles.permTitle}>Allow Media Access</Text>
        <Text style={styles.permSub}>
          HireReel needs access to your photos & videos to create WorkShots.
        </Text>
        <Pressable style={styles.permBtn} onPress={requestPermission}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.permBtnInner}>
            <Text style={styles.permBtnLabel}>Allow Access</Text>
          </LinearGradient>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: BG }]}>
      <StatusBar barStyle="light-content" />

      {/* ── Top bar ─────────────────────────────────── */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={12}>
          <Feather name="x" size={22} color="#FFF" />
        </Pressable>

        <Text style={styles.topTitle}>Share WorkShot</Text>

        <Pressable
          style={styles.nextBtn}
          onPress={handleNext}
          disabled={!selectedId}
        >
          <LinearGradient
            colors={selectedId ? BRAND : ["#333", "#333"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextBtnInner}
          >
            <Text style={styles.nextBtnLabel}>Next</Text>
            <Feather name="chevron-right" size={16} color="#FFF" />
          </LinearGradient>
        </Pressable>
      </View>

      {/* ── Sort / counts ────────────────────────────── */}
      <View style={styles.sortRow}>
        <Pressable style={styles.sortPill}>
          <Text style={styles.sortLabel}>{sortLabel}</Text>
          <Feather name="chevron-down" size={14} color="#FFF" />
        </Pressable>
        <View style={styles.counts}>
          <CountBadge icon="video" count={assets.filter((a) => a.mediaType === "video").length} />
          <CountBadge icon="image" count={assets.filter((a) => a.mediaType === "photo").length} />
        </View>
      </View>

      {/* ── Preview of selected ──────────────────────── */}
      {selectedAsset && (
        <View style={[styles.bigPreview, { height: capped * 0.55 }]}>
          <Image
            source={{ uri: selectedAsset.uri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
          <LinearGradient
            colors={["transparent", "rgba(8,11,26,0.7)"]}
            style={styles.bigOverlay}
          />
          {selectedAsset.mediaType === "video" && (
            <View style={styles.bigDuration}>
              <Feather name="video" size={12} color="#FFF" />
              <Text style={styles.durationText}>
                {Math.floor(selectedAsset.duration / 60)}:
                {String(Math.floor(selectedAsset.duration % 60)).padStart(2, "0")}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* ── Grid ─────────────────────────────────────── */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#5334FE" size="large" />
        </View>
      ) : (
        <FlatList
          data={listItems}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => {
            if (item.type === "header") {
              return (
                <Text style={styles.sectionHeader}>{item.title}</Text>
              );
            }
            return (
              <View style={styles.row}>
                {item.assets.map((asset) => (
                  <ThumbCell
                    key={asset.id}
                    asset={asset}
                    size={thumbSize}
                    selected={asset.id === selectedId}
                    onPress={handleSelect}
                  />
                ))}
                {item.assets.length < COLS &&
                  Array(COLS - item.assets.length)
                    .fill(null)
                    .map((_, i) => (
                      <View key={`empty-${i}`} style={{ width: thumbSize }} />
                    ))}
              </View>
            );
          }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
          showsVerticalScrollIndicator={false}
          style={{ flex: 1 }}
        />
      )}

      {/* ── Camera FAB ───────────────────────────────── */}
      <Pressable
        style={[styles.fab, { bottom: insets.bottom + 24 }]}
        onPress={() => router.push("/create/camera")}
      >
        <LinearGradient colors={BRAND} style={styles.fabInner}>
          <Feather name="video" size={22} color="#FFF" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

/* ── Web fallback (MediaLibrary not available on web) ─── */
function WebFallback() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.center, { backgroundColor: BG, paddingTop: insets.top }]}>
      <LinearGradient colors={BRAND} style={styles.permIcon}>
        <Feather name="smartphone" size={32} color="#FFF" />
      </LinearGradient>
      <Text style={styles.permTitle}>Open on Your Phone</Text>
      <Text style={styles.permSub}>
        Creating WorkShots requires camera & media access.{"\n"}
        Scan the QR code with Expo Go to use this feature on your device.
      </Text>
      <Pressable
        style={[styles.permBtn, { marginTop: 20 }]}
        onPress={() => router.back()}
      >
        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.permBtnInner}>
          <Text style={styles.permBtnLabel}>Go Back</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

/* ── Sub-components ─────────────────────────────────── */
function ThumbCell({
  asset,
  size,
  selected,
  onPress,
}: {
  asset: MediaLibrary.Asset;
  size: number;
  selected: boolean;
  onPress: (a: MediaLibrary.Asset) => void;
}) {
  return (
    <Pressable
      onPress={() => onPress(asset)}
      style={[styles.thumb, { width: size, height: size }]}
    >
      <Image
        source={{ uri: asset.uri }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      {asset.mediaType === "video" && (
        <View style={styles.videoBadge}>
          <Feather name="video" size={10} color="#FFF" />
        </View>
      )}
      {selected && (
        <View style={StyleSheet.absoluteFill}>
          <LinearGradient
            colors={["rgba(83,52,254,0.3)", "rgba(245,48,255,0.3)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.selectedRing} />
          <View style={styles.checkCircle}>
            <Feather name="check" size={14} color="#FFF" />
          </View>
        </View>
      )}
    </Pressable>
  );
}

function CountBadge({ icon, count }: { icon: React.ComponentProps<typeof Feather>["name"]; count: number }) {
  return (
    <View style={styles.badge}>
      <Feather name={icon} size={12} color="rgba(255,255,255,0.6)" />
      <Text style={styles.badgeCount}>{count}</Text>
    </View>
  );
}

/* ── Styles ─────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 24 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    color: "#FFF",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  nextBtn: {
    borderRadius: 20,
    overflow: "hidden",
  },
  nextBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  nextBtnLabel: {
    color: "#FFF",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    justifyContent: "space-between",
  },
  sortPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  sortLabel: {
    color: "#FFF",
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  counts: { flexDirection: "row", gap: 12 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  badgeCount: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  bigPreview: {
    width: "100%",
    backgroundColor: "#111",
    marginBottom: 2,
  },
  bigOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  bigDuration: {
    position: "absolute",
    bottom: 10,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  durationText: { color: "#FFF", fontSize: 11, fontFamily: "Inter_500Medium" },
  sectionHeader: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    paddingHorizontal: 12,
    paddingVertical: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  row: {
    flexDirection: "row",
    gap: GAP,
    marginBottom: GAP,
    paddingHorizontal: GAP,
  },
  thumb: {
    backgroundColor: "#1A1F3C",
    overflow: "hidden",
  },
  videoBadge: {
    position: "absolute",
    bottom: 6,
    left: 6,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 8,
    padding: 3,
  },
  selectedRing: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2.5,
    borderColor: "#5334FE",
  },
  checkCircle: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#5334FE",
    alignItems: "center",
    justifyContent: "center",
  },
  fab: {
    position: "absolute",
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
    elevation: 8,
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  fabInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  permIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  permTitle: {
    color: "#FFF",
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  permSub: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  permBtn: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 8,
    width: "100%",
  },
  permBtnInner: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  permBtnLabel: {
    color: "#FFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
