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

/** e.g. "2 waiting • ~15 mins wait", or "No one waiting" when the queue is empty. */
const formatQueueSummary = (waitingCount: number, estimatedWaitMins: number): string =>
    waitingCount === 0
        ? 'No one waiting'
        : `${waitingCount} waiting • ~${estimatedWaitMins} mins wait`;

/** Dropdown label, e.g. "Emergency / Triage (~15 mins)" or "Pediatrics (no wait)". */
const formatDepartmentOption = (dept: DepartmentQueueSummary): string =>
    `${dept.department} (${dept.waitingCount === 0 ? 'no wait' : `~${dept.estimatedWaitMins} mins`})`;

const buildMapsUrls = (hospital: HospitalDetail): { native: string | null; web: string } => {
    const [lng, lat] = hospital.location.coordinates;
    const label = encodeURIComponent(hospital.name);
    const web = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

    if (Platform.OS === 'ios') return { native: `maps://?q=${label}&ll=${lat},${lng}`, web };
    if (Platform.OS === 'android') return { native: `geo:${lat},${lng}?q=${lat},${lng}(${label})`, web };
    return { native: null, web };
};

const HospitalDetailsScreen = () => {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const selectedHospital = useHospitalStore((s) => s.selectedHospital);
    const isLoading = useHospitalStore((s) => s.isLoading);
    const fetchHospitalDetails = useHospitalStore((s) => s.fetchHospitalDetails);
    const joinQueue = useQueueStore((s) => s.joinQueue);
    const isSubmitting = useQueueStore((s) => s.isSubmitting);
    const showToast = useToastStore((s) => s.showToast);

    // The store keeps the last hospital opened; only use it if it's this one.
    const hospital = selectedHospital?._id === id ? selectedHospital : null;

    const [pickedDepartment, setPickedDepartment] = useState<string | null>(null);
    const [isSheetOpen, setSheetOpen] = useState(false);
    // Which hospital id has finished its first fetch, so we only show the error state after a real attempt.
    const [loadedId, setLoadedId] = useState<string | null>(null);

    const loadHospital = useCallback(() => {
        if (!id) return;
        fetchHospitalDetails(id).then(() => setLoadedId(id));
    }, [id, fetchHospitalDetails]);

    useEffect(() => {
        loadHospital();
    }, [loadHospital]);

    // Live wait times: refetch whenever the backend reports a change at this hospital.
    useEffect(() => {
        if (!id) return;
        const socket = getSocket();
        const handleUpdate = (payload?: { hospitalId?: string }) => {
            if (!payload?.hospitalId || payload.hospitalId === id) fetchHospitalDetails(id);
        };

        joinHospitalRoom(id);
        socket.on('queue:updated', handleUpdate);
        socket.on('hospital:updated', handleUpdate);

        return () => {
            socket.off('queue:updated', handleUpdate);
            socket.off('hospital:updated', handleUpdate);
            leaveHospitalRoom(id);
        };
    }, [id, fetchHospitalDetails]);

    // Default to the first department, and fall back to it if a live refresh drops the picked one.
    const departments = hospital?.departmentQueues ?? [];
    const selectedDepartment = departments.some((d) => d.department === pickedDepartment)
        ? pickedDepartment
        : departments[0]?.department ?? null;

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/(patient)/(tabs)');
    };

    const handleShare = async () => {
        if (!hospital) return;
        try {
            await Share.share({
                message: `${hospital.name}, ${hospital.address}. Current wait is about ${hospital.estimatedWaitMins} mins on CareQueue.`,
            });
        } catch {
            showToast('Sharing is not available on this device.', 'info');
        }
    };

    const handleOpenMaps = async () => {
        if (!hospital) return;
        const { native, web } = buildMapsUrls(hospital);
        try {
            await Linking.openURL(native ?? web);
        } catch {
            try {
                await Linking.openURL(web);
            } catch {
                showToast('Could not open maps.', 'error');
            }
        }
    };

    const handleConfirm = async (submission: JoinQueueSubmission) => {
        if (!hospital) return;
        const joined = await joinQueue({
            hospitalId: hospital._id,
            department: submission.department,
            urgency: submission.urgency,
            symptomNote: submission.symptomNote || undefined,
        });
        if (joined) {
            setSheetOpen(false);
            router.navigate('/(patient)/(tabs)/my-queue');
        }
    };

    if (!hospital) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={[styles.topBar, styles.topBarStandalone]}>
                    <IconButton icon={ICONS.back} size={24} label="Go back" onPress={goBack} />
                </View>
                <View style={styles.centerState}>
                    {isLoading || loadedId !== id ? (
                        <ActivityIndicator color={COLORS.primary} />
                    ) : (
                        <>
                            <Text style={styles.stateText}>We couldn&apos;t load this hospital.</Text>
                            <Pressable
                                onPress={loadHospital}
                                accessibilityRole="button"
                                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
                            >
                                <Text style={styles.retryText}>Try again</Text>
                            </Pressable>
                        </>
                    )}
                </View>
            </SafeAreaView>
        );
    }

    const isAccepting = hospital.isAcceptingPatients;
    const canJoin = isAccepting && hospital.departmentQueues.length > 0;

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.topBar}>
                    <IconButton icon={ICONS.back} size={24} label="Go back" onPress={goBack} />
                    <IconButton icon={ICONS.share} size={22} label="Share hospital" onPress={handleShare} />
                </View>

                {/* Hero summary card */}
                <View style={styles.heroCard}>
                    <View style={styles.heroHeader}>
                        <View
                            style={[
                                styles.statusBadge,
                                { backgroundColor: isAccepting ? COLORS.lowWaitBg : COLORS.busyBg },
                            ]}
                        >
                            <View
                                style={[
                                    styles.statusDot,
                                    { backgroundColor: isAccepting ? COLORS.lowWaitText : COLORS.busyText },
                                ]}
                            />
                            <Text
                                style={[
                                    styles.statusText,
                                    { color: isAccepting ? COLORS.lowWaitText : COLORS.busyText },
                                ]}
                            >
                                {isAccepting ? 'Open • Accepting Patients' : 'At Capacity • Not Accepting'}
                            </Text>
                        </View>
                        <Text style={styles.hospitalName}>{hospital.name}</Text>
                        <Text style={styles.address}>{hospital.address}</Text>
                    </View>

                    <Pressable
                        onPress={handleOpenMaps}
                        accessibilityRole="link"
                        style={({ pressed }) => [styles.mapsButton, pressed && styles.pressed]}
                    >
                        <Image source={ICONS.mapPin} style={styles.icon18} contentFit="contain" />
                        <Text style={styles.mapsText}>Open in Maps</Text>
                    </Pressable>
                </View>

                {/* Live department queues */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Live Department Queues</Text>

                    <View style={styles.departmentList} accessibilityRole="radiogroup">
                        {hospital.departmentQueues.map((dept) => {
                            const isSelected = dept.department === selectedDepartment;
                            return (
                                <Pressable
                                    key={dept.department}
                                    onPress={() => setPickedDepartment(dept.department)}
                                    accessibilityRole="radio"
                                    accessibilityState={{ checked: isSelected }}
                                    style={[styles.departmentCard, isSelected && styles.departmentCardSelected]}
                                >
                                    <View style={styles.departmentInfo}>
                                        <View style={styles.departmentNameRow}>
                                            <View
                                                style={[
                                                    styles.congestionDot,
                                                    { backgroundColor: CONGESTION_COLOR[dept.congestionLevel] },
                                                ]}
                                            />
                                            <Text style={styles.departmentName}>{dept.department}</Text>
                                        </View>
                                        <Text style={styles.departmentMeta}>
                                            {formatQueueSummary(dept.waitingCount, dept.estimatedWaitMins)}
                                        </Text>
                                    </View>
                                    <View style={[styles.radio, isSelected && styles.radioSelected]}>
                                        {isSelected && <View style={styles.radioDot} />}
                                    </View>
                                </Pressable>
                            );
                        })}

                        {hospital.departmentQueues.length === 0 && (
                            <Text style={styles.stateText}>No departments are listed for this hospital yet.</Text>
                        )}
                    </View>

                    <Text style={styles.disclaimer}>
                        Wait times update live as patients check in and complete visits.
                    </Text>
                </View>
            </ScrollView>

            {/* Sticky footer */}
            <View style={[styles.footer, { paddingBottom: SPACING.md + insets.bottom }]}>
                <Pressable
                    onPress={() => setSheetOpen(true)}
                    disabled={!canJoin}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !canJoin }}
                    style={({ pressed }) => [
                        styles.primaryButton,
                        pressed && styles.primaryButtonPressed,
                        !canJoin && styles.disabled,
                    ]}
                >
                    <Text style={styles.primaryButtonText}>
                        {isAccepting ? 'Join Queue' : 'Not Accepting Patients'}
                    </Text>
                </Pressable>
            </View>

            <JoinQueueSheet
                visible={isSheetOpen}
                hospitalName={hospital.name}
                departments={hospital.departmentQueues}
                selectedDepartment={selectedDepartment}
                onSelectDepartment={setPickedDepartment}
                isSubmitting={isSubmitting}
                onClose={() => setSheetOpen(false)}
                onConfirm={handleConfirm}
            />
        </SafeAreaView>
    );
};

export default HospitalDetailsScreen;

interface IconButtonProps {
    icon: number;
    size: number;
    label: string;
    onPress: () => void;
}

const IconButton = ({ icon, size, label, onPress }: IconButtonProps) => (
    <Pressable
        onPress={onPress}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
    >
        <Image source={icon} style={{ width: size, height: size }} contentFit="contain" />
    </Pressable>
);

// ---------- Join Queue bottom sheet ----------

interface JoinQueueSubmission {
    department: string;
    urgency: QueueUrgency;
    symptomNote: string;
}

interface JoinQueueSheetProps {
    visible: boolean;
    hospitalName: string;
    departments: DepartmentQueueSummary[];
    selectedDepartment: string | null;
    onSelectDepartment: (department: string) => void;
    isSubmitting: boolean;
    onClose: () => void;
    onConfirm: (submission: JoinQueueSubmission) => void;
}

const URGENCY_OPTIONS: { value: QueueUrgency; label: string }[] = [
    { value: 'standard', label: 'Standard Visit' },
    { value: 'urgent', label: 'Urgent / Emergency' },
];

const JoinQueueSheet = ({
    visible,
    hospitalName,
    departments,
    selectedDepartment,
    onSelectDepartment,
    isSubmitting,
    onClose,
    onConfirm,
}: JoinQueueSheetProps) => {
    const insets = useSafeAreaInsets();

    const [urgency, setUrgency] = useState<QueueUrgency>('standard');
    const [symptomNote, setSymptomNote] = useState('');
    const [isPickerOpen, setPickerOpen] = useState(false);

    // Start with a fresh form next time the sheet opens.
    const handleClose = () => {
        setUrgency('standard');
        setSymptomNote('');
        setPickerOpen(false);
        onClose();
    };

    const department = departments.find((d) => d.department === selectedDepartment) ?? null;

    const calloutText = !department
        ? 'Pick a department to see how many people are ahead of you.'
        : urgency === 'urgent'
            ? 'Urgent visits are seen before standard ones, so you may be called sooner. Your queue number is assigned when you confirm.'
            : department.waitingCount === 0
                ? 'No one is waiting in this department. Your queue number is assigned when you confirm.'
                : `You will have about ${department.waitingCount} ${department.waitingCount === 1 ? 'person' : 'people'} ahead of you (~${department.estimatedWaitMins} mins). Your queue number is assigned when you confirm.`;

    const canConfirm = !!department && !isSubmitting;

    const handleConfirm = () => {
        if (!department) return;
        onConfirm({
            department: department.department,
            urgency,
            symptomNote: symptomNote.trim(),
        });
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            statusBarTranslucent
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                style={sheetStyles.root}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <Pressable
                    style={sheetStyles.scrim}
                    onPress={handleClose}
                    accessibilityLabel="Close join queue"
                />

                <View
                    style={[
                        sheetStyles.sheet,
                        { paddingBottom: SPACING.lg + insets.bottom },
                    ]}
                    accessibilityViewIsModal
                >
                    <View style={sheetStyles.handleRow}>
                        <View style={sheetStyles.handle} />
                    </View>

                    <View style={sheetStyles.header}>
                        <View style={sheetStyles.headerText}>
                            <Text style={sheetStyles.title}>Join Queue</Text>
                            <Text style={sheetStyles.subtitle} numberOfLines={1}>
                                {hospitalName}
                            </Text>
                        </View>
                        <Pressable
                            onPress={handleClose}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel="Close"
                            style={({ pressed }) => [sheetStyles.closeButton, pressed && sheetStyles.pressed]}
                        >
                            <Image source={ICONS.close} style={sheetStyles.icon20} contentFit="contain" />
                        </Pressable>
                    </View>

                    <View style={sheetStyles.form}>
                        {/* 1. Department dropdown */}
                        <View style={sheetStyles.field}>
                            <Text style={sheetStyles.label}>Select Department</Text>
                            <Pressable
                                onPress={() => setPickerOpen((open) => !open)}
                                accessibilityRole="button"
                                accessibilityLabel="Select department"
                                accessibilityState={{ expanded: isPickerOpen }}
                                style={sheetStyles.dropdown}
                            >
                                <Text style={sheetStyles.dropdownText} numberOfLines={1}>
                                    {department ? formatDepartmentOption(department) : 'Choose a department'}
                                </Text>
                                <Image
                                    source={ICONS.chevronDown}
                                    style={[sheetStyles.chevron, isPickerOpen && sheetStyles.chevronOpen]}
                                    contentFit="contain"
                                />
                            </Pressable>

                            {isPickerOpen && (
                                <View style={sheetStyles.optionList}>
                                    {departments.map((d) => {
                                        const isSelected = d.department === selectedDepartment;
                                        return (
                                            <Pressable
                                                key={d.department}
                                                onPress={() => {
                                                    onSelectDepartment(d.department);
                                                    setPickerOpen(false);
                                                }}
                                                accessibilityRole="button"
                                                accessibilityState={{ selected: isSelected }}
                                                style={({ pressed }) => [
                                                    sheetStyles.option,
                                                    isSelected && sheetStyles.optionSelected,
                                                    pressed && sheetStyles.pressed,
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        sheetStyles.optionText,
                                                        isSelected && sheetStyles.optionTextSelected,
                                                    ]}
                                                >
                                                    {formatDepartmentOption(d)}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            )}
                        </View>

                        {/* 2. Visit urgency */}
                        <View style={sheetStyles.field}>
                            <Text style={sheetStyles.label}>Visit Urgency</Text>
                            <View style={sheetStyles.urgencyRow} accessibilityRole="radiogroup">
                                {URGENCY_OPTIONS.map((option) => {
                                    const isSelected = urgency === option.value;
                                    return (
                                        <Pressable
                                            key={option.value}
                                            onPress={() => setUrgency(option.value)}
                                            accessibilityRole="radio"
                                            accessibilityState={{ checked: isSelected }}
                                            style={[
                                                sheetStyles.urgencyCard,
                                                isSelected && sheetStyles.urgencyCardSelected,
                                            ]}
                                        >
                                            <Text
                                                style={
                                                    isSelected
                                                        ? sheetStyles.urgencyTextSelected
                                                        : sheetStyles.urgencyText
                                                }
                                            >
                                                {option.label}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </View>

                        {/* 3. Symptom note */}
                        <View style={sheetStyles.field}>
                            <Text style={sheetStyles.label}>Brief Symptom Note (Optional)</Text>
                            <TextInput
                                value={symptomNote}
                                onChangeText={setSymptomNote}
                                placeholder="e.g., High fever, ankle sprain"
                                placeholderTextColor={COLORS.textSecondary}
                                maxLength={200}
                                returnKeyType="done"
                                style={sheetStyles.input}
                            />
                        </View>

                        {/* Info callout */}
                        <View style={sheetStyles.callout}>
                            <Image source={ICONS.ticket} style={sheetStyles.icon18} contentFit="contain" />
                            <Text style={sheetStyles.calloutText}>{calloutText}</Text>
                        </View>

                        <Pressable
                            onPress={handleConfirm}
                            disabled={!canConfirm}
                            accessibilityRole="button"
                            accessibilityState={{ disabled: !canConfirm, busy: isSubmitting }}
                            style={({ pressed }) => [
                                sheetStyles.primaryButton,
                                pressed && sheetStyles.primaryButtonPressed,
                                !canConfirm && sheetStyles.disabled,
                            ]}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color={COLORS.white} />
                            ) : (
                                <Text style={sheetStyles.primaryButtonText}>Confirm & Get Queue Pass</Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            </KeyboardAvoidingView>
            {/* A Modal draws above the app's root toast, so show booking errors on top of the sheet too. */}
            <Toast />
        </Modal>
    );
};

const sheetStyles = StyleSheet.create({
    root: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    scrim: {
        ...StyleSheet.absoluteFill,
        backgroundColor: COLORS.slateNavy,
        opacity: 0.5,
    },
    sheet: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: RADIUS.xl,
        borderTopRightRadius: RADIUS.xl,
        borderTopWidth: 1,
        borderColor: COLORS.border,
        paddingTop: SPACING.sm,
        paddingHorizontal: SPACING.lg,
        gap: SPACING.md,
    },
    handleRow: {
        alignItems: 'center',
        paddingVertical: SPACING.xs,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.border,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: SPACING.md,
    },
    headerText: {
        flex: 1,
        gap: SPACING.xs,
    },
    title: {
        fontSize: 24,
        lineHeight: 30,
        fontWeight: '700',
        letterSpacing: -0.3,
        color: COLORS.textPrimary,
    },
    subtitle: {
        fontSize: 15,
        lineHeight: 22,
        color: COLORS.textSecondary,
    },
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: RADIUS.pill,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    icon20: {
        width: 20,
        height: 20,
    },
    icon18: {
        width: 18,
        height: 18,
    },
    form: {
        gap: SPACING.md,
    },
    field: {
        gap: SPACING.xs,
    },
    label: {
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '600',
        letterSpacing: 0.1,
        color: COLORS.textPrimary,
    },
    dropdown: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.surface,
        paddingLeft: SPACING.md,
        paddingRight: SPACING.md,
        paddingVertical: SPACING.sm,
        gap: SPACING.sm,
    },
    dropdownText: {
        flex: 1,
        fontSize: 15,
        lineHeight: 22,
        color: COLORS.textPrimary,
    },
    chevron: {
        width: 22,
        height: 22,
    },
    chevronOpen: {
        transform: [{ rotate: '180deg' }],
    },
    optionList: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        backgroundColor: COLORS.surface,
        overflow: 'hidden',
        marginTop: SPACING.xs,
    },
    option: {
        paddingVertical: 10,
        paddingHorizontal: SPACING.md,
    },
    optionSelected: {
        backgroundColor: COLORS.primaryTint,
    },
    optionText: {
        fontSize: 15,
        lineHeight: 22,
        color: COLORS.textPrimary,
    },
    optionTextSelected: {
        color: COLORS.primary,
        fontWeight: '600',
    },
    urgencyRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
    },
    urgencyCard: {
        flex: 1,
        minHeight: 60,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SPACING.sm,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    urgencyCardSelected: {
        borderWidth: 2,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryTint,
    },
    urgencyText: {
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '600',
        letterSpacing: 0.1,
        textAlign: 'center',
        color: COLORS.textPrimary,
    },
    urgencyTextSelected: {
        fontSize: 15,
        lineHeight: 20,
        fontWeight: '700',
        textAlign: 'center',
        color: COLORS.primary,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
        paddingHorizontal: SPACING.md,
        paddingVertical: 10,
        fontSize: 15,
        color: COLORS.textPrimary,
    },
    callout: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACING.sm,
        backgroundColor: COLORS.primaryTint,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
    },
    calloutText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 16,
        fontWeight: '500',
        letterSpacing: 0.1,
        color: COLORS.slateNavy,
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.lg,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
    },
    primaryButtonPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    primaryButtonText: {
        fontSize: 15,
        lineHeight: 20,
        fontWeight: '700',
        color: COLORS.white,
    },
    pressed: {
        opacity: 0.7,
    },
    disabled: {
        opacity: 0.5,
    },
});

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.lg,
        gap: SPACING.lg,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginHorizontal: -SPACING.sm,
    },
    topBarStandalone: {
        marginHorizontal: SPACING.sm,
        marginTop: SPACING.lg,
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: RADIUS.pill,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconButtonPressed: {
        backgroundColor: COLORS.border,
    },
    heroCard: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        gap: SPACING.md,
    },
    heroHeader: {
        gap: SPACING.xs,
        alignItems: 'flex-start',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.xs,
        borderRadius: RADIUS.pill,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: RADIUS.pill,
    },
    statusText: {
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '600',
        letterSpacing: 0.1,
    },
    hospitalName: {
        paddingTop: SPACING.xs,
        fontSize: 24,
        lineHeight: 30,
        fontWeight: '700',
        letterSpacing: -0.3,
        color: COLORS.textPrimary,
    },
    address: {
        fontSize: 15,
        lineHeight: 22,
        color: COLORS.textSecondary,
    },
    mapsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.primary,
        borderRadius: RADIUS.md,
        backgroundColor: COLORS.primaryTint,
    },
    icon18: {
        width: 18,
        height: 18,
    },
    mapsText: {
        fontSize: 15,
        lineHeight: 20,
        fontWeight: '700',
        color: COLORS.primary,
    },
    section: {
        gap: SPACING.md,
    },
    sectionTitle: {
        fontSize: 18,
        lineHeight: 24,
        fontWeight: '600',
        letterSpacing: -0.1,
        color: COLORS.textPrimary,
    },
    departmentList: {
        gap: SPACING.sm,
    },
    departmentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        padding: 17,
    },
    departmentCardSelected: {
        borderWidth: 2,
        borderColor: COLORS.primary,
        padding: 16,
    },
    departmentInfo: {
        flex: 1,
        gap: SPACING.xs,
    },
    departmentNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    congestionDot: {
        width: 10,
        height: 10,
        borderRadius: RADIUS.pill,
    },
    departmentName: {
        flexShrink: 1,
        fontSize: 18,
        lineHeight: 24,
        fontWeight: '600',
        letterSpacing: -0.1,
        color: COLORS.textPrimary,
    },
    departmentMeta: {
        paddingLeft: SPACING.md,
        fontSize: 15,
        lineHeight: 22,
        color: COLORS.textSecondary,
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: RADIUS.pill,
        borderWidth: 2,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioSelected: {
        borderColor: COLORS.primary,
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.primary,
    },
    disclaimer: {
        fontSize: 12,
        lineHeight: 16,
        fontWeight: '500',
        letterSpacing: 0.1,
        color: COLORS.textSecondary,
    },
    footer: {
        backgroundColor: COLORS.surface,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingTop: SPACING.md,
        paddingHorizontal: SPACING.md,
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButtonPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    primaryButtonText: {
        fontSize: 15,
        lineHeight: 20,
        fontWeight: '700',
        color: COLORS.white,
    },
    centerState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.lg,
        gap: SPACING.md,
    },
    stateText: {
        fontSize: 15,
        lineHeight: 22,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    retryButton: {
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.lg,
        borderRadius: RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryTint,
    },
    retryText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.primary,
    },
    pressed: {
        opacity: 0.7,
    },
    disabled: {
        opacity: 0.5,
    },
});
