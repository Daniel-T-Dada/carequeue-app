

import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Linking,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { COLORS, SPACING } from '@/constants/theme';
import { useQueueStore } from '@/store/useQueueStore';
import { useToastStore } from '@/store/useToastStore';
import {
    getSocket,
    joinHospitalRoom,
    leaveHospitalRoom,
} from '@/services/socket';
import { ActiveQueueTicketCard } from '@/components/queue/ActiveQueueTicketCard';
import { EmptyQueueState } from '@/components/queue/EmptyQueueState';
import { PastVisitCard } from '@/components/queue/PastVisitCard';
import { CancelQueueModal } from '@/components/queue/CancelQueueModal';

const MyQueueScreen = () => {
    const router = useRouter();
    const {
        activePass,
        pastVisits,
        isLoading,
        isSubmitting,
        fetchMyActivePass,
        fetchMyHistory,
        cancelMyPass,
    } = useQueueStore();
    const showToast = useToastStore((s) => s.showToast);

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [cancelModalOpen, setCancelModalOpen] = useState(false);

    // Refresh active pass & visit history whenever tab gains focus
    useFocusEffect(
        useCallback(() => {
            fetchMyActivePass();
            fetchMyHistory();
        }, [fetchMyActivePass, fetchMyHistory])
    );

    // Listen to live hospital queue updates while patient holds an active pass
    useEffect(() => {
        const hospitalId = activePass?.hospital._id;
        if (!hospitalId) return;

        joinHospitalRoom(hospitalId);
        const socket = getSocket();

        const handleLiveUpdate = () => {
            fetchMyActivePass();
            fetchMyHistory();
        };

        socket.on('queue:updated', handleLiveUpdate);

        return () => {
            socket.off('queue:updated', handleLiveUpdate);
            leaveHospitalRoom(hospitalId);
        };
    }, [activePass?.hospital._id, fetchMyActivePass, fetchMyHistory]);

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await Promise.all([fetchMyActivePass(), fetchMyHistory()]);
        setIsRefreshing(false);
    }, [fetchMyActivePass, fetchMyHistory]);

    const handleOpenMaps = () => {
        if (!activePass) return;

        const [lng, lat] = activePass.hospital.location.coordinates;
        const label = encodeURIComponent(activePass.hospital.name);
        const url = Platform.select({
            ios: `maps:0,0?q=${label}@${lat},${lng}`,
            android: `geo:0,0?q=${lat},${lng}(${label})`,
        });

        if (url) {
            Linking.openURL(url).catch(() => {
                showToast('Unable to open maps application on this device.', 'error');
            });
        }
    };

    const handleConfirmCancel = async () => {
        if (!activePass) return;

        const ok = await cancelMyPass(activePass._id);
        if (ok) {
            setCancelModalOpen(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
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
                <Text style={styles.screenTitle}>My Queue</Text>

                {isLoading && !activePass ? (
                    <View style={styles.loadingBox}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={styles.loadingText}>Checking your queue status...</Text>
                    </View>
                ) : activePass ? (
                    <ActiveQueueTicketCard
                        pass={activePass}
                        onOpenMaps={handleOpenMaps}
                        onRequestCancel={() => setCancelModalOpen(true)}
                    />
                ) : (
                            <EmptyQueueState
                                onBrowseHospitals={() => router.push('/(patient)/(tabs)/index')}
                            />
                )}

                {/* Past Visits Section */}
                {pastVisits.length > 0 && (
                    <View style={styles.historySection}>
                        <Text style={styles.sectionTitle}>Recent Visits</Text>
                        <View style={styles.historyList}>
                            {pastVisits.map((entry) => (
                                <PastVisitCard key={entry._id} entry={entry} />
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>

            {activePass && (
                <CancelQueueModal
                    visible={cancelModalOpen}
                    ticketNumber={activePass.ticketNumber}
                    hospitalName={activePass.hospital.name}
                    isSubmitting={isSubmitting}
                    onClose={() => setCancelModalOpen(false)}
                    onConfirmCancel={handleConfirmCancel}
                />
            )}
        </SafeAreaView>
    );
};

export default MyQueueScreen;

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
    historySection: {
        marginTop: SPACING.lg,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 12,
    },
    historyList: {
        gap: 10,
    },
});