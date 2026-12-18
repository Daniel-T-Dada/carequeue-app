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

import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { QueueEntry } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useHospitalStore } from '@/store/useHospitalStore';
import { useQueueStore } from '@/store/useQueueStore';
import {
    getSocket,
    joinHospitalRoom,
    leaveHospitalRoom,
} from '@/services/socket';
import { StaffHeaderBanner } from '@/components/staff/StaffHeaderBanner';
import { StaffStatsRow } from '@/components/staff/StaffStatsRow';
import { StaffQueueCard } from '@/components/staff/StaffQueueCard';
import { WalkInModal } from '@/components/staff/WalkInModal';

const StaffFrontDeskScreen = () => {
    const user = useAuthStore((s) => s.user);
    const { selectedHospital, fetchHospitalDetails } = useHospitalStore();
    const {
        staffQueue,
        staffStats,
        isLoading,
        isSubmitting,
        fetchStaffDashboard,
        addWalkIn,
        callNextPatient,
        markPatientSeen,
    } = useQueueStore();

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [walkInOpen, setWalkInOpen] = useState(false);

    const hospitalId =
        typeof user?.hospitalId === 'string'
            ? user.hospitalId
            : user?.hospitalId?._id ?? '';

    const hospitalName =
        (typeof user?.hospitalId === 'object' && user?.hospitalId?.name) ||
        selectedHospital?.name ||
        'Hospital Front Desk';

    useEffect(() => {
        if (!hospitalId) return;

        fetchStaffDashboard(hospitalId);
        fetchHospitalDetails(hospitalId);
        joinHospitalRoom(hospitalId);

        const socket = getSocket();
        const handleLiveUpdate = () => {
            fetchStaffDashboard(hospitalId);
        };

        socket.on('queue:updated', handleLiveUpdate);
        socket.on('hospital:updated', handleLiveUpdate);

        return () => {
            socket.off('queue:updated', handleLiveUpdate);
            socket.off('hospital:updated', handleLiveUpdate);
            leaveHospitalRoom(hospitalId);
        };
    }, [hospitalId, fetchStaffDashboard, fetchHospitalDetails]);

    const handleRefresh = useCallback(async () => {
        if (!hospitalId) return;
        setIsRefreshing(true);
        await Promise.all([
            fetchStaffDashboard(hospitalId),
            fetchHospitalDetails(hospitalId),
        ]);
        setIsRefreshing(false);
    }, [hospitalId, fetchStaffDashboard, fetchHospitalDetails]);

    const renderQueueItem = ({ item }: { item: QueueEntry }) => (
        <StaffQueueCard
            entry={item}
            isSubmitting={isSubmitting}
            onCallNext={(queueId) => callNextPatient(queueId, hospitalId)}
            onMarkSeen={(queueId) => markPatientSeen(queueId, hospitalId)}
        />
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <StatusBar style="light" />

            <StaffHeaderBanner
                hospitalName={hospitalName}
                isAcceptingPatients={staffStats.isAcceptingPatients}
            />

            <View style={styles.body}>
                <StaffStatsRow stats={staffStats} />

                {/* Section Header */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Live Patient Queue</Text>

                    <Pressable
                        onPress={() => setWalkInOpen(true)}
                        style={({ pressed }) => [
                            styles.walkInBtn,
                            pressed && styles.walkInBtnPressed,
                        ]}
                    >
                        <Ionicons name="add" size={16} color={COLORS.white} />
                        <Text style={styles.walkInBtnText}>Walk-In</Text>
                    </Pressable>
                  )}
                </View>

                {isLoading && staffQueue.length === 0 ? (
                    <View style={styles.centeredBox}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={styles.loadingText}>Loading live queue...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={staffQueue}
                        keyExtractor={(item) => item._id}
                        renderItem={renderQueueItem}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={handleRefresh}
                                tintColor={COLORS.primary}
                                colors={[COLORS.primary]}
                            />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyCard}>
                                <Ionicons
                                    name="checkmark-circle-outline"
                                    size={36}
                                    color={COLORS.lowWaitText}
                                />
                                <Text style={styles.emptyTitle}>Queue is currently clear</Text>
                                <Text style={styles.emptySubtitle}>
                                    New patient bookings and walk-in registrations will appear here automatically.
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>

            <WalkInModal
                visible={walkInOpen}
                departments={selectedHospital?.departments || []}
                isSubmitting={isSubmitting}
                onClose={() => setWalkInOpen(false)}
                onSubmit={(payload) => addWalkIn(payload, hospitalId)}
            />
        </SafeAreaView>
    );
};

export default StaffFrontDeskScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.slateNavy,
    },
    body: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.md,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: SPACING.lg,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    walkInBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.pill,
        paddingHorizontal: 14,
        paddingVertical: 7,
        gap: 4,
    },
    walkInBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    walkInBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.white,
    },
    listContent: {
        gap: 12,
        paddingBottom: SPACING.xl,
    },
    centeredBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.xl,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    emptyCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
        alignItems: 'center',
        marginTop: SPACING.sm,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginTop: 10,
        marginBottom: 4,
    },
    emptySubtitle: {
        fontSize: 13,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 19,
    },
});
