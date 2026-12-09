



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
};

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