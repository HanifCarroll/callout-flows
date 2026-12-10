import React, { useEffect } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch } from "../../src/state/dispatchStore";
import { PlatformCard, PlatformHeader, PrimaryButton, StatusBadge } from "../../src/ui/PlatformComponents";
import { CANVAS_BG, COLORS, IS_IOS } from "../../src/ui/theme";

export default function JobDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { jobs, setActiveJobId, markJobStatus } = useDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const job = jobs.find((j) => j.id === id) ?? jobs[0]!;

  useEffect(() => {
    if (id && jobs.some((j) => j.id === id)) {
      setActiveJobId(id);
    }
  }, [id, jobs, setActiveJobId]);

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG }]}>
      <PlatformHeader title={`Job #${job.workOrder}`} subtitle={job.trade + " · " + job.windowLabel} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Primary Header Summary */}
        <PlatformCard style={styles.summaryCard}>
          <View style={styles.rowBetween}>
            <StatusBadge status={job.status} />
            <Text style={styles.etaLabel}>ETA {job.etaMinutes || 12} min away</Text>
          </View>
          <Text style={styles.title}>{job.title}</Text>
          <Text style={styles.customer}>
            {job.customerName} · {job.phone}
          </Text>

          {/* Address + Directions */}
          <View style={styles.addressBox}>
            <Ionicons name="location" size={18} color={COLORS.slate800} />
            <View style={{ flex: 1 }}>
              <Text style={styles.addressText}>{job.address}</Text>
              <Text style={styles.neighborhood}>{job.neighborhood} Service Zone</Text>
            </View>
            <View style={styles.mapPill}>
              <Ionicons name="navigate" size={13} color={COLORS.slate950} />
              <Text style={styles.mapPillText}>Route</Text>
            </View>
          </View>

          {/* Oversized Gloved-Hand Call Customer Button */}
          <Pressable
            onPress={() => void Linking.openURL(`tel:${job.phone.replace(/[^0-9]/g, "")}`)}
            style={({ pressed }) => [styles.callButton, { opacity: pressed ? 0.85 : 1 }]}
          >
            <Ionicons name="call" size={20} color={COLORS.white} />
            <Text style={styles.callButtonText}>Call Customer · {job.customerName}</Text>
          </Pressable>
        </PlatformCard>

        {/* Gate Code + Access Notes */}
        <PlatformCard tone="amber" style={styles.accessCard}>
          <View style={styles.rowBetween}>
            <View style={styles.accessTagRow}>
              <Ionicons name="key" size={16} color="#92400E" />
              <Text style={styles.accessLabel}>GATE & ACCESS CODE</Text>
            </View>
            <Text style={styles.gateValue}>{job.gateCode ?? "None listed"}</Text>
          </View>
          <Text style={styles.notesText}>{job.customerNotes}</Text>
        </PlatformCard>

        {/* Parts List */}
        <PlatformCard style={styles.partsCard}>
          <Text style={styles.sectionHeading}>Parts Loaded for This Call</Text>
          {job.parts.map((part) => (
            <View key={part.id} style={styles.partRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.partName}>{part.name}</Text>
                <Text style={styles.partSku}>SKU {part.sku}</Text>
              </View>
              <View style={[styles.stockPill, { backgroundColor: part.onTruck ? COLORS.green100 : COLORS.amber100 }]}>
                <Text style={[styles.stockText, { color: part.onTruck ? "#166534" : "#92400E" }]}>
                  {part.onTruck ? "On Truck" : "Supply Pickup"}
                </Text>
              </View>
            </View>
          ))}
        </PlatformCard>
      </ScrollView>

      {/* Sticky Footer CTA */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <PrimaryButton
          label="Start Job — Check In On Site"
          tone="teal"
          height={54}
          icon={<Ionicons name="checkmark-circle" size={20} color={COLORS.white} />}
          onPress={() => {
            markJobStatus(job.id, "on_site");
            router.push("/on-site");
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  summaryCard: { gap: 10 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  etaLabel: { fontSize: 12, fontWeight: "700", color: COLORS.slate500 },
  title: { fontSize: 20, fontWeight: "800", color: COLORS.slate950 },
  customer: { fontSize: 14, fontWeight: "600", color: COLORS.slate600 },
  addressBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.slate100,
    padding: 12,
    borderRadius: 12,
  },
  addressText: { fontSize: 14, fontWeight: "700", color: COLORS.slate950 },
  neighborhood: { fontSize: 12, color: COLORS.slate500, marginTop: 1 },
  mapPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.amber500,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  mapPillText: { fontSize: 12, fontWeight: "800", color: COLORS.slate950 },
  callButton: {
    height: 54,
    borderRadius: IS_IOS ? 14 : 27,
    backgroundColor: COLORS.slate950,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 2,
  },
  callButtonText: { fontSize: 15, fontWeight: "800", color: COLORS.white },
  accessCard: { gap: 8 },
  accessTagRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  accessLabel: { fontSize: 11, fontWeight: "800", color: "#92400E", letterSpacing: 0.4 },
  gateValue: { fontSize: 18, fontWeight: "900", color: COLORS.slate950 },
  notesText: { fontSize: 13.5, lineHeight: 20, color: COLORS.slate800, fontWeight: "500" },
  partsCard: { gap: 10 },
  sectionHeading: { fontSize: 14, fontWeight: "800", color: COLORS.slate950 },
  partRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate100,
  },
  partName: { fontSize: 13.5, fontWeight: "600", color: COLORS.slate950 },
  partSku: { fontSize: 11.5, color: COLORS.slate500, marginTop: 1 },
  stockPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  stockText: { fontSize: 11, fontWeight: "700" },
  footer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate200,
  },
});
