import React, { useCallback, useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch } from "../src/state/dispatchStore";
import { PlatformCard, PrimaryButton } from "../src/ui/PlatformComponents";
import { CANVAS_BG, COLORS } from "../src/ui/theme";

export default function JobSignedOffScreen() {
  const { loop } = useLocalSearchParams<{ loop?: string }>();
  const { activeJob, signeeName } = useDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const badgeScale = useRef(new Animated.Value(0.35)).current;
  const badgeOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.6)).current;
  const ringOpacity = useRef(new Animated.Value(0.8)).current;
  const cardTranslate = useRef(new Animated.Value(24)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  const runAnimation = useCallback(() => {
    badgeScale.setValue(0.35);
    badgeOpacity.setValue(0);
    ringScale.setValue(0.65);
    ringOpacity.setValue(0.85);
    cardTranslate.setValue(24);
    cardOpacity.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.spring(badgeScale, {
          toValue: 1,
          friction: 5,
          tension: 90,
          useNativeDriver: true,
        }),
        Animated.timing(badgeOpacity, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 1.75,
          duration: 750,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 750,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.spring(cardTranslate, {
          toValue: 0,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [badgeOpacity, badgeScale, cardOpacity, cardTranslate, ringOpacity, ringScale]);

  useEffect(() => {
    runAnimation();
    if (loop === "1") {
      const interval = setInterval(runAnimation, 3600);
      return () => clearInterval(interval);
    }
  }, [loop, runAnimation]);

  return (
    <View style={[styles.root, { backgroundColor: CANVAS_BG, paddingTop: insets.top + 36 }]}>
      <View style={styles.centerStage}>
        {/* Animated Checkmark Hero */}
        <View style={styles.badgeWrap}>
          <Animated.View
            style={[
              styles.pulseRing,
              { transform: [{ scale: ringScale }], opacity: ringOpacity },
            ]}
          />
          <Animated.View
            style={[
              styles.checkCircle,
              { transform: [{ scale: badgeScale }], opacity: badgeOpacity },
            ]}
          >
            <Ionicons name="checkmark" size={48} color={COLORS.white} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.copyBlock,
            { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
          ]}
        >
          <View style={styles.syncPill}>
            <Ionicons name="cloud-done" size={14} color="#166534" />
            <Text style={styles.syncText}>JOB SIGNED OFF · 11:12 AM</Text>
          </View>
          <Text style={styles.title}>{activeJob.workOrder} Complete</Text>
          <Text style={styles.subtitle}>
            Signed by {signeeName} · 2 photos and technician report synced to shop dispatch.
          </Text>

          <PlatformCard style={styles.recapCard}>
            <View style={styles.recapRow}>
              <Text style={styles.recapKey}>Customer</Text>
              <Text style={styles.recapVal}>{activeJob.customerName}</Text>
            </View>
            <View style={styles.recapRow}>
              <Text style={styles.recapKey}>Address</Text>
              <Text style={styles.recapVal}>{activeJob.address}</Text>
            </View>
            <View style={styles.recapRow}>
              <Text style={styles.recapKey}>Time on site</Text>
              <Text style={styles.recapVal}>38 min</Text>
            </View>
            <View style={styles.recapRow}>
              <Text style={styles.recapKey}>Next stop</Text>
              <Text style={[styles.recapVal, { color: COLORS.teal600 }]}>2104 Oakwood Ave (1:00 PM)</Text>
            </View>
          </PlatformCard>
        </Animated.View>
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          label="Next Stop: 2104 Oakwood Ave"
          tone="slate"
          height={54}
          icon={<Ionicons name="arrow-forward-circle" size={20} color={COLORS.amber500} />}
          onPress={() => router.replace("/")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "space-between" },
  centerStage: { flex: 1, paddingHorizontal: 18, alignItems: "center", justifyContent: "center" },
  badgeWrap: { width: 120, height: 120, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  pulseRing: {
    position: "absolute",
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#86EFAC",
  },
  checkCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: COLORS.green600,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#16A34A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  copyBlock: { width: "100%", alignItems: "center", gap: 8 },
  syncPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.green100,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  syncText: { fontSize: 11, fontWeight: "800", color: "#166534", letterSpacing: 0.4 },
  title: { fontSize: 24, fontWeight: "900", color: COLORS.slate950, marginTop: 4 },
  subtitle: { fontSize: 13.5, lineHeight: 20, color: COLORS.slate600, textAlign: "center", paddingHorizontal: 10 },
  recapCard: { width: "100%", gap: 10, marginTop: 10 },
  recapRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slate100,
  },
  recapKey: { fontSize: 12.5, fontWeight: "600", color: COLORS.slate500 },
  recapVal: { fontSize: 13, fontWeight: "700", color: COLORS.slate950 },
  footer: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
});
