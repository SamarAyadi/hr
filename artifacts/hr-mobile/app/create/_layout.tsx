import { Stack } from "expo-router";
import { CreateProvider } from "@/context/CreateContext";

export default function CreateLayout() {
  return (
    <CreateProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: "#0A0F2E" },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="camera" options={{ animation: "fade" }} />
        <Stack.Screen name="preview" />
        <Stack.Screen name="edit" />
        <Stack.Screen name="share" />
      </Stack>
    </CreateProvider>
  );
}
