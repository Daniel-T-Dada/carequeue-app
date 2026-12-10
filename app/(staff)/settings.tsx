import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS, RADIUS, SPACING } from "@/constants/theme";
import { useAuthStore } from "@/store/useAuthStore";
import { useHospitalStore } from "@/store/useHospitalStore";

const HospitalSettings = () => {
  const { user, signOut } = useAuthStore();

  const selectedHospital = useHospitalStore((state) => state.selectedHospital);
  const fetchHospitalDetails = useHospitalStore(
    (state) => state.fetchHospitalDetails,
  );
  const updateHospitalSettings = useHospitalStore(
    (state) => state.updateHospitalSettings,
  );
  const isLoading = useHospitalStore((state) => state.isLoading);
  const isSavingSettings = useHospitalStore((state) => state.isSavingSettings);

  const hospitalId =
    typeof user?.hospitalId === "string"
      ? user.hospitalId
      : user?.hospitalId?._id;

  const [acceptingPatientsDraft, setAcceptingPatientsDraft] = useState<
    boolean | null
  >(null);

  const [consultationMinsDraft, setConsultationMinsDraft] = useState<
    number | null
  >(null);

  const isAcceptingPatients =
    acceptingPatientsDraft ?? selectedHospital?.isAcceptingPatients ?? true;

  const avgConsultationMins =
    consultationMinsDraft ?? selectedHospital?.avgConsultationMins ?? 15;

  useEffect(() => {
    if (hospitalId) {
      fetchHospitalDetails(hospitalId);
    }
  }, [hospitalId, fetchHospitalDetails]);

  const handleSaveSettings = async () => {
    if (!hospitalId) return;

    const success = await updateHospitalSettings(hospitalId, {
      isAcceptingPatients,
      avgConsultationMins,
    });

    if (success) {
      setAcceptingPatientsDraft(null);
      setConsultationMinsDraft(null);
    }
  };

  const changeConsultationTime = (amount: number) => {
    setConsultationMinsDraft(
      Math.min(120, Math.max(5, avgConsultationMins + amount)),
    );
  };

  if (isLoading && !selectedHospital) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading hospital settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Hospital Settings</Text>
          <Text style={styles.headerSubtitle}>
            Manage your hospital&apos;s queue and capacity.
          </Text>
        </View>

        {/* Hospital Information */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Hospital Information</Text>

          <Text style={styles.hospitalName}>
            {selectedHospital?.name ?? "Hospital"}
          </Text>

          <Text style={styles.hospitalAddress}>
            {selectedHospital?.address ?? "Address unavailable"}
          </Text>

          <Text style={styles.hospitalCity}>
            {selectedHospital?.city ?? ""}
          </Text>
        </View>

        {/* Patient Acceptance */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Patient Acceptance</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Accepting New Patients</Text>
              <Text style={styles.settingDescription}>
                {isAcceptingPatients
                  ? "Your hospital is open to new queue registrations."
                  : "New patient registrations are currently paused."}
              </Text>
            </View>

            <Switch
              value={isAcceptingPatients}
              onValueChange={setAcceptingPatientsDraft}
              trackColor={{
                false: COLORS.border,
                true: COLORS.lowWaitText,
              }}
              thumbColor={COLORS.white}
            />
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: isAcceptingPatients
                  ? COLORS.lowWaitBg
                  : COLORS.busyBg,
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: isAcceptingPatients
                    ? COLORS.lowWaitText
                    : COLORS.busyText,
                },
              ]}
            >
              {isAcceptingPatients
                ? "● Accepting Patients"
                : "● Not Accepting Patients"}
            </Text>
          </View>
        </View>

        {/* Consultation Time */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Consultation Duration</Text>

          <Text style={styles.settingDescription}>
            Set the average time spent attending to each patient.
          </Text>

          <View style={styles.stepper}>
            <Pressable
              style={styles.stepperButton}
              onPress={() => changeConsultationTime(-5)}
              disabled={avgConsultationMins <= 5}
            >
              <Text style={styles.stepperButtonText}>−</Text>
            </Pressable>

            <View style={styles.timeDisplay}>
              <Text style={styles.timeValue}>{avgConsultationMins}</Text>
              <Text style={styles.timeLabel}>minutes</Text>
            </View>

            <Pressable
              style={styles.stepperButton}
              onPress={() => changeConsultationTime(5)}
              disabled={avgConsultationMins >= 120}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </Pressable>
          </View>

          <Text style={styles.helperText}>
            Minimum: 5 minutes • Maximum: 120 minutes
          </Text>
        </View>

        {/* Save Button */}
        <Pressable
          style={[styles.saveButton, isSavingSettings && styles.disabledButton]}
          onPress={handleSaveSettings}
          disabled={isSavingSettings || !hospitalId}
        >
          {isSavingSettings ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.saveButtonText}>Save Settings</Text>
          )}
        </Pressable>

        {/* Sign Out */}
        <Pressable onPress={signOut} style={styles.signOutButton}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HospitalSettings;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    width: "100%",
    maxWidth: 700,
    alignSelf: "center",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.slateNavy,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.slateNavy,
    marginBottom: 16,
  },
  hospitalName: {
    fontSize: 19,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  hospitalAddress: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  hospitalCity: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  settingDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: 5,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    marginTop: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 28,
    marginTop: 24,
  },
  stepperButton: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryTint,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonText: {
    fontSize: 26,
    fontWeight: "600",
    color: COLORS.primary,
  },
  timeDisplay: {
    alignItems: "center",
    minWidth: 90,
  },
  timeValue: {
    fontSize: 34,
    fontWeight: "800",
    color: COLORS.slateNavy,
  },
  timeLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 16,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: "center",
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
  },
  signOutButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 8,
  },
  signOutText: {
    color: COLORS.busyText,
    fontSize: 14,
    fontWeight: "700",
  },
});
