import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS, RADIUS, SPACING } from "@/constants/theme";
import { useAuthStore } from "@/store/useAuthStore";
import { useHospitalStore } from "@/store/useHospitalStore";
import { useQueueStore } from "@/store/useQueueStore";
import { useToastStore } from "@/store/useToastStore";

//Waiting-time formatter
const getWaitingTime = (createdAt: string) => {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000),
  );

  if (minutes < 1) return "Less than 1m";
  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
};

const FrontDeskDashboard = () => {
  //modal states
  const [isWalkInVisible, setIsWalkInVisible] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [department, setDepartment] = useState("");
  const [urgency, setUrgency] = useState<"standard" | "urgent">("standard");

  // Function to handle adding a walk-in patient
  const handleAddWalkIn = async () => {
    if (!patientName.trim()) {
      useToastStore
        .getState()
        .showToast("Please enter the patient name.", "error");
      return;
    }

    if (!department) {
      useToastStore
        .getState()
        .showToast("Please select a department.", "error");
      return;
    }

    if (!hospitalId) return;

    const success = await addWalkIn(
      {
        patientName: patientName.trim(),
        department,
        urgency,
      },
      hospitalId,
    );

    if (success) {
      setPatientName("");
      setDepartment("");
      setUrgency("standard");
      setIsWalkInVisible(false);
    }
  };

  // Get user and queue data from stores
  const user = useAuthStore((state) => state.user);

  const staffStats = useQueueStore((state) => state.staffStats);

  const staffQueue = useQueueStore((state) => state.staffQueue);

  const callNextPatient = useQueueStore((state) => state.callNextPatient);

  const markPatientSeen = useQueueStore((state) => state.markPatientSeen);
  const fetchStaffDashboard = useQueueStore(
    (state) => state.fetchStaffDashboard,
  );
  const isLoading = useQueueStore((state) => state.isLoading);

  const addWalkIn = useQueueStore((state) => state.addWalkIn);

  const isSubmitting = useQueueStore((state) => state.isSubmitting);

  //Get the latest hospital information
  const selectedHospital = useHospitalStore((state) => state.selectedHospital);

  //Add a status variable to determine if the hospital is accepting patients
  const isAcceptingPatients =
    selectedHospital?.isAcceptingPatients ?? staffStats.isAcceptingPatients;

  const hospitalId =
    typeof user?.hospitalId === "string"
      ? user.hospitalId
      : user?.hospitalId?._id;

  const hospitalName =
    typeof user?.hospitalId === "object" && user?.hospitalId
      ? user.hospitalId.name
      : "Your Hospital";

  useEffect(() => {
    if (hospitalId) {
      fetchStaffDashboard(hospitalId);
      useHospitalStore.getState().fetchHospitalDetails(hospitalId);
    }
  }, [hospitalId, fetchStaffDashboard]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hospital Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.hospitalName}>{hospitalName}</Text>
            <Text style={styles.headerSubtitle}>Front-Desk Queue Manager</Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              !isAcceptingPatients && styles.closedBadge,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                !isAcceptingPatients && styles.closedDot,
              ]}
            />
            <Text style={styles.statusText}>
              {isAcceptingPatients ? "Accepting" : "Closed"}
            </Text>
          </View>
        </View>

        {/* Dashboard Statistics */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.waitingNumber}>{staffStats.waitingCount}</Text>
            <Text style={styles.statLabel}>Waiting</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.servedNumber}>{staffStats.servedToday}</Text>
            <Text style={styles.statLabel}>Served Today</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.averageNumber}>{staffStats.avgWaitMins}m</Text>
            <Text style={styles.statLabel}>Avg Wait</Text>
          </View>
        </View>

        {/* Live Patient Queue */}
        <View style={styles.queueSection}>
          <View style={styles.queueHeader}>
            <Text style={styles.sectionTitle}>Live Patient Queue</Text>

            <Pressable
              style={styles.walkInButton}
              onPress={() => setIsWalkInVisible(true)}
            >
              <Text style={styles.walkInButtonText}>+ Walk-In</Text>
            </Pressable>
          </View>

          <Text style={styles.queueSubtitle}>
            {
              staffQueue.filter(
                (patient) =>
                  patient.status === "waiting" ||
                  patient.status === "in_progress",
              ).length
            }{" "}
            patients in queue
          </Text>

          {isLoading && staffQueue.length === 0 ? (
            <Text style={styles.emptyText}>Loading patient queue...</Text>
          ) : staffQueue.filter(
              (patient) =>
                patient.status === "waiting" ||
                patient.status === "in_progress",
            ).length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>✓</Text>
              <Text style={styles.emptyTitle}>Queue is empty</Text>
              <Text style={styles.emptyText}>
                New patient bookings will appear here.
              </Text>
            </View>
          ) : (
            staffQueue
              .filter(
                (patient) =>
                  patient.status === "waiting" ||
                  patient.status === "in_progress",
              )
              .map((patient) => (
                <View key={patient._id} style={styles.patientCard}>
                  {/* Patient name and ticket */}
                  <View style={styles.patientTopRow}>
                    <Text style={styles.patientName}>
                      {patient.ticketNumber} • {patient.patientName}
                    </Text>

                    {patient.status === "in_progress" && (
                      <View style={styles.inProgressBadge}>
                        <Text style={styles.inProgressText}>In Progress</Text>
                      </View>
                    )}
                  </View>

                  {/* Patient badges */}
                  <View style={styles.badgesRow}>
                    <View
                      style={[
                        styles.badge,
                        patient.urgency === "urgent"
                          ? styles.urgentBadge
                          : styles.standardBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          patient.urgency === "urgent"
                            ? styles.urgentText
                            : styles.standardText,
                        ]}
                      >
                        {patient.urgency === "urgent" ? "Urgent" : "Standard"}
                      </Text>
                    </View>

                    <View style={[styles.badge, styles.bookingBadge]}>
                      <Text style={styles.bookingText}>
                        {patient.bookingSource === "app"
                          ? "App Booking"
                          : "Walk-In"}
                      </Text>
                    </View>
                  </View>

                  {/* Department and waiting time */}
                  <Text style={styles.patientMeta}>
                    {patient.department} • Waiting{" "}
                    {getWaitingTime(patient.createdAt)}
                  </Text>

                  {/* Patient actions */}
                  {patient.status === "waiting" && (
                    <Pressable
                      style={styles.callButton}
                      onPress={() => callNextPatient(patient._id, hospitalId!)}
                      disabled={!hospitalId}
                    >
                      <Text style={styles.callButtonText}>Call Next</Text>
                    </Pressable>
                  )}

                  {patient.status === "in_progress" && (
                    <Pressable
                      style={styles.seenButton}
                      onPress={() => markPatientSeen(patient._id, hospitalId!)}
                      disabled={!hospitalId}
                    >
                      <Text style={styles.seenButtonText}>Mark Seen</Text>
                    </Pressable>
                  )}
                </View>
              ))
          )}
        </View>
      </ScrollView>

      {/* Walk-In Patient Modal */}
      <Modal
        visible={isWalkInVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsWalkInVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setIsWalkInVisible(false)}
          />

          <ScrollView
            style={styles.modalContent}
            contentContainerStyle={styles.modalScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.dragHandle} />

            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Register Walk-In Patient</Text>

                <Text style={styles.modalSubtitle}>
                  Adds directly to live wait-time count
                </Text>
              </View>

              <Pressable
                onPress={() => setIsWalkInVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            {/* Patient Name Input */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Patient Full Name</Text>

              <TextInput
                style={styles.textInput}
                placeholder="e.g., Chinedu Obi"
                placeholderTextColor={COLORS.textSecondary}
                value={patientName}
                onChangeText={setPatientName}
                autoCapitalize="words"
              />
            </View>

            {/* Department Input */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Department</Text>

              <View style={styles.departmentOptions}>
                {[
                  "Emergency / Triage",
                  "General Medicine",
                  "Paediatrics",
                  "Cardiology",
                  "Dental",
                  "Surgery",
                ].map((item) => (
                  <Pressable
                    key={item}
                    style={[
                      styles.departmentOption,
                      department === item && styles.departmentOptionActive,
                    ]}
                    onPress={() => setDepartment(item)}
                  >
                    <Text
                      style={[
                        styles.departmentOptionText,
                        department === item &&
                          styles.departmentOptionTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Patient Priority */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>Patient Priority</Text>

              <View style={styles.priorityContainer}>
                <Pressable
                  style={[
                    styles.priorityOption,
                    urgency === "standard" && styles.standardActive,
                  ]}
                  onPress={() => setUrgency("standard")}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      urgency === "standard" && styles.standardTextActive,
                    ]}
                  >
                    Standard
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.priorityOption,
                    urgency === "urgent" && styles.urgentActive,
                  ]}
                  onPress={() => setUrgency("urgent")}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      urgency === "urgent" && styles.urgentTextActive,
                    ]}
                  >
                    Urgent
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Submit Button */}
            <Pressable
              style={[styles.submitButton, isSubmitting && { opacity: 0.6 }]}
              onPress={handleAddWalkIn}
              disabled={isSubmitting}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Adding Patient..." : "Add to Live Queue"}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default FrontDeskDashboard;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },

  header: {
    backgroundColor: "#0F314D",
    paddingHorizontal: 18,
    paddingVertical: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerText: {
    flex: 1,
    marginRight: 10,
  },

  hospitalName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  headerSubtitle: {
    fontSize: 12,
    color: "#9FB3C8",
    marginTop: 4,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#10B981",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },

  closedBadge: {
    backgroundColor: "#DC2626",
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: "#FFFFFF",
    marginRight: 6,
  },

  closedDot: {
    backgroundColor: "#FFFFFF",
  },

  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },

  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.md,
    gap: 10,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  waitingNumber: {
    fontSize: 21,
    fontWeight: "700",
    color: "#0284C7",
  },

  servedNumber: {
    fontSize: 21,
    fontWeight: "700",
    color: "#10B981",
  },

  averageNumber: {
    fontSize: 21,
    fontWeight: "700",
    color: "#111827",
  },

  statLabel: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 5,
    textAlign: "center",
  },

  queueSection: {
    paddingHorizontal: SPACING.md,
    marginTop: 24,
  },

  queueTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },

  queueSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 10,
  },

  queueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    width: "100%",
  },

  walkInButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    flexShrink: 0,
  },

  walkInButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.slateNavy,
    flex: 1,
    marginRight: 20,
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  emptyIcon: {
    fontSize: 30,
    color: "#10B981",
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },

  emptyText: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 8,
    textAlign: "center",
  },

  patientCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 15,
    marginBottom: 12,
  },

  patientTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },

  patientName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    flexShrink: 1,
  },

  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 9,
  },

  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },

  urgentBadge: {
    backgroundColor: "#FEE2E2",
  },

  standardBadge: {
    backgroundColor: "#E5E7EB",
  },

  bookingBadge: {
    backgroundColor: "#E0F2FE",
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "700",
  },

  urgentText: {
    color: "#DC2626",
  },

  standardText: {
    color: "#4B5563",
  },

  bookingText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#0284C7",
  },

  patientMeta: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 10,
  },

  inProgressBadge: {
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },

  inProgressText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#1D4ED8",
  },

  callButton: {
    backgroundColor: "#0284C7",
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },

  callButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  seenButton: {
    backgroundColor: "#DCFCE7",
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },

  seenButtonText: {
    color: "#059669",
    fontSize: 13,
    fontWeight: "700",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    flexShrink: 1,
  },

  modalScrollContent: {
    padding: 24,
    paddingBottom: 36,
  },

  dragHandle: {
    width: 42,
    height: 5,
    borderRadius: 10,
    backgroundColor: "#D1D5DB",
    alignSelf: "center",
    marginBottom: 22,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.slateNavy,
  },

  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 5,
  },

  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  closeButtonText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },

  formGroup: {
    marginBottom: 20,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.slateNavy,
    marginBottom: 8,
  },

  textInput: {
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.white,
  },

  departmentOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  departmentOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: COLORS.white,
  },

  departmentOptionActive: {
    backgroundColor: COLORS.primaryTint,
    borderColor: COLORS.primary,
  },

  departmentOptionText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },

  departmentOptionTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },

  priorityContainer: {
    flexDirection: "row",
    gap: 12,
  },

  priorityOption: {
    flex: 1,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor: COLORS.white,
  },

  standardActive: {
    backgroundColor: COLORS.primaryTint,
    borderColor: COLORS.primary,
  },

  urgentActive: {
    backgroundColor: "#FCE8EE",
    borderColor: "#E0245E",
  },

  priorityText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  standardTextActive: {
    color: COLORS.primary,
  },

  urgentTextActive: {
    color: "#E0245E",
  },

  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },

  submitButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
  },
});
