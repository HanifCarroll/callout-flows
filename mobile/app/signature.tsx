import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch } from "../src/state/dispatchStore";
import { PlatformCard, PlatformHeader, PrimaryButton } from "../src/ui/PlatformComponents";
import { SignaturePad } from "../src/ui/SignaturePad";
import { CANVAS_BG, COLORS, IS_IOS } from "../src/ui/theme";

export default function CustomerSignatureScreen() {
  const { activeJob, signaturePaths, setSignaturePaths, signeeName, setSigneeName, markJobStatus } = useDispatch();
  const [walkthroughChecked, setWalkthroughChecked] = useState(true);
  const [areaCleanChecked, setAreaCleanChecked] = useState(true);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const canSignOff = signaturePaths.length > 0 && signeeName.trim().length > 1 && walkthroughChecked;

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG }]}>
      <PlatformHeader title="Customer Sign-Off" subtitle={`${activeJob.workOrder} · ${activeJob.customerName}`} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Work Summary */}
        <PlatformCard style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>COMPLETED WORK SUMMARY</Text>
          <Text style={styles.summaryTitle}>{activeJob.title}</Text>
          <Text style={styles.summaryBody}>
            Replaced swollen 45/5 µF dual-run capacitor, verified compressor amp draw, and tested cooling cycle (16°F split).
          </Text>
          <View style={styles.chipRow}>
            <View style={styles.chip}>
              <Ionicons name="time-outline" size={13} color={COLORS.slate800} />
              <Text style={styles.chipText}>38 min on site</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="images-outline" size={13} color={COLORS.slate800} />
              <Text style={styles.chipText}>2 photos attached</Text>
            </View>
          </View>
        </PlatformCard>

        {/* Confirmations */}
        <PlatformCard style={styles.confirmCard}>
          <Pressable onPress={() => setWalkthroughChecked((v) => !v)} style={styles.checkRow}>
            <View style={[styles.checkbox, walkthroughChecked && styles.checkboxOn]}>
              {walkthroughChecked && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
            </View>
            <Text style={styles.checkText}>Customer walked through repaired unit & cooling output</Text>
          </Pressable>
          <Pressable onPress={() => setAreaCleanChecked((v) => !v)} style={styles.checkRow}>
            <View style={[styles.checkbox, areaCleanChecked && styles.checkboxOn]}>
              {areaCleanChecked && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
            </View>
            <Text style={styles.checkText}>Gate locked & work area cleared</Text>
          </Pressable>
        </PlatformCard>

        {/* Signature Pad + Printed Name */}
        <PlatformCard style={styles.sigCard}>
          <SignaturePad paths={signaturePaths} onChangePaths={setSignaturePaths} />
          <View style={styles.nameFieldWrap}>
            <Text style={styles.nameLabel}>Printed name</Text>
            <TextInput
              value={signeeName}
              onChangeText={setSigneeName}
              style={styles.nameInput}
              placeholder="Customer full name"
            />
          </View>
        </PlatformCard>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <PrimaryButton
          label="Complete & Sign Off"
          tone="green"
          height={54}
          disabled={!canSignOff}
          icon={<Ionicons name="checkmark-done-circle" size={21} color={COLORS.white} />}
          onPress={() => {
            markJobStatus(activeJob.id, "done");
            router.push("/signed-off");
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  summaryCard: { gap: 6 },
  summaryLabel: { fontSize: 10.5, fontWeight: "800", color: COLORS.slate500, letterSpacing: 0.5 },
  summaryTitle: { fontSize: 17, fontWeight: "800", color: COLORS.slate950 },
  summaryBody: { fontSize: 13, lineHeight: 19, color: COLORS.slate600 },
  chipRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.slate100,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.slate800 },
  confirmCard: { gap: 12 },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: IS_IOS ? 11 : 6,
    borderWidth: 2,
    borderColor: "#94A3B8",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: COLORS.green600, borderColor: COLORS.green600 },
  checkText: { flex: 1, fontSize: 13.5, fontWeight: "600", color: COLORS.slate800 },
  sigCard: { gap: 12 },
  nameFieldWrap: { gap: 5 },
  nameLabel: { fontSize: 12, fontWeight: "700", color: COLORS.slate600 },
  nameInput: {
    backgroundColor: COLORS.slate100,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.slate950,
  },
  footer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate200,
  },
});
