

import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { QueueEntry } from '@/types';

interface PastVisitCardProps {
    entry: QueueEntry;
}

export const PastVisitCard = ({ entry }: PastVisitCardProps) => {
    const hospitalName =
        typeof entry.hospitalId === 'object' && entry.hospitalId !== null
            ? entry.hospitalId.name
            : 'Healthcare Facility';

    const isCompleted = entry.status === 'completed';

    const formattedDate = new Date(entry.createdAt).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

    return (
        <View style={styles.card}>
            <View style={styles.leftCol}>
                <Text style={styles.hospitalName} numberOfLines={1}>
                    {hospitalName}
                </Text>
                <Text style={styles.metaText} numberOfLines={1}>
                    {entry.department} • Ticket #{entry.ticketNumber}
                </Text>
                <Text style={styles.dateText}>{formattedDate}</Text>
            </View>

            <View
                style={[
                    styles.statusBadge,
                    {
                        backgroundColor: isCompleted
                            ? COLORS.lowWaitBg
                            : COLORS.busyBg,
                    },
                ]}
            >
                <Text
                    style={[
                        styles.statusText,
                        {
                            color: isCompleted ? COLORS.lowWaitText : COLORS.busyText,
                        },
                    ]}
                >
                    {isCompleted ? 'Completed' : 'Cancelled'}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.md,
        gap: 12,
    },
    leftCol: {
        flex: 1,
    },
    hospitalName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 3,
    },
    metaText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginBottom: 3,
    },
    dateText: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: RADIUS.pill,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
    },
});