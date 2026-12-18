

import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '@/constants/theme';

interface QueueConfigurationCardProps {
    isAcceptingPatients: boolean;
    avgConsultationMins: number;
    staffName: string;
    staffBadgeId?: string;
    isUpdating: boolean;
    onToggleAccepting: (nextValue: boolean) => void;
    onChangeConsultationMins: (nextMins: number) => void;
}

const MIN_CONSULTATION_MINS = 5;
const MAX_CONSULTATION_MINS = 120;
const STEP_MINS = 5;

export const QueueConfigurationCard = ({
    isAcceptingPatients,
    avgConsultationMins,
    staffName,
    staffBadgeId,
    isUpdating,
    onToggleAccepting,
    onChangeConsultationMins,
}: QueueConfigurationCardProps) => {
    const canDecrease =
        !isUpdating && avgConsultationMins > MIN_CONSULTATION_MINS;
    const canIncrease =
        !isUpdating && avgConsultationMins < MAX_CONSULTATION_MINS;

    const formattedBadge = staffBadgeId
        ? staffBadgeId.startsWith('#')
            ? staffBadgeId
            : `#${staffBadgeId}`
        : null;

    return (
        <View style={styles.card}>
            {/* Card Header */}
            <View style={styles.headerRow}>
                <Text style={styles.cardTitle}>Queue Configuration</Text>
            </View>

            {/* Accepting Bookings Switch Row */}
            <View style={[styles.settingRow, styles.rowDivider]}>
                <View style={styles.settingCopy}>
                    <Text style={styles.settingLabel}>Accepting New Queue Bookings</Text>
                    <Text style={styles.settingDescription}>
                        Turn off if emergency room is at maximum capacity.
                    </Text>
                </View>

                <Switch
                    value={isAcceptingPatients}
                    onValueChange={onToggleAccepting}
                    disabled={isUpdating}
                    trackColor={{ false: COLORS.border, true: COLORS.primary }}
                    thumbColor={COLORS.white}
                    ios_backgroundColor={COLORS.border}
                />
            </View>

            {/* Average Consultation Time Stepper Row */}
            <View style={[styles.settingRow, styles.rowDivider]}>
                <Text style={styles.settingLabel}>Avg. Consultation Time</Text>

                <View style={styles.stepperGroup}>
                    <Pressable
                        onPress={() =>
                            onChangeConsultationMins(
                                Math.max(MIN_CONSULTATION_MINS, avgConsultationMins - STEP_MINS)
                            )
                        }
                        disabled={!canDecrease}
                        hitSlop={8}
                        style={({ pressed }) => [
                            styles.stepperBtn,
                            pressed && styles.stepperBtnPressed,
                            !canDecrease && styles.stepperBtnDisabled,
                        ]}
                    >
                        <Ionicons name="remove" size={18} color={COLORS.primary} />
                    </Pressable>

                    <Text style={styles.durationText}>{avgConsultationMins} mins</Text>

                    <Pressable
                        onPress={() =>
                            onChangeConsultationMins(
                                Math.min(MAX_CONSULTATION_MINS, avgConsultationMins + STEP_MINS)
                            )
                        }
                        disabled={!canIncrease}
                        hitSlop={8}
                        style={({ pressed }) => [
                            styles.stepperBtn,
                            pressed && styles.stepperBtnPressed,
                            !canIncrease && styles.stepperBtnDisabled,
                        ]}
                    >
                        <Ionicons name="add" size={18} color={COLORS.primary} />
                    </Pressable>
                </View>
            </View>

            {/* Staff Identity Footer */}
            <View style={styles.staffFooter}>
                <Ionicons
                    name="id-card-outline"
                    size={17}
                    color={COLORS.textSecondary}
                />
                <Text style={styles.staffFooterText} numberOfLines={1}>
                    Logged in as {staffName}
                    {formattedBadge ? ` • Staff ID ${formattedBadge}` : ''}
                </Text>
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
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 16,
    },
    headerRow: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        paddingBottom: 14,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        gap: 12,
    },
    rowDivider: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    settingCopy: {
        flex: 1,
    },
    settingLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    settingDescription: {
        fontSize: 12,
        color: COLORS.textSecondary,
        lineHeight: 17,
        marginTop: 3,
    },
    stepperGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    stepperBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: COLORS.primaryTint,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepperBtnPressed: {
        opacity: 0.75,
    },
    stepperBtnDisabled: {
        opacity: 0.4,
    },
    durationText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.textPrimary,
        minWidth: 62,
        textAlign: 'center',
    },
    staffFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingTop: 14,
    },
    staffFooterText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.textSecondary,
    },
});