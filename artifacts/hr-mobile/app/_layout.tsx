import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useRef } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CompareProvider } from "@/context/CompareContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "@/i18n";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Watches auth state and redirects to /login whenever the session is cleared.
 * Must be a child of <AuthProvider> so useAuth() is available.
 */
function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      wasAuthenticated.current = true;
    } else if (wasAuthenticated.current) {
      // Session was cleared — navigate to login
      wasAuthenticated.current = false;
      router.replace("/(auth)/login");
    }
  }, [isAuthenticated, isLoading]);

  return <>{children}</>;
}

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
      <Stack.Screen name="index" />
      {/* Onboarding group */}
      <Stack.Screen name="(onboarding)/onboarding" options={{ gestureEnabled: false }} />
      {/* Auth group — login & success block back-swipe (no stack to return to) */}
      <Stack.Screen name="(auth)/login" options={{ gestureEnabled: false }} />
      <Stack.Screen name="(auth)/signup" />
      <Stack.Screen name="(auth)/forgot-password" />
      <Stack.Screen name="(auth)/otp-verification" />
      <Stack.Screen name="(auth)/auth-success" options={{ gestureEnabled: false }} />
      {/* Profile editing */}
      <Stack.Screen name="edit-profile" options={{ animation: "slide_from_bottom" }} />
      <Stack.Screen name="add-experience" options={{ animation: "slide_from_bottom" }} />
      <Stack.Screen name="add-education" options={{ animation: "slide_from_bottom" }} />
      <Stack.Screen name="add-skill" options={{ animation: "slide_from_bottom" }} />
      {/* Shared screens */}
      <Stack.Screen name="chat-conversation" />
      <Stack.Screen name="profile-setup" />
      {/* Main role groups */}
      <Stack.Screen name="(employee)" />
      <Stack.Screen name="(company)" />
      {/* Create flow */}
      <Stack.Screen name="create" options={{ animation: "slide_from_bottom", presentation: "fullScreenModal" }} />
      {/* Dev / utility */}
      <Stack.Screen name="dev-preview" options={{ animation: "slide_from_bottom" }} />
      {/* Secondary screens */}
      <Stack.Screen name="settings" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="saved" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="interview" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="notifications" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="candidate" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="comparison" options={{ animation: "slide_from_right" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <LanguageProvider>
          <ThemeProvider>
            <QueryClientProvider client={queryClient}>
              <GestureHandlerRootView style={{ flex: 1 }}>
                <KeyboardProvider>
                  <AuthProvider>
                    <AuthGuard>
                      <CompareProvider>
                        <RootLayoutNav />
                      </CompareProvider>
                    </AuthGuard>
                  </AuthProvider>
                </KeyboardProvider>
              </GestureHandlerRootView>
            </QueryClientProvider>
          </ThemeProvider>
        </LanguageProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
