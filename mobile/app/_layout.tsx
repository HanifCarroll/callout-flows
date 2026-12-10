import React, { useEffect, useRef } from "react";
import { LogBox, Platform, Settings } from "react-native";
import { Stack, useRootNavigationState, useRouter, type Href } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DispatchProvider } from "../src/state/dispatchStore";

LogBox.ignoreAllLogs();

function InitialRouteBridge() {
  const router = useRouter();
  const rootNavState = useRootNavigationState();
  const appliedRef = useRef(false);

  useEffect(() => {
    if (Platform.OS !== "ios" || appliedRef.current || !rootNavState?.key) return;
    const raw = Settings.get("CALLOUT_ROUTE");
    if (typeof raw === "string" && raw.startsWith("/")) {
      appliedRef.current = true;
      router.replace(raw as Href);
    }
  }, [rootNavState?.key, router]);

  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DispatchProvider>
        <StatusBar style="dark" />
        <InitialRouteBridge />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Platform.OS === "ios" ? "#F2F2F7" : "#F4F6F8" } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="job/[id]" />
          <Stack.Screen name="on-site" />
          <Stack.Screen name="photos" />
          <Stack.Screen name="signature" />
          <Stack.Screen name="signed-off" />
          <Stack.Screen name="flag-issue" />
          <Stack.Screen
            name="reschedule"
            options={{
              presentation: Platform.OS === "ios" ? "modal" : "transparentModal",
              animation: "slide_from_bottom",
            }}
          />
        </Stack>
      </DispatchProvider>
    </SafeAreaProvider>
  );
}
