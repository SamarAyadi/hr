import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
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
const MY_ID = "me";

type Message = {
  id: string;
  senderId: string;
  text?: string;
  type: "text" | "voice";
  timestamp: string;
  duration?: number;
};

const INITIAL_MESSAGES: Message[] = [
  { id: "m1", senderId: "other", type: "text", text: "Hi Amel! I came across your WorkShot profile.", timestamp: "09:17 AM" },
  { id: "m2", senderId: MY_ID, type: "text", text: "Hello Youssef! Nice to hear from you.", timestamp: "09:18 AM" },
  { id: "m3", senderId: "other", type: "voice", timestamp: "09:45 AM", duration: 28 },
  { id: "m4", senderId: "other", type: "text", text: "Your UX portfolio is really impressive!", timestamp: "09:55 AM" },
  { id: "m5", senderId: MY_ID, type: "text", text: "Thank you so much!\nI'd love to discuss any potential opportunities.", timestamp: "09:55 AM" },
  { id: "m6", senderId: MY_ID, type: "text", text: "Feel free to send me the details.", timestamp: "09:56 AM" },
  { id: "m7", senderId: "other", type: "text", text: "Perfect, I'll send over the job brief shortly. Looking forward to connecting!", timestamp: "09:57 AM" },
];

function Waveform() {
  const bars = [4, 8, 14, 10, 18, 12, 20, 14, 10, 18, 8, 14, 10, 6, 12, 16, 10, 14, 8, 12];
  return (
    <View style={wave.container}>
      {bars.map((h, i) => (
        <View
          key={i}
          style={[
            wave.bar,
            { height: h, opacity: i < 10 ? 1 : 0.4 },
          ]}
        />
      ))}
    </View>
  );
}

const wave = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    height: 24,
  },
  bar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: "#FFFFFF",
  },
});

function VoiceBubble({ isMe }: { isMe: boolean }) {
  const [playing, setPlaying] = useState(false);

  return (
    <View style={[bubble.voiceWrap, isMe && bubble.voiceWrapMe]}>
      <Pressable onPress={() => setPlaying((p) => !p)} style={bubble.playBtn}>
        <LinearGradient colors={BRAND} style={bubble.playGrad}>
          <Feather name={playing ? "pause" : "play"} size={15} color="#FFFFFF" />
        </LinearGradient>
      </Pressable>
      <Waveform />
      <Text style={bubble.voiceDuration}>0:28</Text>
    </View>
  );
}

const bubble = StyleSheet.create({
  voiceWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    maxWidth: 240,
    alignSelf: "flex-start",
  },
  voiceWrapMe: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(83,52,254,0.2)",
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 4,
  },
  playBtn: {
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
    borderRadius: 18,
  },
  playGrad: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  voiceDuration: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.55)",
  },
});

function MessageItem({ msg }: { msg: Message }) {
  const isMe = msg.senderId === MY_ID;

  if (msg.type === "voice") {
    return (
      <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowOther]}>
        <VoiceBubble isMe={isMe} />
        <Text style={[styles.timestamp, isMe ? styles.timestampMe : styles.timestampOther]}>
          {msg.timestamp}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowOther]}>
      {isMe ? (
        <View style={styles.sentShadow}>
          <LinearGradient
            colors={BRAND}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.sentBubble}
          >
            <Text style={styles.sentText}>{msg.text}</Text>
          </LinearGradient>
        </View>
      ) : (
        <View style={styles.recvBubble}>
          <Text style={styles.recvText}>{msg.text}</Text>
        </View>
      )}
      <Text style={[styles.timestamp, isMe ? styles.timestampMe : styles.timestampOther]}>
        {msg.timestamp}
      </Text>
    </View>
  );
}

function DayDivider({ label }: { label: string }) {
  return (
    <View style={styles.dayDivider}>
      <View style={styles.dayLine} />
      <Text style={styles.dayLabel}>{label}</Text>
      <View style={styles.dayLine} />
    </View>
  );
}

export default function ChatConversationScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; name: string; initials: string; g0: string; g1: string; online: string }>();
  const listRef = useRef<FlatList>(null);

  const topPad = Platform.OS === "web" ? 52 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  const name = params.name ?? "Youssef Ben Ali";
  const initials = params.initials ?? "YB";
  const gradient: [string, string] = [params.g0 ?? "#5334FE", params.g1 ?? "#F530FF"];
  const isOnline = params.online !== "0";

  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");

  const sendMessage = () => {
    const text = inputText.trim();
    if (!text) return;
    const newMsg: Message = {
      id: `m${Date.now()}`,
      senderId: MY_ID,
      type: "text",
      text,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  useEffect(() => {
    const timer = setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 200);
    return () => clearTimeout(timer);
  }, []);

  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const showDivider = index === 0;
    return (
      <>
        {showDivider && <DayDivider label="Today" />}
        <MessageItem msg={item} />
      </>
    );
  };

  return (
    <View style={[styles.root, { paddingTop: topPad }]}>
      {/* Background gradient */}
      <LinearGradient
        colors={["#0E0C30", "#0A0F2E", "#0D0B2A"]}
        style={StyleSheet.absoluteFill}
      />
      {/* Subtle decorative circles */}
      <View style={[styles.bgCircle, { top: 80, right: -60, width: 180, height: 180, opacity: 0.06 }]} />
      <View style={[styles.bgCircle, { bottom: 200, left: -80, width: 220, height: 220, opacity: 0.05 }]} />

      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.iconBtn}>
            <Feather name="chevron-left" size={22} color="rgba(255,255,255,0.85)" />
          </Pressable>

          <Pressable style={styles.headerCenter}>
            <LinearGradient colors={gradient} style={styles.headerAvatar}>
              <Text style={styles.headerAvatarText}>{initials}</Text>
            </LinearGradient>
            <View style={styles.headerInfo}>
              <Text style={styles.headerName} numberOfLines={1}>{name}</Text>
              <View style={styles.headerStatusRow}>
                <View style={[styles.statusDot, { backgroundColor: isOnline ? "#22C55E" : "#6B7280" }]} />
                <Text style={styles.headerStatus}>{isOnline ? "Active" : "Offline"}</Text>
              </View>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            <Pressable style={styles.iconBtn}>
              <Feather name="phone" size={18} color="rgba(255,255,255,0.85)" />
            </Pressable>
            <Pressable style={styles.iconBtn}>
              <Feather name="more-vertical" size={18} color="rgba(255,255,255,0.85)" />
            </Pressable>
          </View>
        </View>

        <View style={styles.dividerLine} />

        {/* Messages */}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onLayout={() => listRef.current?.scrollToEnd({ animated: false })}
        />

        {/* Input bar */}
        <View style={[styles.inputBar, { paddingBottom: botPad + 8 }]}>
          <View style={styles.inputWrap}>
            <Pressable style={styles.micBtn}>
              <Feather name="mic" size={18} color="rgba(255,255,255,0.4)" />
            </Pressable>
            <NativeInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Write your message..."
              placeholderTextColor="rgba(255,255,255,0.3)"
              returnKeyType="send"
              onSubmitEditing={sendMessage}
              blurOnSubmit={false}
              multiline
              testID="chat-input"
            />
            <Pressable
              onPress={sendMessage}
              disabled={!inputText.trim()}
              style={[styles.sendBtnOuter, !inputText.trim() && { opacity: 0.4 }]}
              testID="send-btn"
            >
              <LinearGradient colors={BRAND} style={styles.sendBtn}>
                <Feather name="send" size={16} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  kav: { flex: 1 },

  bgCircle: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "#5334FE",
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerAvatarText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  headerInfo: { flex: 1 },
  headerName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  headerStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 1,
  },
  statusDot: { width: 7, height: 7, borderRadius: 3.5 },
  headerStatus: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#22C55E",
  },
  headerActions: { flexDirection: "row", gap: 4 },
  dividerLine: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
    marginHorizontal: 0,
  },

  /* Messages */
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 4,
  },

  msgRow: {
    marginVertical: 4,
  },
  msgRowMe: { alignItems: "flex-end" },
  msgRowOther: { alignItems: "flex-start" },

  /* Sent bubble */
  sentShadow: {
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
    borderRadius: 18,
    borderBottomRightRadius: 4,
  },
  sentBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    maxWidth: 270,
  },
  sentText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#FFFFFF",
    lineHeight: 20,
  },

  /* Received bubble */
  recvBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    maxWidth: 270,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  recvText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#FFFFFF",
    lineHeight: 20,
  },

  timestamp: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.35)",
    marginTop: 4,
  },
  timestampMe: { textAlign: "right" },
  timestampOther: { textAlign: "left" },

  /* Day divider */
  dayDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 16,
  },
  dayLine: { flex: 1, height: 1, backgroundColor: "rgba(255,255,255,0.08)" },
  dayLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.3)",
  },

  /* Input bar */
  inputBar: {
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(13,11,42,0.95)",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.09)",
    minHeight: 52,
  },
  micBtn: {
    width: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#FFFFFF",
    maxHeight: 100,
    paddingVertical: 4,
  },
  sendBtnOuter: {
    shadowColor: "#5334FE",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
    borderRadius: 22,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
});
