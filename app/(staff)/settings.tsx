import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useHospitalStore } from '@/store/useHospitalStore';

const MIN_TIME = 5;
const MAX_TIME = 60;
const STEP = 5;
const SAVE_DELAY_MS = 500;

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  const selectedHospital = useHospitalStore((s) => s.selectedHospital);
  const isLoading = useHospitalStore((s) => s.isLoading);
  const fetchHospitalDetails = useHospitalStore((s) => s.fetchHospitalDetails);
  const updateHospitalSettings = useHospitalStore((s) => s.updateHospitalSettings);

  const hospitalId =
    typeof user?.hospitalId === 'string' ? user.hospitalId : user?.hospitalId?._id ?? '';

  const [accepting, setAccepting] = useState(true);
  const [consultTime, setConsultTime] = useState(15);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingMins = useRef<number | null>(null);

  // Copy the server values into local state (used on load and after a failed save).
  const syncFromStore = useCallback(() => {
    const h = useHospitalStore.getState().selectedHospital;
    if (!h) return;
    if (typeof h.isAcceptingPatients === 'boolean') setAccepting(h.isAcceptingPatients);
    if (typeof h.avgConsultationMins === 'number') setConsultTime(h.avgConsultationMins);
  }, []);

  // Load hospital details on mount.
  useEffect(() => {
    if (!hospitalId) return;
    fetchHospitalDetails(hospitalId).then(syncFromStore);
  }, [hospitalId, fetchHospitalDetails, syncFromStore]);

  // Send any pending stepper change if the user leaves the screen early.
  useEffect(() => {
    return () => {
      if (saveTimer.current && pendingMins.current !== null && hospitalId) {
        clearTimeout(saveTimer.current);
        updateHospitalSettings(hospitalId, { avgConsultationMins: pendingMins.current });
      }
    };
  }, [hospitalId, updateHospitalSettings]);

  const saveSettings = useCallback(
    async (payload: { isAcceptingPatients?: boolean; avgConsultationMins?: number }) => {
      if (!hospitalId) return;
      const ok = await updateHospitalSettings(hospitalId, payload);
      // On failure the store still holds the last saved values, so this reverts the screen.
      if (!ok) syncFromStore();
    },
    [hospitalId, updateHospitalSettings, syncFromStore],
  );

  const handleToggle = (next: boolean) => {
    setAccepting(next); // instant feedback
    saveSettings({ isAcceptingPatients: next });
  };

  const handleStep = (delta: number) => {
    const next = Math.min(MAX_TIME, Math.max(MIN_TIME, consultTime + delta));
    if (next === consultTime) return;
    setConsultTime(next);
    pendingMins.current = next;

    // Debounce: several taps on +/- send a single request.
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveTimer.current = null;
      pendingMins.current = null;
      saveSettings({ avgConsultationMins: next });
    }, SAVE_DELAY_MS);
  };

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!selectedHospital) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loading}>
          {isLoading ? (
            <>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading hospital settings…</Text>
            </>
          ) : (
            <>
              <Text style={styles.loadingText}>Couldn’t load hospital settings.</Text>
              <Pressable
                onPress={() => hospitalId && fetchHospitalDetails(hospitalId).then(syncFromStore)}
                accessibilityRole="button"
                style={styles.retryBtn}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Hospital Settings</Text>

        {/* Hospital card */}
        <View style={[styles.card, styles.hospitalCard]}>
          <View style={styles.hospitalIcon}>
            <MaterialCommunityIcons name="hospital-building" size={28} color={COLORS.primary} />
          </View>
          <View style={styles.hospitalText}>
            <Text style={styles.hospitalName}>{selectedHospital.name}</Text>
            <Text style={styles.hospitalAddress}>{selectedHospital.address}</Text>
          </View>
        </View>

        {/* Queue configuration */}
        <View style={[styles.card, styles.configCard]}>
          <Text style={styles.sectionTitle}>Queue Configuration</Text>
          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Accepting New Queue Bookings</Text>
              <Text style={styles.rowHint}>Turn off if emergency room is at maximum capacity.</Text>
            </View>
            <Switch
              value={accepting}
              onValueChange={handleToggle}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
              ios_backgroundColor={COLORS.border}
              accessibilityLabel="Accepting new queue bookings"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={[styles.rowLabel, styles.consultLabel]}>Avg. Consultation Time</Text>
            <View style={styles.stepper}>
              <StepButton
                icon="remove"
                label="Decrease consultation time"
                disabled={consultTime <= MIN_TIME}
                onPress={() => handleStep(-STEP)}
              />
              <Text style={styles.stepValue}>{consultTime} mins</Text>
              <StepButton
                icon="add"
                label="Increase consultation time"
                disabled={consultTime >= MAX_TIME}
                onPress={() => handleStep(STEP)}
              />
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.staffRow}>
            <MaterialCommunityIcons
              name="card-account-details-outline"
              size={22}
              color={COLORS.textSecondary}
            />
            <Text style={styles.staffText}>
              Logged in as {user?.fullName ?? 'Staff'}
              {user?.staffBadgeId ? ` • Staff ID #${user.staffBadgeId}` : ''}
            </Text>
          </View>
        </View>

        {/* Sign out */}
        <Pressable
          onPress={handleSignOut}
          disabled={isSigningOut}
          accessibilityRole="button"
          style={({ pressed }) => [styles.card, styles.signOut, pressed && styles.signOutPressed]}
        >
          {isSigningOut ? (
            <ActivityIndicator color={COLORS.busyText} />
          ) : (
            <Text style={styles.signOutText}>Sign Out</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'add' | 'remove';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.stepBtn,
        pressed && { backgroundColor: COLORS.primaryBorder },
        disabled && { opacity: 0.4 },
      ]}
    >
      <Ionicons name={icon} size={20} color={COLORS.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xl },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  loadingText: { fontSize: 14, color: COLORS.textSecondary },
  retryBtn: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.pill,
  },
  retryText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  title: { fontSize: 30, fontWeight: '700', color: COLORS.textPrimary, marginBottom: SPACING.lg },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  hospitalCard: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, marginBottom: SPACING.lg },
  hospitalIcon: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  hospitalText: { flex: 1 },
  hospitalName: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  hospitalAddress: { fontSize: 16, color: COLORS.textSecondary, marginTop: SPACING.xs, lineHeight: 24 },

  configCard: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg, marginBottom: SPACING.lg },
  sectionTitle: { fontSize: 22, fontWeight: '600', color: COLORS.textPrimary, marginBottom: SPACING.md },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.md },

  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowText: { flex: 1, paddingRight: SPACING.md },
  rowLabel: { fontSize: 17, fontWeight: '600', color: COLORS.textPrimary },
  rowHint: { fontSize: 14, color: COLORS.textSecondary, marginTop: SPACING.xs, lineHeight: 20 },
  consultLabel: { flex: 1, fontSize: 15 },

  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { minWidth: 76, textAlign: 'center', fontSize: 18, fontWeight: '600', color: COLORS.textPrimary },

  staffRow: { flexDirection: 'row', alignItems: 'center' },
  staffText: { flex: 1, fontSize: 14, fontWeight: '500', color: COLORS.textSecondary, marginLeft: SPACING.sm },

  signOut: { paddingVertical: SPACING.md + 2, alignItems: 'center', minHeight: 56, justifyContent: 'center' },
  signOutPressed: { backgroundColor: COLORS.busyBg },
  signOutText: { fontSize: 18, fontWeight: '700', color: COLORS.busyText },
});
