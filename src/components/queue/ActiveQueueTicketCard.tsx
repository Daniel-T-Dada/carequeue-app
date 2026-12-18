


import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { ActiveQueuePass } from '@/types';

interface ActiveQueueTicketCardProps {
    pass: ActiveQueuePass;
    onOpenMaps: () => void;
    onRequestCancel: () => void;
}

export const ActiveQueueTicketCard = ({
    pass,
    onOpenMaps,
    onRequestCancel,
}: ActiveQueueTicketCardProps) => {
    const isCalled = pass.status === 'in_progress';
    const isUrgent = pass.urgency === 'urgent';

    const joinedTime = new Date(pass.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <View style={styles.card}>
            {/* Top Status Strip */}
            <View
                style={[
                    styles.topBanner,
                    isCalled ? styles.topBannerCalled : styles.topBannerWaiting,
                ]}
            >
                <View style={styles.bannerLeft}>
                    <View
                        style={[
                            styles.pulseDot,
                            {
                                backgroundColor: isCalled
                                    ? COLORS.lowWaitText
                                    : COLORS.primary,
                            },
                        ]}
                    />
                    <Text
                        style={[
                            styles.bannerText,
                            { color: isCalled ? COLORS.lowWaitText : COLORS.primary },
                        ]}
                    >
                        {isCalled
                            ? "YOU'RE UP • PROCEED TO CONSULTATION"
                            : 'ACTIVE DIGITAL QUEUE PASS'}
                    </Text>
                </View>
                <Text style={styles.timeText}>{joinedTime}</Text>
            </View>

            {/* Ticket Number & Urgency */}
            <View style={styles.ticketHero}>
                <View>
                    <Text style={styles.ticketLabel}>QUEUE NUMBER</Text>
                    <Text style={styles.ticketNumber}>{pass.ticketNumber}</Text>
                </View>

                <View
                    style={[
                        styles.urgencyBadge,
                        isUrgent ? styles.urgencyUrgent : styles.urgencyStandard,
                    ]}
                >
                    <Ionicons
                        name={isUrgent ? 'alert-circle' : 'shield-checkmark-outline'}
                        size={14}
                        color={isUrgent ? COLORS.busyText : COLORS.primary}
                    />
                    <Text
                        style={[
                            styles.urgencyText,
                            { color: isUrgent ? COLORS.busyText : COLORS.primary },
                        ]}
                    >
                        {isUrgent ? 'Urgent' : 'Standard'}
                    </Text>
                </View>
            </View>

            {/* Hospital & Department Info */}
            <View style={styles.facilityBox}>
                <Text style={styles.hospitalName}>{pass.hospital.name}</Text>
                <Text style={styles.departmentName}>{pass.department}</Text>
            </View>

            {/* Live Metrics Row */}
            <View style={styles.metricsRow}>
                <View style={styles.metricTile}>
                    <Text style={styles.metricValue}>
                        {isCalled ? '0' : pass.peopleAhead}
                    </Text>
                    <Text style={styles.metricLabel}>
                        {pass.peopleAhead === 1 ? 'Person Ahead' : 'People Ahead'}
                    </Text>
                </View>

                <View style={styles.metricTile}>
                    <Text style={styles.metricValue}>
                        {isCalled ? 'Now' : `~${pass.estimatedWaitMins}m`}
                    </Text>
                    <Text style={styles.metricLabel}>Est. Wait Time</Text>
                </View>
            </View>

            {/* 3-Step Live Progress Tracker */}
            <View style={styles.trackerContainer}>
                {/* Step 1: Registered */}
                <View style={styles.stepCol}>
                    <View style={[styles.stepCircle, styles.stepCircleDone]}>
                        <Ionicons name="checkmark" size={14} color={COLORS.white} />
                    </View>
                    <Text style={styles.stepLabelActive}>Checked In</Text>
                </View>

                <View style={[styles.stepLine, styles.stepLineDone]} />

                {/* Step 2: Waiting / Up Next */}
                <View style={styles.stepCol}>
                    <View
                        style={[
                            styles.stepCircle,
                            isCalled ? styles.stepCircleDone : styles.stepCircleCurrent,
                        ]}
                    >
                        {isCalled ? (
                            <Ionicons name="checkmark" size={14} color={COLORS.white} />
                        ) : (
                            <View style={styles.stepInnerDot} />
                        )}
                    </View>
                    <Text style={styles.stepLabelActive}>In Queue</Text>
                </View>

                <View
                    style={[
                        styles.stepLine,
                        isCalled ? styles.stepLineDone : styles.stepLinePending,
                    ]}
                />

                {/* Step 3: Consultation */}
                <View style={styles.stepCol}>
                    <View
                        style={[
                            styles.stepCircle,
                            isCalled ? styles.stepCircleCalled : styles.stepCirclePending,
                        ]}
                    >
                        <Ionicons
                            name="medkit"
                            size={13}
                            color={isCalled ? COLORS.white : COLORS.textSecondary}
                        />
                    </View>
                    <Text
                        style={
                            isCalled ? styles.stepLabelCalled : styles.stepLabelPending
                        }
                    >
                        Consultation
                    </Text>
                </View>
            </View>

            {/* Optional Symptom Note */}
            {Boolean(pass.symptomNote) && (
                <View style={styles.noteBox}>
                    <Text style={styles.noteLabel}>Symptom Note</Text>
                    <Text style={styles.noteText}>{pass.symptomNote}</Text>
                </View>
            )}

            {/* Actions */}
            <View style={styles.actionsRow}>
                <Pressable
                    onPress={onOpenMaps}
                    style={({ pressed }) => [
                        styles.directionsBtn,
                        pressed && styles.directionsBtnPressed,
                    ]}
                >
                    <Ionicons name="navigate-outline" size={17} color={COLORS.primary} />
                    <Text style={styles.directionsBtnText}>Directions</Text>
                </Pressable>

                {!isCalled && (
                    <Pressable
                        onPress={onRequestCancel}
                        style={({ pressed }) => [
                            styles.cancelBtn,
                            pressed && styles.cancelBtnPressed,
                        ]}
                    >
                        <Text style={styles.cancelBtnText}>Leave Queue</Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: 'hidden',
        padding: 18,
    },
    topBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: RADIUS.md,
        marginBottom: SPACING.md,
        gap: 8,
    },
    topBannerWaiting: {
        backgroundColor: COLORS.primaryTint,
    },
    topBannerCalled: {
        backgroundColor: COLORS.lowWaitBg,
    },
    bannerLeft: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    pulseDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },
    bannerText: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    timeText: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    ticketHero: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    ticketLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textSecondary,
        letterSpacing: 0.6,
        marginBottom: 2,
    },
    ticketNumber: {
        fontSize: 40,
        fontWeight: '800',
        color: COLORS.slateNavy,
        letterSpacing: -1,
    },
    urgencyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: RADIUS.pill,
        gap: 5,
    },
    urgencyStandard: {
        backgroundColor: COLORS.primaryTint,
    },
    urgencyUrgent: {
        backgroundColor: COLORS.busyBg,
    },
    urgencyText: {
        fontSize: 12,
        fontWeight: '700',
    },
    facilityBox: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: COLORS.border,
        borderStyle: 'dashed',
        paddingVertical: 14,
        marginBottom: SPACING.md,
    },
    hospitalName: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 3,
    },
    departmentName: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.primary,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: SPACING.lg,
    },
    metricTile: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderRadius: RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 14,
        paddingHorizontal: 12,
        alignItems: 'center',
    },
    metricValue: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.textPrimary,
        marginBottom: 2,
    },
    metricLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    trackerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        paddingHorizontal: 4,
    },
    stepCol: {
        alignItems: 'center',
        gap: 6,
    },
    stepCircle: {
        width: 26,
        height: 26,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepCircleDone: {
        backgroundColor: COLORS.primary,
    },
    stepCircleCurrent: {
        backgroundColor: COLORS.primaryTint,
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    stepCircleCalled: {
        backgroundColor: COLORS.lowWaitText,
    },
    stepCirclePending: {
        backgroundColor: COLORS.background,
        borderWidth: 1.5,
        borderColor: COLORS.border,
    },
    stepInnerDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.primary,
    },
    stepLine: {
        flex: 1,
        height: 2,
        marginBottom: 18,
    },
    stepLineDone: {
        backgroundColor: COLORS.primary,
    },
    stepLinePending: {
        backgroundColor: COLORS.border,
    },
    stepLabelActive: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    stepLabelCalled: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.lowWaitText,
    },
    stepLabelPending: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    noteBox: {
        backgroundColor: COLORS.background,
        borderRadius: RADIUS.md,
        padding: 12,
        marginBottom: SPACING.md,
    },
    noteLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textSecondary,
        marginBottom: 2,
    },
    noteText: {
        fontSize: 13,
        color: COLORS.textPrimary,
        lineHeight: 18,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 4,
    },
    directionsBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primaryTint,
        borderRadius: RADIUS.md,
        paddingVertical: 13,
        gap: 6,
    },
    directionsBtnPressed: {
        opacity: 0.85,
    },
    directionsBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },
    cancelBtn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.busyBg,
        borderRadius: RADIUS.md,
        paddingVertical: 13,
    },
    cancelBtnPressed: {
        opacity: 0.85,
    },
    cancelBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.busyText,
    },
});