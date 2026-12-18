

import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '@/constants/theme';
import { StaffDashboardStats } from '@/types';

interface StaffStatsRowProps {
    stats: StaffDashboardStats;
}

export const StaffStatsRow = ({ stats }: StaffStatsRowProps) => {
    return (
        <View style={styles.row}>
            <View style={styles.statCard}>
                <Text style={[styles.statValue, { color: COLORS.primary }]}>
                    {stats.waitingCount}
                </Text>
                <Text style={styles.statLabel}>Waiting</Text>
            </View>

            <View style={styles.statCard}>
                <Text style={[styles.statValue, { color: COLORS.lowWaitText }]}>
                    {stats.servedToday}
                </Text>
                <Text style={styles.statLabel}>Served Today</Text>
            </View>

            <View style={styles.statCard}>
                <Text style={[styles.statValue, { color: COLORS.textPrimary }]}>
                    {stats.avgWaitMins}m
                </Text>
                <Text style={styles.statLabel}>Avg Wait</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 10,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 14,
        paddingHorizontal: 8,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 3,
    },
    statLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
});