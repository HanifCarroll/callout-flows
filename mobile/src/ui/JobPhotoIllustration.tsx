import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

export function JobPhotoIllustration({
  variant,
  timestamp,
}: {
  variant: "before" | "after" | "empty";
  timestamp?: string;
}) {
  if (variant === "empty") {
    return (
      <View style={styles.emptyBox}>
        <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
          <Rect x={3} y={6} width={18} height={14} rx={3} stroke="#64748B" strokeWidth={1.8} />
          <Circle cx={12} cy={13} r={3.2} stroke="#64748B" strokeWidth={1.8} />
          <Path d="M8.5 6L9.7 4h4.6l1.2 2" stroke="#64748B" strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
        <Text style={styles.emptyLabel}>Tap to attach photo</Text>
      </View>
    );
  }

  const isBefore = variant === "before";

  return (
    <View style={[styles.frame, { backgroundColor: isBefore ? "#1E293B" : "#0F172A" }]}>
      <Svg width="100%" height="100%" viewBox="0 0 320 156" preserveAspectRatio="xMidYMid slice">
        {/* HVAC Service Cabinet Interior */}
        <Rect x={0} y={0} width={320} height={156} fill={isBefore ? "#1E293B" : "#0F172A"} />
        <Rect x={14} y={14} width={292} height={128} rx={10} fill="#334155" stroke="#475569" strokeWidth={2} />
        {/* Mounting plate */}
        <Rect x={28} y={24} width={132} height={108} rx={6} fill="#1E293B" />
        {/* Contactor block */}
        <Rect x={42} y={40} width={44} height={68} rx={4} fill="#0F172A" stroke="#64748B" strokeWidth={1.5} />
        <Rect x={50} y={50} width={28} height={16} rx={2} fill="#475569" />
        <Line x1={54} y1={76} x2={54} y2={100} stroke="#EF4444" strokeWidth={3} />
        <Line x1={74} y1={76} x2={74} y2={100} stroke="#38BDF8" strokeWidth={3} />

        {/* Dual-Run Capacitor: Bulged/corroded on Before, Clean silver/label on After */}
        {isBefore ? (
          <>
            <Path
              d="M110 38 C108 32, 146 30, 144 38 L146 110 C146 116, 108 116, 108 110 Z"
              fill="#64748B"
              stroke="#F59E0B"
              strokeWidth={2.5}
            />
            <Path d="M112 36 Q127 25 142 36" fill="#D97706" />
            <Path d="M86 54 C96 54, 102 44, 114 42" stroke="#F59E0B" strokeWidth={2.5} fill="none" />
            {/* Warning ring */}
            <Circle cx={127} cy={68} r={30} stroke="#F59E0B" strokeWidth={2.5} strokeDasharray="5 4" fill="none" />
          </>
        ) : (
          <>
            <Rect x={108} y={36} width={38} height={76} rx={6} fill="#CBD5E1" stroke="#22C55E" strokeWidth={2.5} />
            <Rect x={113} y={50} width={28} height={24} rx={2} fill="#0F172A" />
            <Path d="M86 54 C96 54, 102 44, 116 42" stroke="#22C55E" strokeWidth={2.5} fill="none" />
            <Path d="M86 64 C96 64, 104 48, 128 42" stroke="#FBBF24" strokeWidth={2.5} fill="none" />
            <Circle cx={127} cy={70} r={28} stroke="#22C55E" strokeWidth={2.5} fill="none" />
          </>
        )}

        {/* Copper refrigerant lines & fan shroud */}
        <Path d="M180 42 H286 M180 62 H286 M180 82 H286" stroke="#475569" strokeWidth={6} strokeLinecap="round" />
        <Circle cx={238} cy={112} r={22} fill="#0F172A" stroke="#64748B" strokeWidth={2} />
        <Path d="M226 112 H250 M238 100 V124" stroke="#94A3B8" strokeWidth={2} />
      </Svg>

      <View style={[styles.tagPill, { backgroundColor: isBefore ? "#F59E0B" : "#16A34A" }]}>
        <Text style={[styles.tagText, { color: isBefore ? "#0F172A" : "#FFFFFF" }]}>
          {isBefore ? "BEFORE · FAULT" : "AFTER · VERIFIED"}
        </Text>
      </View>

      {timestamp ? (
        <View style={styles.timePill}>
          <Text style={styles.timeText}>{timestamp}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 132,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  tagPill: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.4 },
  timePill: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  timeText: { color: "#F8FAFC", fontSize: 11, fontWeight: "600" },
  emptyBox: {
    height: 88,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  emptyLabel: { fontSize: 12, fontWeight: "600", color: "#64748B" },
});
