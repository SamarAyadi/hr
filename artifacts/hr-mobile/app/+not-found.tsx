import { LinearGradient } from "expo-linear-gradient";
import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BRAND: [string, string] = ["#5334FE", "#F530FF"];

export default function NotFoundScreen() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <Stack.Screen options={{ title: "Not Found" }} />
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <LinearGradient
          colors={["#F0EEFF", "#FFFFFF"]}
          style={StyleSheet.absoluteFill}
        />

        <LinearGradient
          colors={BRAND}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.badge}
        >
          <Text style={styles.badgeText}>404</Text>
        </LinearGradient>

        <Text style={styles.title}>Page not found</Text>
        <Text style={styles.subtitle}>
          The screen you're looking for doesn't exist or has been moved.
        </Text>

        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Go to home</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  badge: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  badgeText: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#FFF",
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#1A1535",
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "#7A7A9A",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },
  link: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 30,
    backgroundColor: "#5334FE",
  },
  linkText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFF",
  },
});
