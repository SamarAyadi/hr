import { Stack } from "expo-router";

export default function InterviewLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="[id]" />
      <Stack.Screen name="reschedule" />
    </Stack>
  );
}
