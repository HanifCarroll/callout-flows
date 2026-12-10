import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RESCHEDULE_WINDOWS, TECH_PROFILE } from "../src/data/jobs";
import { formatSmsPreview } from "../src/data/selectors";
import { useDispatch } from "../src/state/dispatchStore";
import { PlatformCard, PrimaryButton } from "../src/ui/PlatformComponents";
import { COLORS, IS_IOS } from "../src/ui/theme";

export default function RescheduleNotifyScreen() {
  const {
    activeJob,
    issueKind,
    selectedPart,
    rescheduleWindow,
    setRescheduleWindow,
    notifyCustomerSms,
    setNotifyCustomerSms,
    notifyDispatcher,
    setNotifyDispatcher,
    markJobStatus,
  } = useDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const smsPreview = useMemo(
    () =>
      formatSmsPreview({
        customerName: activeJob.customerName,
        techName: TECH_PROFILE.name,
        issueKind,
        partName: selectedPart,
        newWindow: rescheduleWindow,
      }),
    [activeJob.customerName, issueKind, rescheduleWindow, selectedPart],
  );

  return (
    <View style={[styles.backdrop, { paddingTop: IS_IOS ? 14 : insets.top + 28 }]}>
      <View style={styles.sheet}>
        {/* Sheet Header: iOS grabber vs Android Material bottom sheet title */}
        <View style={styles.grabber} />
        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetTitle}>Reschedule & Notify</Text>
            <Text style={styles.sheetSub}>
              {activeJob.workOrder} · {activeJob.customerName}
            </Text>
          </View>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/crew"))}
            style={styles.closeBtn}
          >
            <Ionicons name="close" size={20} color={COLORS.slate600} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.sheetBody} showsVerticalScrollIndicator={false}>
          <Text style={styles.label}>Select new arrival window</Text>
          <View style={styles.windowList}>
            {RESCHEDULE_WINDOWS.map((win) => {
              const active = rescheduleWindow === win.label;
              return (
                <Pressable
                  key={win.id}
                  onPress={() => setRescheduleWindow(win.label)}
                  style={[styles.windowRow, active && styles.windowRowActive]}
                >
                  <View style={styles.windowLeft}>
                    <Ionicons
                      name={active ? "radio-button-on" : "radio-button-off"}
                      size={20}
                      color={active ? COLORS.slate950 : COLORS.slate400}
                    />
                    <Text style={[styles.windowText, active && styles.windowTextActive]}>{win.label}</Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{win.badge}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <PlatformCard style={styles.switchCard}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Text customer new window</Text>
                <Text style={styles.switchSub}>{activeJob.phone}</Text>
              </View>
              <Switch
                value={notifyCustomerSms}
                onValueChange={setNotifyCustomerSms}
                trackColor={{ false: "#CBD5E1", true: COLORS.amber500 }}
                thumbColor={COLORS.white}
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Alert shop dispatcher</Text>
                <Text style={styles.switchSub}>{TECH_PROFILE.dispatcher} · Dispatch Desk</Text>
              </View>
              <Switch
                value={notifyDispatcher}
                onValueChange={setNotifyDispatcher}
                trackColor={{ false: "#CBD5E1", true: COLORS.teal600 }}
                thumbColor={COLORS.white}
              />
            </View>
          </PlatformCard>

          <PlatformCard tone="amber" style={styles.smsCard}>
            <View style={styles.smsHeader}>
              <Ionicons name="chatbubble-ellipses" size={14} color="#92400E" />
              <Text style={styles.smsLabel}>CUSTOMER SMS PREVIEW</Text>
            </View>
            <Text style={styles.smsBody}>{smsPreview}</Text>
          </PlatformCard>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <PrimaryButton
            label="Confirm Reschedule & Send SMS"
            tone="slate"
            height={52}
            icon={<Ionicons name="send" size={18} color={COLORS.amber500} />}
            onPress={() => {
              markJobStatus(activeJob.id, "delayed");
              router.replace("/crew");
            }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: IS_IOS ? "#E2E8F0" : "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: IS_IOS ? 24 : 28,
    borderTopRightRadius: IS_IOS ? 24 : 28,
    overflow: "hidden",
  },
  grabber: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 99,
    backgroundColor: "#CBD5E1",
    marginTop: 10,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slate100,
  },
  sheetTitle: { fontSize: 18, fontWeight: "800", color: COLORS.slate950 },
  sheetSub: { fontSize: 12.5, color: COLORS.slate500, fontWeight: "600", marginTop: 1 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.slate100,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetBody: { padding: 16, gap: 12 },
  label: { fontSize: 13, fontWeight: "800", color: COLORS.slate800 },
  windowList: { gap: 8 },
  windowRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.white,
  },
  windowRowActive: { borderColor: COLORS.amber500, backgroundColor: COLORS.amber50 },
  windowLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  windowText: { fontSize: 13.5, fontWeight: "600", color: COLORS.slate600 },
  windowTextActive: { color: COLORS.slate950, fontWeight: "800" },
  badge: {
    backgroundColor: COLORS.slate100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: { fontSize: 11, fontWeight: "700", color: COLORS.slate600 },
  switchCard: { gap: 10 },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  switchTitle: { fontSize: 13.5, fontWeight: "700", color: COLORS.slate950 },
  switchSub: { fontSize: 12, color: COLORS.slate500 },
  divider: { height: 1, backgroundColor: COLORS.slate100 },
  smsCard: { gap: 6 },
  smsHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  smsLabel: { fontSize: 10.5, fontWeight: "800", color: "#92400E", letterSpacing: 0.4 },
  smsBody: { fontSize: 13, lineHeight: 19, color: COLORS.slate800, fontWeight: "500" },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate200,
    backgroundColor: COLORS.white,
  },
});
