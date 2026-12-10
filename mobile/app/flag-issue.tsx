import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { IssueKind } from "../src/data/jobs";
import { useDispatch } from "../src/state/dispatchStore";
import { PlatformCard, PlatformHeader, PrimaryButton } from "../src/ui/PlatformComponents";
import { CANVAS_BG, COLORS, IS_IOS } from "../src/ui/theme";

const ISSUE_OPTIONS: { id: IssueKind; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "missing_part", label: "Missing Part", icon: "construct" },
  { id: "traffic", label: "Traffic / Late", icon: "car" },
  { id: "access", label: "Access Blocked", icon: "lock-closed" },
  { id: "extra_scope", label: "Extra Scope", icon: "layers" },
];

const PART_TAGS = ["1/3 HP Blower Motor", "45/5 µF Capacitor", "TXV Valve Kit", "50A GFCI Breaker"];
const DELAY_OPTIONS = [15, 30, 45, 60];

export default function FlagIssueScreen() {
  const {
    activeJob,
    issueKind,
    setIssueKind,
    selectedPart,
    setSelectedPart,
    delayMinutes,
    setDelayMinutes,
    issueNotes,
    setIssueNotes,
    markJobStatus,
  } = useDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG }]}>
      <PlatformHeader title="Flag Delay or Part" subtitle={`${activeJob.workOrder} · ${activeJob.customerName}`} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <PlatformCard style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>What’s holding up this stop?</Text>
          <View style={styles.grid}>
            {ISSUE_OPTIONS.map((opt) => {
              const active = issueKind === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setIssueKind(opt.id)}
                  style={[styles.issueTile, active && styles.issueTileActive]}
                >
                  <Ionicons
                    name={opt.icon}
                    size={20}
                    color={active ? COLORS.slate950 : COLORS.slate600}
                  />
                  <Text style={[styles.issueLabel, active && styles.issueLabelActive]}>{opt.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </PlatformCard>

        {issueKind === "missing_part" && (
          <PlatformCard style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Part needed from supply house</Text>
            <View style={styles.tagWrap}>
              {PART_TAGS.map((part) => {
                const active = selectedPart === part;
                return (
                  <Pressable
                    key={part}
                    onPress={() => setSelectedPart(part)}
                    style={[styles.tagChip, active && styles.tagChipActive]}
                  >
                    <Text style={[styles.tagText, active && styles.tagTextActive]}>{part}</Text>
                  </Pressable>
                );
              })}
            </View>
          </PlatformCard>
        )}

        <PlatformCard style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>Estimated delay</Text>
          <View style={styles.delayRow}>
            {DELAY_OPTIONS.map((mins) => {
              const active = delayMinutes === mins;
              return (
                <Pressable
                  key={mins}
                  onPress={() => setDelayMinutes(mins)}
                  style={[styles.delayBtn, active && styles.delayBtnActive]}
                >
                  <Text style={[styles.delayText, active && styles.delayTextActive]}>+{mins} min</Text>
                </Pressable>
              );
            })}
          </View>
        </PlatformCard>

        <PlatformCard style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>Note to dispatcher (Carla Morales)</Text>
          <TextInput
            value={issueNotes}
            onChangeText={setIssueNotes}
            multiline
            style={styles.notesInput}
            placeholder="Share pickup ETA or site blocker..."
          />
        </PlatformCard>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <PrimaryButton
          label="Reschedule & Notify Customer"
          tone="amber"
          height={54}
          icon={<Ionicons name="notifications" size={19} color={COLORS.slate950} />}
          onPress={() => {
            markJobStatus(activeJob.id, "delayed");
            router.push("/reschedule");
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  sectionCard: { gap: 10 },
  sectionHeading: { fontSize: 14, fontWeight: "800", color: COLORS.slate950 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  issueTile: {
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: IS_IOS ? 12 : 14,
    borderWidth: 1.5,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.white,
  },
  issueTileActive: {
    borderColor: COLORS.amber500,
    backgroundColor: COLORS.amber50,
  },
  issueLabel: { fontSize: 13, fontWeight: "600", color: COLORS.slate600 },
  issueLabelActive: { color: COLORS.slate950, fontWeight: "800" },
  tagWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.slate100,
  },
  tagChipActive: {
    backgroundColor: COLORS.slate950,
    borderColor: COLORS.slate950,
  },
  tagText: { fontSize: 12.5, fontWeight: "600", color: COLORS.slate800 },
  tagTextActive: { color: COLORS.white, fontWeight: "700" },
  delayRow: { flexDirection: "row", gap: 8 },
  delayBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.slate100,
    alignItems: "center",
  },
  delayBtnActive: {
    backgroundColor: COLORS.amber500,
    borderColor: COLORS.amber500,
  },
  delayText: { fontSize: 13, fontWeight: "700", color: COLORS.slate600 },
  delayTextActive: { color: COLORS.slate950 },
  notesInput: {
    minHeight: 72,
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
