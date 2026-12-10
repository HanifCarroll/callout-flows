import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TECH_PROFILE } from "../../src/data/jobs";
import { computeCrewMetrics } from "../../src/data/selectors";
import { useDispatch } from "../../src/state/dispatchStore";
import { PlatformCard, StatusBadge } from "../../src/ui/PlatformComponents";
import { CANVAS_BG, COLORS, IS_IOS } from "../../src/ui/theme";

export default function CrewOverviewScreen() {
  const { crew } = useDispatch();
  const insets = useSafeAreaInsets();
  const metrics = useMemo(() => computeCrewMetrics(crew), [crew]);

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.headerTitle}>Crew Status</Text>
        <Text style={styles.headerSub}>
          {TECH_PROFILE.shop} · Live shift overview
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* 4 KPI tiles */}
        <View style={styles.kpiRow}>
          <PlatformCard style={styles.kpiTile}>
            <Text style={styles.kpiNum}>{metrics.totalTechs}</Text>
            <Text style={styles.kpiLabel}>Techs</Text>
          </PlatformCard>
          <PlatformCard tone="teal" style={styles.kpiTile}>
            <Text style={[styles.kpiNum, { color: COLORS.teal600 }]}>{metrics.onSite}</Text>
            <Text style={styles.kpiLabel}>On Site</Text>
          </PlatformCard>
          <PlatformCard tone="amber" style={styles.kpiTile}>
            <Text style={[styles.kpiNum, { color: COLORS.red600 }]}>{metrics.delayed}</Text>
            <Text style={styles.kpiLabel}>Delayed</Text>
          </PlatformCard>
          <PlatformCard style={styles.kpiTile}>
            <Text style={[styles.kpiNum, { color: COLORS.green600 }]}>{metrics.completedStops}</Text>
            <Text style={styles.kpiLabel}>Done</Text>
          </PlatformCard>
        </View>

        {/* Crew Roster */}
        <View style={styles.list}>
          {crew.map((member) => {
            const pct = Math.round((member.completedStops / Math.max(1, member.totalStops)) * 100);
            return (
              <PlatformCard key={member.id} style={styles.memberCard}>
                <View style={styles.memberTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={styles.memberVan}>
                      {member.van} · {member.trade}
                    </Text>
                  </View>
                  <StatusBadge status={member.status} />
                </View>

                <View style={styles.detailRow}>
                  <Ionicons name="location-outline" size={14} color={COLORS.slate500} />
                  <Text style={styles.detailText}>{member.currentJob}</Text>
                </View>
                <Text
                  style={[
                    styles.statusDetail,
                    member.status === "delayed" && { color: COLORS.red600, fontWeight: "700" },
                  ]}
                >
                  {member.statusDetail}
                </Text>

                <View style={styles.progressRow}>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${pct}%`,
                          backgroundColor:
                            member.status === "delayed"
                              ? COLORS.amber500
                              : member.status === "done"
                                ? COLORS.green600
                                : COLORS.slate950,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.stopCount}>
                    {member.completedStops}/{member.totalStops} stops
                  </Text>
                </View>
              </PlatformCard>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: IS_IOS ? StyleSheet.hairlineWidth : 1,
    borderBottomColor: COLORS.slate200,
    ...(IS_IOS ? {} : { elevation: 2 }),
  },
  headerTitle: { fontSize: IS_IOS ? 19 : 20, fontWeight: "800", color: COLORS.slate950 },
  headerSub: { fontSize: 12, color: COLORS.slate500, fontWeight: "500", marginTop: 1 },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  kpiRow: { flexDirection: "row", gap: 8 },
  kpiTile: { flex: 1, alignItems: "center", paddingVertical: 10, paddingHorizontal: 6 },
  kpiNum: { fontSize: 20, fontWeight: "900", color: COLORS.slate950 },
  kpiLabel: { fontSize: 11, fontWeight: "700", color: COLORS.slate500, marginTop: 1 },
  list: { gap: 10 },
  memberCard: { gap: 7 },
  memberTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.slate950,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 13, fontWeight: "800", color: COLORS.amber500 },
  memberName: { fontSize: 15, fontWeight: "800", color: COLORS.slate950 },
  memberVan: { fontSize: 12, fontWeight: "600", color: COLORS.slate500 },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  detailText: { fontSize: 13, fontWeight: "600", color: COLORS.slate800 },
  statusDetail: { fontSize: 12.5, color: COLORS.slate600, fontWeight: "500" },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 99,
    backgroundColor: COLORS.slate100,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 99 },
  stopCount: { fontSize: 11.5, fontWeight: "700", color: COLORS.slate500 },
});
