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

import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useHospitalStore } from '@/store/useHospitalStore';
import { useQueueStore } from '@/store/useQueueStore';
import { HospitalFacilityCard } from '@/components/staff/HospitalFacilityCard';
import { QueueConfigurationCard } from '@/components/staff/QueueConfigurationCard';

const HospitalSettingsScreen = () => {
    const { user, signOut } = useAuthStore();
    const {
        selectedHospital,
        isLoading,
        fetchHospitalDetails,
        updateHospitalSettings,
    } = useHospitalStore();
    const { staffStats, fetchStaffDashboard } = useQueueStore();

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const hospitalId =
        typeof user?.hospitalId === 'string'
            ? user.hospitalId
            : user?.hospitalId?._id ?? '';

    useEffect(() => {
        if (hospitalId && (!selectedHospital || selectedHospital._id !== hospitalId)) {
            fetchHospitalDetails(hospitalId);
        }
    }, [hospitalId, selectedHospital, fetchHospitalDetails]);

    const handleRefresh = useCallback(async () => {
        if (!hospitalId) return;
        setIsRefreshing(true);
        await fetchHospitalDetails(hospitalId);
        setIsRefreshing(false);
    }, [hospitalId, fetchHospitalDetails]);

    const handleToggleAccepting = async (nextValue: boolean) => {
        if (!hospitalId || isUpdating) return;
        setIsUpdating(true);
        const ok = await updateHospitalSettings(hospitalId, {
            isAcceptingPatients: nextValue,
        });
        if (ok) {
            await fetchStaffDashboard(hospitalId);
        }
        setIsUpdating(false);
    };

    const handleChangeConsultationMins = async (nextMins: number) => {
        if (!hospitalId || isUpdating) return;
        setIsUpdating(true);
        const ok = await updateHospitalSettings(hospitalId, {
            avgConsultationMins: nextMins,
        });
        if (ok) {
            await fetchStaffDashboard(hospitalId);
        }
        setIsUpdating(false);
    };

    const hospitalName =
        (selectedHospital?._id === hospitalId && selectedHospital?.name) ||
        (typeof user?.hospitalId === 'object' && user?.hospitalId?.name) ||
        'Assigned Facility';

    const hospitalAddress =
        (selectedHospital?._id === hospitalId && selectedHospital?.address) ||
        (typeof user?.hospitalId === 'object' && user?.hospitalId?.address) ||
        'Loading facility address...';

    const isAcceptingPatients =
        selectedHospital?._id === hospitalId
            ? selectedHospital.isAcceptingPatients
            : staffStats.isAcceptingPatients;

    const avgConsultationMins =
        selectedHospital?._id === hospitalId
            ? selectedHospital.avgConsultationMins
            : 15;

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
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <StatusBar style="dark" />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor={COLORS.primary}
                        colors={[COLORS.primary]}
                    />
                }
            >
                <Text style={styles.screenTitle}>Hospital Settings</Text>

                {isLoading && !selectedHospital ? (
                    <View style={styles.loadingBox}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={styles.loadingText}>Loading facility settings...</Text>
                    </View>
                ) : (
                    <View style={styles.stack}>
                        <HospitalFacilityCard
                            name={hospitalName}
                            address={hospitalAddress}
                        />

                        <QueueConfigurationCard
                            isAcceptingPatients={isAcceptingPatients}
                            avgConsultationMins={avgConsultationMins}
                            staffName={user?.fullName || 'Staff Member'}
                            staffBadgeId={user?.staffBadgeId}
                            isUpdating={isUpdating}
                            onToggleAccepting={handleToggleAccepting}
                            onChangeConsultationMins={handleChangeConsultationMins}
                        />

                        <Pressable
                            onPress={signOut}
                            style={({ pressed }) => [
                                styles.signOutCard,
                                pressed && styles.signOutCardPressed,
                            ]}
                        >
                            <Text style={styles.signOutText}>Sign Out</Text>
                        </Pressable>
                    </View>
                )}
            </ScrollView>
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

export default HospitalSettingsScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        padding: SPACING.md,
        paddingBottom: SPACING.xl,
    },
    screenTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.textPrimary,
        letterSpacing: -0.4,
        marginBottom: SPACING.md,
    },
    loadingBox: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.xl,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    stack: {
        gap: 14,
    },
    signOutCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    signOutCardPressed: {
        backgroundColor: COLORS.busyBg,
        borderColor: '#F5B8CA',
    },
    signOutText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.busyText,
    },
});
