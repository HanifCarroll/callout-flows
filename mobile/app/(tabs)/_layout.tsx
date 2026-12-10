import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { COLORS, IS_IOS } from "../../src/ui/theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.slate950,
        tabBarInactiveTintColor: COLORS.slate500,
        tabBarIconStyle: IS_IOS ? undefined : { width: 64, height: 32 },
        tabBarStyle: IS_IOS
          ? {
              backgroundColor: COLORS.white,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: COLORS.slate200,
              height: 82,
              paddingTop: 6,
            }
          : {
              backgroundColor: COLORS.white,
              borderTopWidth: 1,
              borderTopColor: COLORS.slate200,
              height: 70,
              paddingBottom: 10,
              paddingTop: 6,
              elevation: 8,
            },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Today",
          tabBarIcon: ({ color, focused }) =>
            IS_IOS ? (
              <Ionicons name={focused ? "map" : "map-outline"} size={23} color={typeof color === "string" ? color : COLORS.slate950} />
            ) : (
              <View style={[styles.m3Pill, focused && styles.m3PillActive]}>
                <MaterialIcons name="route" size={22} color={typeof color === "string" ? color : COLORS.slate950} />
              </View>
            ),
        }}
      />
      <Tabs.Screen
        name="crew"
        options={{
          title: "Crew",
          tabBarIcon: ({ color, focused }) =>
            IS_IOS ? (
              <Ionicons name={focused ? "people" : "people-outline"} size={23} color={typeof color === "string" ? color : COLORS.slate950} />
            ) : (
              <View style={[styles.m3Pill, focused && styles.m3PillActive]}>
                <MaterialIcons name="groups" size={22} color={typeof color === "string" ? color : COLORS.slate950} />
              </View>
            ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  m3Pill: {
    width: 56,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  m3PillActive: {
    backgroundColor: Platform.OS === "android" ? COLORS.amber100 : "transparent",
  },
});
