import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewabilityConfig,
  ViewToken,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CommentsSheet from "@/components/CommentsSheet";
import FiltersSheet from "@/components/FiltersSheet";
import ProfilePreviewSheet, { WorkshotUser } from "@/components/ProfilePreviewSheet";
import VideoCard, { WorkshotItem } from "@/components/VideoCard";

const TAB_BAR_H = Platform.OS === "web" ? 84 : 60;

type FeedTab = "Profile" | "All" | "Jobs";

const FEED_DATA: WorkshotItem[] = [
  {
    id: "1",
    videoUri: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    gradColors: ["#0A0620", "#2D1B6B"],
    user: {
      id: "u1",
      name: "Youssef Ben Ali",
      initials: "YB",
      avatarGrad: ["#5334FE", "#7B5FFF"],
      title: "Senior Product Designer",
      location: "Tunis, Tunisia",
      followers: "5.2k",
      experience: "6 years",
      education: "Bachelor's",
      age: "28 years",
      available: true,
    },
    description: "Transforming complex ideas into beautiful, intuitive product experiences. 6 years shipping at scale.",
    tags: ["Product Design", "Figma", "UX Research"],
    likes: 24000,
    comments: 180,
    shares: 30,
    saves: 2,
  },
  {
    id: "2",
    videoUri: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    gradColors: ["#0A1F3A", "#0D3D6B"],
    user: {
      id: "u2",
      name: "Mariem Trabelsi",
      initials: "MT",
      avatarGrad: ["#0A3060", "#1A72C4"],
      title: "Frontend Engineer · React Native",
      location: "Sousse, Tunisia",
      followers: "3.1k",
      experience: "4 years",
      education: "Master's",
      age: "26 years",
      available: true,
    },
    description: "Building pixel-perfect mobile experiences with React Native and TypeScript. Open to new roles.",
    tags: ["React Native", "TypeScript", "Expo"],
    likes: 9200,
    comments: 89,
    shares: 31,
    saves: 8,
  },
  {
    id: "3",
    videoUri: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    gradColors: ["#1A0A2E", "#5D1B8A"],
    user: {
      id: "u3",
      name: "Ahmed Gharbi",
      initials: "AG",
      avatarGrad: ["#A020F0", "#E040FB"],
      title: "Brand Strategist · Creative Director",
      location: "Sfax, Tunisia",
      followers: "8.7k",
      experience: "9 years",
      education: "Bachelor's",
      age: "33 years",
      available: false,
    },
    description: "Helping startups find their voice. From brand identity to full campaign execution.",
    tags: ["Branding", "Creative Direction", "Strategy"],
    likes: 18500,
    comments: 204,
    shares: 88,
    saves: 41,
  },
  {
    id: "4",
    videoUri: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    gradColors: ["#0A2010", "#1B5E34"],
    user: {
      id: "u4",
      name: "Nour Jaziri",
      initials: "NJ",
      avatarGrad: ["#0D6832", "#22C55E"],
      title: "Data Scientist · ML Engineer",
      location: "Monastir, Tunisia",
      followers: "2.8k",
      experience: "5 years",
      education: "PhD",
      age: "30 years",
      available: true,
    },
    description: "Turning messy data into clear decisions. Specialising in NLP and recommendation systems.",
    tags: ["Python", "ML", "NLP", "LLMs"],
    likes: 7400,
    comments: 56,
    shares: 22,
    saves: 14,
  },
  {
    id: "5",
    videoUri: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    gradColors: ["#1A0A0A", "#6B1B1B"],
    user: {
      id: "u5",
      name: "Sami Chaabane",
      initials: "SC",
      avatarGrad: ["#8B0000", "#FF4D4D"],
      title: "DevOps Engineer · Platform Lead",
      location: "Bizerte, Tunisia",
      followers: "4.4k",
      experience: "7 years",
      education: "Bachelor's",
      age: "31 years",
      available: false,
    },
    description: "Scaling infrastructure for millions of users. Kubernetes, Terraform, and zero-downtime deploys.",
    tags: ["Kubernetes", "AWS", "Terraform", "CI/CD"],
    likes: 12300,
    comments: 112,
    shares: 60,
    saves: 22,
  },
];

export default function FeedScreen() {
  const { height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [activeIndex, setActiveIndex] = useState(0);
  const [feedTab, setFeedTab] = useState<FeedTab>("All");

  const viewabilityConfig = useRef<ViewabilityConfig>({
    itemVisiblePercentThreshold: 60,
    minimumViewTime: 80,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
    []
  );

  const [profileUser, setProfileUser] = useState<WorkshotUser | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Stable callbacks — no deps on item/index so they never change reference.
  // VideoCard's memo comparator ignores these, so this is purely defensive.
  const handleAvatarPress = useCallback((item: WorkshotItem) => {
    setProfileUser({
      id: item.user.id,
      name: item.user.name,
      initials: item.user.initials,
      gradColors: item.user.avatarGrad,
      title: item.user.title,
      location: item.user.location,
      followers: item.user.followers,
      experience: item.user.experience,
      education: item.user.education,
      age: item.user.age,
      available: item.user.available,
    });
  }, []);

  const handleCommentPress = useCallback(() => setShowComments(true), []);

  const renderItem = useCallback(
    ({ item, index }: { item: WorkshotItem; index: number }) => (
      <VideoCard
        item={item}
        isActive={index === activeIndex}
        screenH={screenH}
        tabBarH={TAB_BAR_H}
        onAvatarPress={handleAvatarPress}
        onCommentPress={handleCommentPress}
      />
    ),
    [activeIndex, screenH, handleAvatarPress, handleCommentPress]
  );

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: screenH,
      offset: screenH * index,
      index,
    }),
    [screenH]
  );

  const keyExtractor = useCallback((item: WorkshotItem) => item.id, []);

  const topPad = Platform.OS === "web" ? 16 : insets.top + 2;

  return (
    <View style={styles.root}>
      {/* ── Full-screen paging FlatList ──────────────────────────── */}
      <FlatList
        data={FEED_DATA}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        pagingEnabled
        snapToInterval={screenH}
        snapToAlignment="start"
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        getItemLayout={getItemLayout}
        removeClippedSubviews={Platform.OS !== "web"}
        windowSize={3}
        maxToRenderPerBatch={2}
        initialNumToRender={1}
        style={styles.list}
      />

      {/* ── Floating top bar ─────────────────────────────────────── */}
      <View
        style={[styles.topBar, { paddingTop: topPad, pointerEvents: "box-none" }]}
      >
        {/* Left icons: Bell + Search */}
        <View style={[styles.topLeft, { pointerEvents: "box-none" } as any]}>
          <Pressable
            style={styles.topIconBtn}
            hitSlop={8}
            onPress={() => router.push("/notifications")}
          >
            <Feather name="bell" size={20} color="#FFFFFF" />
            <View style={styles.notifDot} />
          </Pressable>
          <Pressable style={styles.topIconBtn} hitSlop={8}>
            <Feather name="search" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Centre: tab switcher */}
        <View style={[styles.tabRow, { pointerEvents: "box-none" } as any]}>
          {(["Profile", "All", "Jobs"] as FeedTab[]).map((t, i) => (
            <React.Fragment key={t}>
              {i > 0 && (
                <Text style={styles.tabSep}>|</Text>
              )}
              <Pressable onPress={() => setFeedTab(t)} hitSlop={6}>
                <Text style={[styles.tabLabel, feedTab === t && styles.tabLabelActive]}>
                  {t === "Jobs" ? "Jops" : t}
                </Text>
                {feedTab === t && <View style={styles.tabUnderline} />}
              </Pressable>
            </React.Fragment>
          ))}
        </View>

        {/* Right: filter */}
        <Pressable
          style={styles.topIconBtn}
          onPress={() => setShowFilters(true)}
          hitSlop={8}
        >
          <LinearGradient
            colors={["#5334FE", "#F530FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.filterGrad}
          >
            <Feather name="sliders" size={15} color="#FFFFFF" />
          </LinearGradient>
        </Pressable>
      </View>

      {/* ── Modals ───────────────────────────────────────────────── */}
      <ProfilePreviewSheet
        visible={profileUser !== null}
        user={profileUser}
        onClose={() => setProfileUser(null)}
        onViewProfile={() => {
          const uid = profileUser?.id ?? "1";
          setProfileUser(null);
          router.push(`/candidate/${uid}`);
        }}
      />

      <CommentsSheet
        visible={showComments}
        onClose={() => setShowComments(false)}
      />

      <FiltersSheet
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(_filters) => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050816" },
  list: { flex: 1 },

  /* Top bar */
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 10,
    zIndex: 20,
  },

  /* Left group */
  topLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  topIconBtn: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notifDot: {
    position: "absolute",
    top: 6,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#FF4D6D",
    borderWidth: 1.5,
    borderColor: "transparent",
  },

  /* Tab row */
  tabRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tabSep: {
    fontSize: 14,
    color: "rgba(255,255,255,0.35)",
    fontFamily: "Inter_400Regular",
  },
  tabLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.55)",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  tabLabelActive: {
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  tabUnderline: {
    height: 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 1,
    marginTop: 2,
  },

  /* Filter button */
  filterGrad: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
});
