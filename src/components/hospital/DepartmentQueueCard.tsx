import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { CongestionLevel, DepartmentQueueSummary } from '@/types';

interface DepartmentQueueCardProps {
    item: DepartmentQueueSummary;
    selected: boolean;
    onSelect: (department: string) => void;
}

const DOT_COLOR_MAP: Record<CongestionLevel, string> = {
    low: COLORS.lowWaitText,
    moderate: COLORS.moderateText,
    busy: COLORS.busyText,
};

export const DepartmentQueueCard = ({
    item,
    selected,
    onSelect,
}: DepartmentQueueCardProps) => {
    const dotColor = DOT_COLOR_MAP[item.congestionLevel];

    return (
        <Pressable
            onPress={() => onSelect(item.department)}
            style={({ pressed }) => [
                styles.card,
                selected && styles.cardSelected,
                pressed && !selected && styles.cardPressed,
            ]}
        >
            <View style={styles.leftContent}>
                <View style={styles.titleRow}>
                    <View style={[styles.dot, { backgroundColor: dotColor }]} />
                    <Text style={styles.departmentName}>{item.department}</Text>
                </View>

                <Text style={styles.waitMeta}>
                    {item.waitingCount} waiting • ~{item.estimatedWaitMins} mins wait
                </Text>
            </View>

            <View
                style={[
                    styles.radioOuter,
                    selected ? styles.radioOuterSelected : styles.radioOuterUnselected,
                ]}
            >
                {selected && <View style={styles.radioInner} />}
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        paddingVertical: 16,
        paddingHorizontal: SPACING.md,
        gap: 12,
    },
    cardSelected: {
        borderWidth: 1.5,
        borderColor: COLORS.primary,
    },
    cardPressed: {
        backgroundColor: '#FAFCFE',
    },
    leftContent: {
        flex: 1,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    departmentName: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    waitMeta: {
        fontSize: 13,
        color: COLORS.textSecondary,
        paddingLeft: 16,
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioOuterSelected: {
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    radioOuterUnselected: {
        borderWidth: 1.5,
        borderColor: COLORS.border,
    },
    radioInner: {
        width: 11,
        height: 11,
        borderRadius: 6,
        backgroundColor: COLORS.primary,
    },
});