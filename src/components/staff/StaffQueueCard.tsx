


import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { QueueEntry } from '@/types';

interface StaffQueueCardProps {
    entry: QueueEntry;
    isSubmitting: boolean;
    onCallNext: (queueId: string) => void;
    onMarkSeen: (queueId: string) => void;
}

const getElapsedMinutes = (createdAt: string): number => {
    const diffMs = Date.now() - new Date(createdAt).getTime();
    return Math.max(0, Math.floor(diffMs / 60000));
};

export const StaffQueueCard = ({
    entry,
    isSubmitting,
    onCallNext,
    onMarkSeen,
}: StaffQueueCardProps) => {
    const isUrgent = entry.urgency === 'urgent';
    const isAppBooking = entry.bookingSource === 'app';
    const isInProgress = entry.status === 'in_progress';
    const waitedMins = getElapsedMinutes(entry.createdAt);

    return (
        <View style={[styles.card, isInProgress && styles.cardInProgress]}>
            {/* Ticket & Patient Name */}
            <Text style={styles.headerText} numberOfLines={1}>
                #{entry.ticketNumber} • {entry.patientName}
            </Text>

            {/* Badges Row */}
            <View style={styles.badgesRow}>
                {isUrgent && (
                    <View style={styles.urgentBadge}>
                        <Text style={styles.urgentBadgeText}>Urgent</Text>
                    </View>
                )}

                <View
                    style={[
                        styles.sourceBadge,
                        isAppBooking ? styles.sourceApp : styles.sourceWalkIn,
                    ]}
                >
                    <Text
                        style={[
                            styles.sourceBadgeText,
                            isAppBooking ? styles.sourceAppText : styles.sourceWalkInText,
                        ]}
                    >
                        {isAppBooking ? 'App Booking' : 'Walk-In'}
                    </Text>
                </View>

                {isInProgress && (
                    <View style={styles.calledBadge}>
                        <Text style={styles.calledBadgeText}>In Consultation</Text>
                    </View>
                )}
            </View>

            {/* Department & Wait Duration */}
            <Text style={styles.metaText}>
                {entry.department} • Waiting {waitedMins}m
            </Text>

            {/* Optional Symptom Note */}
            {Boolean(entry.symptomNote) && (
                <Text style={styles.symptomNote} numberOfLines={2}>
                    Note: {entry.symptomNote}
                </Text>
            )}

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
                {!isInProgress && (
                    <Pressable
                        onPress={() => onCallNext(entry._id)}
                        disabled={isSubmitting}
                        style={({ pressed }) => [
                            styles.callBtn,
                            pressed && styles.callBtnPressed,
                            isSubmitting && styles.btnDisabled,
                        ]}
                    >
                        <Text style={styles.callBtnText}>Call Next</Text>
                    </Pressable>
                )}

                <Pressable
                    onPress={() => onMarkSeen(entry._id)}
                    disabled={isSubmitting}
                    style={({ pressed }) => [
                        styles.seenBtn,
                        pressed && styles.seenBtnPressed,
                        isSubmitting && styles.btnDisabled,
                    ]}
                >
                    <Text style={styles.seenBtnText}>Mark Seen</Text>
                </Pressable>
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
        padding: SPACING.md,
    },
    cardInProgress: {
        borderColor: COLORS.primary,
        borderWidth: 1.5,
    },
    headerText: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    badgesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    urgentBadge: {
        backgroundColor: COLORS.busyBg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: RADIUS.pill,
    },
    urgentBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.busyText,
    },
    sourceBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: RADIUS.pill,
    },
    sourceApp: {
        backgroundColor: COLORS.primaryTint,
    },
    sourceWalkIn: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    sourceBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    sourceAppText: {
        color: COLORS.primary,
    },
    sourceWalkInText: {
        color: COLORS.textSecondary,
    },
    calledBadge: {
        backgroundColor: COLORS.lowWaitBg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: RADIUS.pill,
    },
    calledBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.lowWaitText,
    },
    metaText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    symptomNote: {
        fontSize: 12,
        color: COLORS.textSecondary,
        backgroundColor: COLORS.background,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: RADIUS.sm,
        marginTop: 8,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 14,
    },
    callBtn: {
        flex: 1,
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    callBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    callBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.white,
    },
    seenBtn: {
        flex: 1,
        backgroundColor: COLORS.lowWaitBg,
        borderRadius: RADIUS.md,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    seenBtnPressed: {
        opacity: 0.85,
    },
    seenBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.lowWaitText,
    },
    btnDisabled: {
        opacity: 0.6,
    },
});