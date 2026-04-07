import { Feather } from "@expo/vector-icons";
import { ResizeMode, Video } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export type WorkshotItem = {
  id: string;
  videoUri: string;
  gradColors: [string, string];
  user: {
    id: string;
    name: string;
    initials: string;
    avatarGrad: [string, string];
    title: string;
    location: string;
    followers: string;
    experience: string;
    education?: string;
    age?: string;
    available: boolean;
  };
  description: string;
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  saves?: number;
};

type Props = {
  item: WorkshotItem;
  isActive: boolean;
  screenH: number;
  tabBarH: number;
  onAvatarPress: (item: WorkshotItem) => void;
  onCommentPress: () => void;
};

const MAX_DESC = 72;

function fmtCount(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(0)}K` : String(n);
}

function VideoCardInner({
  item,
  isActive,
  screenH,
  tabBarH,
  onAvatarPress,
  onCommentPress,
}: Props) {
  const videoRef = useRef<Video | null>(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [followed, setFollowed] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  // Use ref so Animated.Value is never recreated on re-renders
  const progress = useRef(new Animated.Value(0)).current;

  /* ── Core visibility: play only when active ────────────────────── */
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isActive && !videoError) {
      vid.playAsync().catch(() => setVideoError(true));
    } else {
      vid.pauseAsync().catch(() => {});
    }
  }, [isActive, videoError]);

  /* ── Progress bar animation when active ──────────────────────── */
  useEffect(() => {
    if (isActive) {
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: 30000,
        useNativeDriver: false,
      }).start();
    } else {
      progress.stopAnimation();
    }
  }, [isActive, progress]);

  const likeCount   = useMemo(() => liked ? item.likes + 1 : item.likes, [liked, item.likes]);
  const saveCount   = useMemo(() => (item.saves ?? 2) + (saved ? 1 : 0), [saved, item.saves]);
  const isLong      = useMemo(() => item.description.length > MAX_DESC, [item.description]);
  const displayDesc = useMemo(
    () => showFullDesc ? item.description : item.description.slice(0, MAX_DESC),
    [showFullDesc, item.description]
  );

  const handleAvatarPress = useCallback(() => onAvatarPress(item), [onAvatarPress, item]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={[styles.card, { height: screenH }]}>
      {/* Gradient background always visible — acts as placeholder behind video */}
      <LinearGradient
        colors={item.gradColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Video (native only, only when no error) ───────────────── */}
      {!videoError && Platform.OS !== "web" && (
        <Video
          ref={videoRef}
          source={{ uri: item.videoUri }}
          style={[StyleSheet.absoluteFill, !videoReady && { opacity: 0 }]}
          resizeMode={ResizeMode.COVER}
          isLooping
          shouldPlay={false}
          isMuted={false}
          volume={1.0}
          onError={() => { setVideoError(true); setVideoReady(false); }}
          onReadyForDisplay={() => setVideoReady(true)}
          onLoad={() => setVideoReady(true)}
        />
      )}

      {/* Buffering spinner — only while active and video not yet ready on native */}
      {isActive && !videoReady && !videoError && Platform.OS !== "web" && (
        <View style={styles.bufferWrap} pointerEvents="none">
          <ActivityIndicator size="small" color="rgba(255,255,255,0.7)" />
        </View>
      )}

      {/* Dark bottom overlay — pointer-events none so taps pass through */}
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.15)", "rgba(0,0,0,0.72)"]}
        locations={[0.35, 0.6, 1]}
        style={[StyleSheet.absoluteFill, { pointerEvents: "none" } as object]}
      />

      {/* ── Right-side action buttons ─────────────────────────────── */}
      <View style={[styles.actions, { bottom: tabBarH + 90 }]}>
        <Pressable style={styles.actionBtn} onPress={() => setLiked((v) => !v)} hitSlop={6}>
          <View style={styles.actionCircle}>
            <Feather name="heart" size={22} color={liked ? "#FF4D6D" : "#FFFFFF"} />
          </View>
          <Text style={styles.actionCount}>{fmtCount(likeCount)}</Text>
        </Pressable>

        <Pressable style={styles.actionBtn} onPress={onCommentPress} hitSlop={6}>
          <View style={styles.actionCircle}>
            <Feather name="message-circle" size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.actionCount}>{fmtCount(item.comments)}</Text>
        </Pressable>

        <Pressable style={styles.actionBtn} hitSlop={6}>
          <View style={styles.actionCircle}>
            <Feather name="corner-up-right" size={21} color="#FFFFFF" />
          </View>
          <Text style={styles.actionCount}>{fmtCount(item.shares)}</Text>
        </Pressable>

        <Pressable style={styles.actionBtn} onPress={() => setSaved((v) => !v)} hitSlop={6}>
          <View style={styles.actionCircle}>
            <Feather name="bookmark" size={21} color={saved ? "#8B7AFF" : "#FFFFFF"} />
          </View>
          <Text style={styles.actionCount}>{fmtCount(saveCount)}</Text>
        </Pressable>
      </View>

      {/* ── Bottom info area ──────────────────────────────────────── */}
      <View style={[styles.bottomInfo, { paddingBottom: tabBarH + 14 }]}>
        <View style={[styles.swipeHint, { pointerEvents: "none" } as object]}>
          <Feather name="chevron-up" size={22} color="rgba(255,255,255,0.5)" />
        </View>

        {/* User row */}
        <Pressable style={styles.userRow} onPress={handleAvatarPress}>
          <View style={styles.avatarOuter}>
            <LinearGradient
              colors={item.user.avatarGrad}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{item.user.initials}</Text>
            </LinearGradient>
            <View style={styles.avatarPlus}>
              <Text style={styles.avatarPlusText}>+</Text>
            </View>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName}>{item.user.name}</Text>
            <Text style={styles.userTitle}>{item.user.title}</Text>
          </View>

          <Pressable
            style={[styles.followBtn, followed && styles.followBtnActive]}
            onPress={() => setFollowed((v) => !v)}
            hitSlop={4}
          >
            <Feather name="user-check" size={12} color={followed ? "#8B7AFF" : "rgba(255,255,255,0.8)"} />
            <Text style={[styles.followText, followed && styles.followTextActive]}>
              {followed ? "Following" : "Follow"}
            </Text>
          </Pressable>
        </Pressable>

        {/* Description */}
        <Pressable
          onPress={() => setShowFullDesc((v) => !v)}
          style={({ pressed }) => pressed ? { opacity: 0.85 } : undefined}
        >
          <Text style={styles.description}>
            {displayDesc}
            {isLong && !showFullDesc && (
              <Text style={styles.seeMore}> ... See more</Text>
            )}
          </Text>
        </Pressable>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
      </View>
    </View>
  );
}

// Memo comparator: only re-render when isActive, screenH, tabBarH, or item.id changes.
// Callbacks are intentionally excluded — they use stable setState refs and the item
// is static data, so stale closures are safe and excluding them prevents all cards
// from re-rendering on every swipe (the #1 feed performance issue).
const VideoCard = memo(VideoCardInner, (prev, next) => {
  return (
    prev.isActive === next.isActive &&
    prev.screenH  === next.screenH  &&
    prev.tabBarH  === next.tabBarH  &&
    prev.item.id  === next.item.id
  );
});

export default VideoCard;

const styles = StyleSheet.create({
  card: { width: "100%", backgroundColor: "#050816" },

  actions: {
    position: "absolute",
    right: 12,
    gap: 18,
    alignItems: "center",
  },
  actionBtn: { alignItems: "center", gap: 5 },
  actionCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(0,0,0,0.38)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  actionCount: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  bottomInfo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 66,
    paddingHorizontal: 14,
    gap: 9,
  },

  swipeHint: { alignItems: "center", marginBottom: -4 },

  userRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatarOuter: { position: "relative" },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  avatarText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  avatarPlus: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#5334FE",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.4)",
  },
  avatarPlusText: {
    color: "#FFF",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    lineHeight: 16,
  },

  userInfo: { flex: 1, gap: 2 },
  userName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  userTitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
  },

  followBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  followBtnActive: {
    backgroundColor: "rgba(83,52,254,0.2)",
    borderColor: "rgba(139,122,255,0.4)",
  },
  followText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.85)",
  },
  followTextActive: { color: "#8B7AFF" },

  description: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 18,
  },
  seeMore: {
    color: "rgba(255,255,255,0.5)",
    fontFamily: "Inter_500Medium",
  },

  progressTrack: {
    height: 2,
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 1,
    overflow: "hidden",
    marginTop: 2,
  },
  progressFill: {
    height: 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 1,
  },
  bufferWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
});
