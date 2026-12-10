import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { countRequiredPhotos } from "../src/data/selectors";
import { useDispatch } from "../src/state/dispatchStore";
import { JobPhotoIllustration } from "../src/ui/JobPhotoIllustration";
import { PlatformCard, PlatformHeader, PrimaryButton } from "../src/ui/PlatformComponents";
import { CANVAS_BG, COLORS } from "../src/ui/theme";

export default function PhotoChecklistScreen() {
  const { activeJob, photos, togglePhotoCaptured } = useDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const gate = countRequiredPhotos(photos);

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG }]}>
      <PlatformHeader title="Before & After Photos" subtitle={`${activeJob.workOrder} · Sign-off requirement`} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Validation Progress Banner */}
        <PlatformCard tone={gate.readyForSignoff ? "white" : "amber"} style={styles.banner}>
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
              <Ionicons
                name={gate.readyForSignoff ? "shield-checkmark" : "alert-circle"}
                size={18}
                color={gate.readyForSignoff ? COLORS.green600 : COLORS.amber600}
              />
              <Text style={styles.bannerTitle}>
                {gate.capturedRequired} of {gate.totalRequired} required photos captured
              </Text>
            </View>
            <View
              style={[
                styles.gatePill,
                { backgroundColor: gate.readyForSignoff ? COLORS.green100 : COLORS.amber100 },
              ]}
            >
              <Text
                style={[
                  styles.gatePillText,
                  { color: gate.readyForSignoff ? "#166534" : "#92400E" },
                ]}
              >
                {gate.readyForSignoff ? "Ready" : "Required"}
              </Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(gate.capturedRequired / Math.max(1, gate.totalRequired)) * 100}%`,
                  backgroundColor: gate.readyForSignoff ? COLORS.green600 : COLORS.amber500,
                },
              ]}
            />
          </View>
          <Text style={styles.ruleHint}>
            At least 2 photos (before & after) must be attached before customer signature unlocks.
          </Text>
        </PlatformCard>

        {photos.map((slot) => (
          <PlatformCard key={slot.id} style={styles.photoCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Text style={styles.slotLabel}>{slot.label}</Text>
                {slot.required && <Text style={styles.reqStar}>REQ</Text>}
              </View>
              <Pressable onPress={() => togglePhotoCaptured(slot.id)} hitSlop={8}>
                <Text style={styles.retakeLink}>{slot.captured ? "Retake" : "Add"}</Text>
              </Pressable>
            </View>

            <Pressable onPress={() => togglePhotoCaptured(slot.id)}>
              <JobPhotoIllustration
                variant={!slot.captured ? "empty" : slot.id === "before" ? "before" : "after"}
                timestamp={slot.capturedAt}
              />
            </Pressable>

            <Text style={styles.caption}>{slot.caption}</Text>
          </PlatformCard>
        ))}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <PrimaryButton
          label={gate.readyForSignoff ? "Continue to Customer Sign-Off" : "Capture 2 Required Photos First"}
          tone="slate"
          height={54}
          disabled={!gate.readyForSignoff}
          icon={<Ionicons name="create-outline" size={20} color={COLORS.white} />}
          onPress={() => router.push("/signature")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  banner: { gap: 8 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  rowCenter: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  bannerTitle: { fontSize: 13.5, fontWeight: "800", color: COLORS.slate950 },
  gatePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  gatePillText: { fontSize: 11, fontWeight: "800" },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: COLORS.slate100,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 999 },
  ruleHint: { fontSize: 12, color: COLORS.slate600, fontWeight: "500" },
  photoCard: { gap: 8 },
  slotLabel: { fontSize: 14, fontWeight: "700", color: COLORS.slate950 },
  reqStar: {
    fontSize: 10,
    fontWeight: "800",
    color: "#92400E",
    backgroundColor: COLORS.amber100,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  retakeLink: { fontSize: 12.5, fontWeight: "700", color: COLORS.teal600 },
  caption: { fontSize: 12.5, color: COLORS.slate600, fontWeight: "500" },
  footer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate200,
  },
});
