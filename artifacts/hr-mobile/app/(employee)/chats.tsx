import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import NativeInput from "@/components/NativeInput";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BG = "#0A0F2E";
const BRAND: [string, string] = ["#5334FE", "#F530FF"];

type Conversation = {
  id: string;
  name: string;
  lastMsg: string;
  time: string;
  unread: number;
  gradient: [string, string];
  initials: string;
  online?: boolean;
};

const CONVERSATIONS: Conversation[] = [
  { id: "1", name: "Alfonso Schieffer", initials: "AS", lastMsg: "The text in an example...", time: "15 min", unread: 1, gradient: ["#5334FE", "#7B5FFF"], online: true },
  { id: "2", name: "Affranr Lubin", initials: "AL", lastMsg: "The text in an example...", time: "16 min", unread: 2, gradient: ["#FF6B6B", "#FF8E53"], online: true },
  { id: "3", name: "Justin Levin", initials: "JL", lastMsg: "The text in an example...", time: "16 min", unread: 0, gradient: ["#11998E", "#38EF7D"] },
  { id: "4", name: "Ryan Carder", initials: "RC", lastMsg: "The text in an example...", time: "13 min", unread: 0, gradient: ["#FC5C7D", "#6A3093"] },
  { id: "5", name: "Martin Schieffer", initials: "MS", lastMsg: "The text in an example...", time: "15 min", unread: 0, gradient: ["#F530FF", "#9B59B6"] },
  { id: "6", name: "Ahmad Carder", initials: "AC", lastMsg: "The text in an example...", time: "18 min", unread: 0, gradient: ["#0052D4", "#4364F7"] },
  { id: "7", name: "Chance Mango", initials: "CM", lastMsg: "The text in an example...", time: "19 min", unread: 0, gradient: ["#F7971E", "#FFD200"] },
  { id: "8", name: "Mark Martinez", initials: "MM", lastMsg: "Awesome, thanks for letting me know!", time: "1 hr", unread: 0, gradient: ["#667eea", "#764ba2"] },
];

const ChatSeparator = () => <View style={styles.separator} />;

const keyExtractor = (item: Conversation) => item.id;

export default function ChatsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 84 : insets.bottom + 56;

  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => CONVERSATIONS.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase())
    ),
    [search]
  );

  const renderItem = useCallback(({ item }: { item: Conversation }) => (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/chat-conversation",
          params: { id: item.id, name: item.name, initials: item.initials, g0: item.gradient[0], g1: item.gradient[1], online: item.online ? "1" : "0" },
        })
      }
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.75 }]}
      testID={`chat-row-${item.id}`}
    >
      {/* Avatar */}
      <View style={styles.avatarWrap}>
        <LinearGradient colors={item.gradient} style={styles.avatar}>
          <Text style={styles.avatarInitial}>{item.initials}</Text>
        </LinearGradient>
        {item.online && <View style={styles.onlineDot} />}
      </View>

      {/* Text */}
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={styles.rowName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.rowTime}>{item.time}</Text>
        </View>
        <View style={styles.rowBottom}>
          <Text style={styles.rowMsg} numberOfLines={1}>{item.lastMsg}</Text>
          {item.unread > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  ), []);

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      <LinearGradient colors={["#0D0B2A", BG]} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Feather name="chevron-left" size={22} color="rgba(255,255,255,0.8)" />
        </Pressable>
        <Text style={styles.title}>Chats</Text>
        <Pressable style={styles.iconBtn}>
          <Feather name="edit" size={19} color="rgba(255,255,255,0.8)" />
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Feather name="search" size={16} color="rgba(255,255,255,0.35)" style={styles.searchIcon} />
        <NativeInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search"
          placeholderTextColor="rgba(255,255,255,0.35)"
          returnKeyType="search"
          testID="chat-search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <Feather name="x-circle" size={16} color="rgba(255,255,255,0.35)" />
          </Pressable>
        )}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: botPad, paddingTop: 4 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={ChatSeparator}
        removeClippedSubviews={Platform.OS !== "web"}
        windowSize={5}
        maxToRenderPerBatch={4}
        initialNumToRender={8}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    gap: 10,
  },
  searchIcon: { marginRight: 0 },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#FFFFFF",
    height: "100%",
  },

  separator: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginLeft: 78,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: BG,
  },

  rowBody: { flex: 1 },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  rowName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
    flex: 1,
    marginRight: 8,
  },
  rowTime: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.4)",
  },
  rowBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowMsg: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.45)",
    flex: 1,
    marginRight: 8,
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#5334FE",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
});
