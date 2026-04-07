import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const MOCK_COMMENTS = [
  {
    id: "1",
    user: "Mariem Trabelsi",
    initials: "MT",
    grad: ["#5334FE", "#7B5FFF"] as [string, string],
    text: "That's a fantastic new app feature. You and your team did an excellent job of incorporating user testing feedback.",
    time: "14 min",
    likes: 4,
  },
  {
    id: "2",
    user: "Nour Jaziri",
    initials: "NJ",
    grad: ["#0D6832", "#22C55E"] as [string, string],
    text: "Really impressive work! The design is clean and intuitive. Would love to connect.",
    time: "1w",
    likes: 2,
  },
  {
    id: "3",
    user: "Ahmed Gharbi",
    initials: "AG",
    grad: ["#0A3060", "#1B5E9E"] as [string, string],
    text: "Great content! This is exactly the kind of portfolio work companies are looking for.",
    time: "2w",
    likes: 2,
  },
  {
    id: "4",
    user: "Sami Chaabane",
    initials: "SC",
    grad: ["#A020F0", "#E040FB"] as [string, string],
    text: "Absolutely love the attention to detail. Looking forward to more content!",
    time: "3w",
    likes: 7,
  },
];

type Comment = (typeof MOCK_COMMENTS)[0];

export default function CommentsSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(650)).current;
  const [text, setText] = useState("");
  const [comments, setComments] = useState(MOCK_COMMENTS);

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
        toValue: 650,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleSend = () => {
    if (!text.trim()) return;
    setComments((prev) => [
      {
        id: String(Date.now()),
        user: "You",
        initials: "Y",
        grad: ["#5334FE", "#F530FF"] as [string, string],
        text: text.trim(),
        time: "now",
        likes: 0,
      },
      ...prev,
    ]);
    setText("");
  };

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={c.row}>
      <LinearGradient
        colors={item.grad}
        style={c.avatar}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={c.avatarText}>{item.initials}</Text>
      </LinearGradient>
      <View style={c.body}>
        <View style={c.nameRow}>
          <Text style={c.userName}>{item.user}</Text>
          <Pressable hitSlop={8} style={c.moreBtn}>
            <Feather name="more-horizontal" size={16} color="#BDBDBD" />
          </Pressable>
        </View>
        <Text style={c.commentText}>{item.text}</Text>
        <View style={c.meta}>
          <Text style={c.time}>{item.time}</Text>
          <Pressable style={c.likeRow} hitSlop={6}>
            <Feather name="heart" size={12} color="#BDBDBD" />
            <Text style={c.likeCount}>{item.likes}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={s.backdrop} onPress={onClose} />

      <Animated.View style={[s.sheet, { transform: [{ translateY }] }]}>
        {/* Handle + Header */}
        <View style={s.sheetHeader}>
          <View style={s.handle} />
          <View style={s.headerRow}>
            <Text style={s.commentCount}>{comments.length} Comments</Text>
            <Text style={s.sheetTitle}>Comments</Text>
          </View>
        </View>

        {/* Separator */}
        <View style={s.sep} />

        {/* Comments list */}
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          renderItem={renderComment}
          contentContainerStyle={c.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: 380 }}
        />

        {/* Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          <View
            style={[
              s.inputBar,
              { paddingBottom: Math.max(insets.bottom + 8, 20) },
            ]}
          >
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="Add Comment ..."
                placeholderTextColor="#BDBDBD"
                value={text}
                onChangeText={setText}
                onSubmitEditing={handleSend}
                returnKeyType="send"
              />
            </View>
            <View style={s.inputActions}>
              <Pressable hitSlop={8}>
                <Feather name="smile" size={20} color="#9E9E9E" />
              </Pressable>
              <Pressable hitSlop={8}>
                <Feather name="image" size={20} color="#9E9E9E" />
              </Pressable>
              <Pressable onPress={handleSend} hitSlop={8}>
                <View
                  style={[
                    s.sendBtn,
                    text
                      ? { backgroundColor: "#5334FE" }
                      : { backgroundColor: "#E0E0E0" },
                  ]}
                >
                  <Feather name="send" size={14} color="#FFFFFF" />
                </View>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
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
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  sheetHeader: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E0E0E0",
    marginBottom: 14,
  },
  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  commentCount: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#9E9E9E",
  },
  sheetTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#1A1535",
  },
  sep: {
    height: 1,
    backgroundColor: "#F0F0F5",
    marginHorizontal: 0,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F5",
    backgroundColor: "#FFFFFF",
  },
  inputWrap: {
    flex: 1,
    backgroundColor: "#F5F5F8",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#EAEAF2",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  input: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#1A1535",
  },
  inputActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sendBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});

const c = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingVertical: 16, gap: 20 },
  row: { flexDirection: "row", gap: 12 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#FFFFFF" },
  body: { flex: 1, gap: 5 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  userName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#1A1535",
  },
  moreBtn: { padding: 2 },
  commentText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#4A4A6A",
    lineHeight: 19,
  },
  meta: { flexDirection: "row", alignItems: "center", gap: 14 },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "#BDBDBD",
  },
  likeRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  likeCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "#BDBDBD",
  },
});
