import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TECH_PROFILE } from "../../src/data/jobs";
import { filterJobs, type RouteFilter } from "../../src/data/selectors";
import { useDispatch } from "../../src/state/dispatchStore";
import { PlatformCard, SegmentedFilter, StatusBadge } from "../../src/ui/PlatformComponents";
import { CANVAS_BG, COLORS, IS_IOS } from "../../src/ui/theme";

export default function TodaysRouteScreen() {
  const { jobs, setActiveJobId } = useDispatch();
  const [filter, setFilter] = useState<RouteFilter>("all");
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const visibleJobs = useMemo(() => filterJobs(jobs, filter), [jobs, filter]);
  const nextJob = jobs.find((j) => j.status === "en_route" || j.status === "on_site") ?? jobs[0]!;

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG }]}>
      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.brandRow}>
          <View style={styles.logoMark}>
            {IS_IOS ? (
              <Ionicons name="flash" size={16} color={COLORS.amber500} />
            ) : (
              <MaterialIcons name="bolt" size={18} color={COLORS.amber500} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Today’s Route</Text>
            <Text style={styles.headerSub}>
              {TECH_PROFILE.name} · {TECH_PROFILE.van} · {TECH_PROFILE.shop}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/flag-issue")}
            style={styles.alertChip}
          >
            <Ionicons name="warning-outline" size={14} color="#92400E" />
            <Text style={styles.alertChipText}>Alert</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Next Stop Banner */}
        <Pressable
          onPress={() => {
            setActiveJobId(nextJob.id);
            router.push(`/job/${nextJob.id}`);
          }}
        >
          <PlatformCard tone="slate" style={styles.nextBanner}>
            <View style={styles.nextTop}>
              <View style={styles.nextPill}>
                <Text style={styles.nextPillText}>NEXT STOP · ETA {nextJob.etaMinutes || 12} MIN</Text>
              </View>
              <Text style={styles.nextOrder}>{nextJob.workOrder}</Text>
            </View>
            <Text style={styles.nextTitle}>{nextJob.title}</Text>
            <Text style={styles.nextAddress}>
              {nextJob.address} · {nextJob.customerName}
            </Text>
            <View style={styles.nextFooter}>
              <Text style={styles.nextWindow}>Window {nextJob.windowLabel}</Text>
              <View style={styles.openLink}>
                <Text style={styles.openLinkText}>Open Job</Text>
                <Ionicons name="arrow-forward" size={14} color={COLORS.amber500} />
              </View>
            </View>
          </PlatformCard>
        </Pressable>

        {/* Platform-native Filter Control */}
        <SegmentedFilter
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `All (${jobs.length})` },
            { value: "open", label: `Open (${filterJobs(jobs, "open").length})` },
            { value: "done", label: `Done (${filterJobs(jobs, "done").length})` },
          ]}
        />

        {/* Job Cards */}
        <View style={styles.list}>
          {visibleJobs.map((job) => (
            <Pressable
              key={job.id}
              onPress={() => {
                setActiveJobId(job.id);
                router.push(`/job/${job.id}`);
              }}
            >
              <PlatformCard style={styles.jobCard}>
                <View style={styles.jobTop}>
                  <View style={styles.metaRow}>
                    <View style={styles.tradePill}>
                      <Text style={styles.tradeText}>{job.trade}</Text>
                    </View>
                    <Text style={styles.windowText}>{job.windowLabel}</Text>
                  </View>
                  <StatusBadge status={job.status} />
                </View>

                <Text style={styles.jobTitle}>{job.title}</Text>
                <Text style={styles.jobMeta}>
                  {job.address} · {job.neighborhood}
                </Text>

                <View style={styles.jobBottom}>
                  <Text style={styles.customerName}>{job.customerName}</Text>
                  {job.gateCode ? (
                    <View style={styles.gateBadge}>
                      <Ionicons name="key-outline" size={12} color="#92400E" />
                      <Text style={styles.gateBadgeText}>Gate {job.gateCode}</Text>
                    </View>
                  ) : null}
                </View>
              </PlatformCard>
            </Pressable>
          ))}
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
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: IS_IOS ? 10 : 17,
    backgroundColor: COLORS.slate950,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: IS_IOS ? 19 : 20, fontWeight: "800", color: COLORS.slate950 },
  headerSub: { fontSize: 12, color: COLORS.slate500, fontWeight: "500", marginTop: 1 },
  alertChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.amber100,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  alertChipText: { fontSize: 12, fontWeight: "700", color: "#92400E" },
  scrollContent: { padding: 14, gap: 12, paddingBottom: 24 },
  nextBanner: { gap: 6 },
  nextTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  nextPill: {
    backgroundColor: COLORS.amber500,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  nextPillText: { fontSize: 10, fontWeight: "800", color: COLORS.slate950, letterSpacing: 0.4 },
  nextOrder: { fontSize: 12, fontWeight: "700", color: COLORS.slate400 },
  nextTitle: { fontSize: 18, fontWeight: "800", color: COLORS.white, marginTop: 2 },
  nextAddress: { fontSize: 13, color: "#CBD5E1", fontWeight: "500" },
  nextFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
  },
  nextWindow: { fontSize: 12, color: COLORS.slate400, fontWeight: "600" },
  openLink: { flexDirection: "row", alignItems: "center", gap: 4 },
  openLinkText: { fontSize: 13, fontWeight: "700", color: COLORS.amber500 },
  list: { gap: 10 },
  jobCard: { gap: 6 },
  jobTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  tradePill: {
    backgroundColor: COLORS.slate100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tradeText: { fontSize: 11, fontWeight: "700", color: COLORS.slate800 },
  windowText: { fontSize: 12, fontWeight: "600", color: COLORS.slate500 },
  jobTitle: { fontSize: 16, fontWeight: "700", color: COLORS.slate950, marginTop: 2 },
  jobMeta: { fontSize: 13, color: COLORS.slate600, fontWeight: "500" },
  jobBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  customerName: { fontSize: 13, fontWeight: "600", color: COLORS.slate800 },
  gateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: "#FDE68A",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  gateBadgeText: { fontSize: 11, fontWeight: "700", color: "#92400E" },
});
