import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Linking,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { Toast } from '@/components/Toast';
import { getSocket, joinHospitalRoom, leaveHospitalRoom } from '@/services/socket';
import { useHospitalStore } from '@/store/useHospitalStore';
import { useQueueStore } from '@/store/useQueueStore';
import { useToastStore } from '@/store/useToastStore';
import { CongestionLevel, DepartmentQueueSummary, HospitalDetail, QueueUrgency } from '@/types';

const ICONS = {
    back: require('../../../assets/icons/hospital-details/back.svg'),
    share: require('../../../assets/icons/hospital-details/share.svg'),
    mapPin: require('../../../assets/icons/hospital-details/map-pin.svg'),
    close: require('../../../assets/icons/hospital-details/close.svg'),
    chevronDown: require('../../../assets/icons/hospital-details/chevron-down.svg'),
    ticket: require('../../../assets/icons/hospital-details/ticket.svg'),
};

/** Dot colour for each congestion level (matches the Figma wait-time statuses). */
const CONGESTION_COLOR: Record<CongestionLevel, string> = {
    low: COLORS.lowWaitText,
    moderate: COLORS.moderateText,
    busy: COLORS.busyText,
};

import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Linking,
    Platform,
    Pressable,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {
    SafeAreaView,
    useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { QueueUrgency } from '@/types';
import { useHospitalStore } from '@/store/useHospitalStore';
import { useQueueStore } from '@/store/useQueueStore';
import { useToastStore } from '@/store/useToastStore';
import {
    getSocket,
    joinHospitalRoom,
    leaveHospitalRoom,
} from '@/services/socket';
import { HospitalHeroCard } from '@/components/hospital/HospitalHeroCard';
import { DepartmentQueueCard } from '@/components/hospital/DepartmentQueueCard';
import { JoinQueueModal } from '@/components/hospital/JoinQueueModal';

const HospitalDetailsScreen = () => {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const { selectedHospital, isLoading, fetchHospitalDetails } = useHospitalStore();
    const { joinQueue, isSubmitting } = useQueueStore();
    const showToast = useToastStore((s) => s.showToast);

    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [isModalVisible, setIsModalVisible] = useState(false);

    useEffect(() => {
        if (!id) return;

        fetchHospitalDetails(id);
        joinHospitalRoom(id);

        const socket = getSocket();
        const handleLiveRefresh = () => {
            fetchHospitalDetails(id);
        };

        socket.on('queue:updated', handleLiveRefresh);
        socket.on('hospital:updated', handleLiveRefresh);

        return () => {
            socket.off('queue:updated', handleLiveRefresh);
            socket.off('hospital:updated', handleLiveRefresh);
            leaveHospitalRoom(id);
        };
    }, [id, fetchHospitalDetails]);

    useEffect(() => {
        if (
            selectedHospital &&
            selectedHospital._id === id &&
            selectedHospital.departmentQueues.length > 0 &&
            !selectedHospital.departmentQueues.some(
                (d) => d.department === selectedDepartment
            )
        ) {
            setSelectedDepartment(selectedHospital.departmentQueues[0].department);
        }
    }, [selectedHospital, id, selectedDepartment]);

    const handleOpenMaps = () => {
        if (!selectedHospital) return;

        const [lng, lat] = selectedHospital.location.coordinates;
        const label = encodeURIComponent(selectedHospital.name);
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

    const handleShare = async () => {
        if (!selectedHospital) return;

        try {
            await Share.share({
                message: `${selectedHospital.name} (${selectedHospital.address}) — Current est. wait: ~${selectedHospital.estimatedWaitMins} mins via CareQueue.`,
            });
        } catch {
            // User dismissed share sheet
        }
    };

    const handleConfirmJoin = async (payload: {
        urgency: QueueUrgency;
        symptomNote: string;
    }) => {
        if (!selectedHospital || !selectedDepartment) return;

        const success = await joinQueue({
            hospitalId: selectedHospital._id,
            department: selectedDepartment,
            urgency: payload.urgency,
            symptomNote: payload.symptomNote,
        });

        if (success) {
            setIsModalVisible(false);
            router.push('/(patient)/(tabs)/my-queue');
        }
    };

    const isHospitalReady = selectedHospital && selectedHospital._id === id;

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            {/* Top Navigation Bar */}
            <View style={styles.topBar}>
                <Pressable
                    onPress={() =>
                        router.canGoBack()
                            ? router.back()
                            : router.replace('/(patient)/(tabs)')
                    }
                    hitSlop={12}
                    style={styles.iconBtn}
                >
                    <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
                </Pressable>

                <Pressable
                    onPress={handleShare}
                    hitSlop={12}
                    style={styles.iconBtn}
                    disabled={!isHospitalReady}
                >
                    <Ionicons
                        name="share-social-outline"
                        size={22}
                        color={COLORS.textPrimary}
                    />
                </Pressable>
            </View>

            {isLoading && !isHospitalReady ? (
                <View style={styles.centeredBox}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.loadingText}>Loading live queues...</Text>
                </View>
            ) : !isHospitalReady ? (
                <View style={styles.centeredBox}>
                    <Text style={styles.loadingText}>Hospital details unavailable.</Text>
                </View>
            ) : (
                <>
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <HospitalHeroCard
                            name={selectedHospital.name}
                            address={selectedHospital.address}
                            isAcceptingPatients={selectedHospital.isAcceptingPatients}
                            onOpenMaps={handleOpenMaps}
                        />

                        <Text style={styles.sectionTitle}>Live Department Queues</Text>

                        <View style={styles.departmentList}>
                            {selectedHospital.departmentQueues.map((dept) => (
                                <DepartmentQueueCard
                                    key={dept.department}
                                    item={dept}
                                    selected={dept.department === selectedDepartment}
                                    onSelect={setSelectedDepartment}
                                />
                            ))}
                        </View>

                        <Text style={styles.footnote}>
                            Wait times update live as patients check in and complete visits.
                        </Text>
                    </ScrollView>

                    {/* Pinned Bottom CTA with Safe Area Padding */}
                    <View
                        style={[
                            styles.footerBar,
                            { paddingBottom: Math.max(insets.bottom, 14) + 4 },
                        ]}
                    >
                        <Pressable
                            onPress={() => setIsModalVisible(true)}
                            disabled={
                                !selectedHospital.isAcceptingPatients || !selectedDepartment
                            }
                            style={({ pressed }) => [
                                styles.joinBtn,
                                pressed && styles.joinBtnPressed,
                                (!selectedHospital.isAcceptingPatients ||
                                    !selectedDepartment) &&
                                styles.joinBtnDisabled,
                            ]}
                        >
                            <Text style={styles.joinBtnText}>
                                {selectedHospital.isAcceptingPatients
                                    ? 'Join Queue'
                                    : 'Facility At Capacity'}
                            </Text>
                        </Pressable>
                    </View>

                    <JoinQueueModal
                        visible={isModalVisible}
                        hospitalName={selectedHospital.name}
                        departmentQueues={selectedHospital.departmentQueues}
                        selectedDepartment={selectedDepartment}
                        onSelectDepartment={setSelectedDepartment}
                        isSubmitting={isSubmitting}
                        onClose={() => setIsModalVisible(false)}
                        onConfirm={handleConfirmJoin}
                    />
                </>
            )}
        </SafeAreaView>
    );
};

export default HospitalDetailsScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        paddingHorizontal: SPACING.md,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    iconBtn: {
        width: 38,
        height: 38,
        borderRadius: RADIUS.pill,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollContent: {
        padding: SPACING.md,
        paddingBottom: SPACING.xl,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginTop: SPACING.lg,
        marginBottom: 12,
    },
    departmentList: {
        gap: 12,
    },
    footnote: {
        fontSize: 12,
        color: COLORS.textSecondary,
        lineHeight: 18,
        marginTop: 14,
    },
    footerBar: {
        backgroundColor: COLORS.surface,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        paddingTop: 12,
    },
    joinBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 16,
        alignItems: 'center',
    },
    joinBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    joinBtnDisabled: {
        opacity: 0.55,
    },
    joinBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.white,
    },
    centeredBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.lg,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: COLORS.textSecondary,
    },
});
