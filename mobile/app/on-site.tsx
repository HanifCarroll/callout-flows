import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatElapsedClock } from "../src/data/selectors";
import { useDispatch } from "../src/state/dispatchStore";
import { PlatformCard, PlatformHeader, PrimaryButton, StatusBadge } from "../src/ui/PlatformComponents";
import { CANVAS_BG, COLORS, IS_IOS } from "../src/ui/theme";

export default function OnSiteScreen() {
  const { activeJob, checklist, toggleTask, fieldNote, setFieldNote } = useDispatch();
  const [elapsedSeconds, setElapsedSeconds] = useState(24 * 60 + 18);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const doneCount = checklist.filter((t) => t.done).length;

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG }]}>
      <PlatformHeader title="On-Site Active" subtitle={`${activeJob.workOrder} · ${activeJob.address}`} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Live Timer Hero */}
        <PlatformCard tone="teal" style={styles.timerCard}>
          <View style={styles.rowBetween}>
            <StatusBadge status="on_site" label="CHECKED IN · ON SITE" />
            <Text style={styles.checkInTime}>Started 10:34 AM</Text>
          </View>
          <Text style={styles.clockValue}>{formatElapsedClock(elapsedSeconds)}</Text>
          <Text style={styles.jobTitle}>
            {activeJob.title} · {activeJob.customerName}
          </Text>
        </PlatformCard>

        {/* Quick Field Actions */}
        <View style={styles.quickRow}>
          <Pressable onPress={() => router.push("/photos")} style={styles.quickBtn}>
            <Ionicons name="camera" size={20} color={COLORS.slate950} />
            <Text style={styles.quickTitle}>Photo Checklist</Text>
            <Text style={styles.quickSub}>2/2 required</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/flag-issue")} style={[styles.quickBtn, styles.quickBtnWarn]}>
            <Ionicons name="alert-circle" size={20} color="#B45309" />
            <Text style={styles.quickTitle}>Flag Delay / Part</Text>
            <Text style={styles.quickSub}>Notify office</Text>
          </Pressable>
        </View>

        {/* Scope Checklist */}
        <PlatformCard style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionHeading}>Service Checklist</Text>
            <Text style={styles.progressCount}>
              {doneCount}/{checklist.length} done
            </Text>
          </View>
          {checklist.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => toggleTask(item.id)}
              style={styles.taskRow}
            >
              <View style={[styles.checkbox, item.done && styles.checkboxDone]}>
                {item.done && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
              </View>
              <Text style={[styles.taskLabel, item.done && styles.taskLabelDone]}>{item.label}</Text>
            </Pressable>
          ))}
        </PlatformCard>

        {/* Field Notes */}
        <PlatformCard style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>Technician Work Notes</Text>
          <TextInput
            value={fieldNote}
            onChangeText={setFieldNote}
            multiline
            style={styles.notesInput}
            placeholder="Record diagnosis, readings, or parts used..."
          />
        </PlatformCard>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <PrimaryButton
          label="Continue to Required Photos"
          tone="slate"
          height={54}
          icon={<Ionicons name="camera-outline" size={20} color={COLORS.white} />}
          onPress={() => router.push("/photos")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  timerCard: { gap: 6 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  checkInTime: { fontSize: 12, fontWeight: "700", color: "#115E59" },
  clockValue: {
    fontSize: 38,
    fontWeight: "900",
    color: COLORS.slate950,
    fontVariant: ["tabular-nums"],
    marginTop: 2,
  },
  jobTitle: { fontSize: 14, fontWeight: "600", color: COLORS.slate800 },
  quickRow: { flexDirection: "row", gap: 10 },
  quickBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: IS_IOS ? 14 : 16,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    padding: 13,
    gap: 3,
  },
  quickBtnWarn: {
    backgroundColor: COLORS.amber50,
    borderColor: "#FDE68A",
  },
  quickTitle: { fontSize: 13.5, fontWeight: "800", color: COLORS.slate950, marginTop: 4 },
  quickSub: { fontSize: 11.5, fontWeight: "600", color: COLORS.slate500 },
  sectionCard: { gap: 10 },
  sectionHeading: { fontSize: 14, fontWeight: "800", color: COLORS.slate950 },
  progressCount: { fontSize: 12, fontWeight: "700", color: COLORS.teal600 },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate100,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: IS_IOS ? 11 : 6,
    borderWidth: 2,
    borderColor: "#94A3B8",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: {
    backgroundColor: COLORS.teal600,
    borderColor: COLORS.teal600,
  },
  taskLabel: { flex: 1, fontSize: 13.5, fontWeight: "600", color: COLORS.slate800 },
  taskLabelDone: { color: COLORS.slate500 },
  notesInput: {
    minHeight: 74,
    backgroundColor: COLORS.slate100,
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.slate950,
    textAlignVertical: "top",
  },
  footer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate200,
  },
});
