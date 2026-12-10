import React from "react";
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { JobStatus } from "../data/jobs";
import { COLORS, IS_IOS } from "./theme";

export function PlatformHeader({
  title,
  subtitle,
  showBack = true,
  rightSlot,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightSlot?: React.ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (IS_IOS) {
    return (
      <View style={[styles.iosHeader, { paddingTop: insets.top + 6 }]}>
        <View style={styles.iosHeaderLeft}>
          {showBack && (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              hitSlop={10}
              style={styles.iosBackBtn}
            >
              <Ionicons name="chevron-back" size={22} color={COLORS.slate950} />
              <Text style={styles.iosBackLabel}>Back</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.iosHeaderCenter}>
          <Text numberOfLines={1} style={styles.iosHeaderTitle}>
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} style={styles.iosHeaderSub}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View style={styles.iosHeaderRight}>{rightSlot}</View>
      </View>
    );
  }

  // Android Material 3 top app bar: left-aligned bold title + elevation
  return (
    <View style={[styles.androidHeader, { paddingTop: insets.top + 8 }]}>
      <View style={styles.androidHeaderRow}>
        {showBack && (
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            hitSlop={10}
            style={styles.androidBackBtn}
          >
            <MaterialIcons name="arrow-back" size={24} color={COLORS.slate950} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.androidHeaderTitle}>
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} style={styles.androidHeaderSub}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {rightSlot}
      </View>
    </View>
  );
}

export function PlatformCard({
  children,
  style,
  tone = "white",
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  tone?: "white" | "amber" | "teal" | "slate";
}) {
  const bg =
    tone === "amber"
      ? COLORS.amber50
      : tone === "teal"
        ? COLORS.teal50
        : tone === "slate"
          ? COLORS.slate950
          : COLORS.white;
  const borderColor =
    tone === "amber"
      ? "#FCD34D"
      : tone === "teal"
        ? "#99F6E4"
        : tone === "slate"
          ? COLORS.slate800
          : COLORS.slate200;

  return (
    <View
      style={[
        IS_IOS ? styles.iosCard : styles.androidCard,
        { backgroundColor: bg, borderColor },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SegmentedFilter<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
}) {
  if (IS_IOS) {
    return (
      <View style={styles.iosSegmentTrack}>
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              style={[styles.iosSegmentBtn, active && styles.iosSegmentBtnActive]}
            >
              <Text style={[styles.iosSegmentText, active && styles.iosSegmentTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  // Android Material 3 Filter Chips
  return (
    <View style={styles.androidChipRow}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.androidChip, active && styles.androidChipActive]}
          >
            {active && <MaterialIcons name="check" size={15} color={COLORS.slate950} />}
            <Text style={[styles.androidChipText, active && styles.androidChipTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatusBadge({ status, label }: { status: JobStatus; label?: string }) {
  const map: Record<JobStatus, { text: string; bg: string; fg: string }> = {
    en_route: { text: "En Route", bg: COLORS.amber100, fg: "#92400E" },
    on_site: { text: "On Site", bg: COLORS.teal100, fg: "#115E59" },
    delayed: { text: "Delayed", bg: COLORS.red100, fg: "#991B1B" },
    done: { text: "Signed Off", bg: COLORS.green100, fg: "#166534" },
    scheduled: { text: "Scheduled", bg: COLORS.slate100, fg: COLORS.slate600 },
  };
  const cfg = map[status];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.badgeText, { color: cfg.fg }]}>{label ?? cfg.text}</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  icon,
  tone = "slate",
  disabled = false,
  height = 52,
}: {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  tone?: "slate" | "amber" | "teal" | "green";
  disabled?: boolean;
  height?: number;
}) {
  const bg =
    tone === "amber"
      ? COLORS.amber500
      : tone === "teal"
        ? COLORS.teal600
        : tone === "green"
          ? COLORS.green600
          : COLORS.slate950;
  const fg = tone === "amber" ? COLORS.slate950 : COLORS.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryBtn,
        {
          height,
          backgroundColor: disabled ? "#CBD5E1" : bg,
          borderRadius: IS_IOS ? 14 : 26,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      {icon}
      <Text style={[styles.primaryBtnText, { color: disabled ? COLORS.slate600 : fg }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iosHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.slate200,
  },
  iosHeaderLeft: { width: 76, alignItems: "flex-start" },
  iosHeaderCenter: { flex: 1, alignItems: "center" },
  iosHeaderRight: { width: 76, alignItems: "flex-end" },
  iosBackBtn: { flexDirection: "row", alignItems: "center", marginLeft: -4 },
  iosBackLabel: { fontSize: 16, fontWeight: "500", color: COLORS.slate950 },
  iosHeaderTitle: { fontSize: 17, fontWeight: "700", color: COLORS.slate950 },
  iosHeaderSub: { fontSize: 11, fontWeight: "500", color: COLORS.slate500, marginTop: 1 },

  androidHeader: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingBottom: 12,
    elevation: 2,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  androidHeaderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  androidBackBtn: { padding: 4, marginLeft: -4 },
  androidHeaderTitle: { fontSize: 20, fontWeight: "700", color: COLORS.slate950 },
  androidHeaderSub: { fontSize: 12, fontWeight: "500", color: COLORS.slate500, marginTop: 1 },

  iosCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  androidCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    elevation: 2,
  },

  iosSegmentTrack: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    borderRadius: 10,
    padding: 3,
  },
  iosSegmentBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center",
  },
  iosSegmentBtnActive: {
    backgroundColor: COLORS.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  iosSegmentText: { fontSize: 13, fontWeight: "600", color: COLORS.slate600 },
  iosSegmentTextActive: { color: COLORS.slate950, fontWeight: "700" },

  androidChipRow: { flexDirection: "row", gap: 8 },
  androidChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.white,
  },
  androidChipActive: {
    backgroundColor: COLORS.amber100,
    borderColor: COLORS.amber500,
  },
  androidChipText: { fontSize: 13, fontWeight: "600", color: COLORS.slate600 },
  androidChipTextActive: { color: COLORS.slate950, fontWeight: "700" },

  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Platform.OS === "ios" ? 999 : 6,
  },
  badgeText: { fontSize: 11, fontWeight: "700" },

  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
});
