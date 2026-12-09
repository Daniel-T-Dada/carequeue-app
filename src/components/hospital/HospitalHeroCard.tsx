


import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

interface HospitalHeroCardProps {
    name: string;
    address: string;
    isAcceptingPatients: boolean;
    onOpenMaps: () => void;
}

export const HospitalHeroCard = ({
    name,
    address,
    isAcceptingPatients,
    onOpenMaps,
}: HospitalHeroCardProps) => {
    return (
        <View style={styles.card}>
            <View
                style={[
                    styles.statusBadge,
                    {
                        backgroundColor: isAcceptingPatients
                            ? COLORS.lowWaitBg
                            : COLORS.busyBg,
                    },
                ]}
            >
                <View
                    style={[
                        styles.statusDot,
                        {
                            backgroundColor: isAcceptingPatients
                                ? COLORS.lowWaitText
                                : COLORS.busyText,
                        },
                    ]}
                />
                <Text
                    style={[
                        styles.statusText,
                        {
                            color: isAcceptingPatients
                                ? COLORS.lowWaitText
                                : COLORS.busyText,
                        },
                    ]}
                >
                    {isAcceptingPatients
                        ? 'Open • Accepting Patients'
                        : 'At Capacity • Queue Paused'}
                </Text>
            </View>

            <Text style={styles.hospitalName}>{name}</Text>
            <Text style={styles.address}>{address}</Text>

            <Pressable
                onPress={onOpenMaps}
                style={({ pressed }) => [
                    styles.mapsButton,
                    pressed && styles.mapsButtonPressed,
                ]}
            >
                <Ionicons name="location-outline" size={18} color={COLORS.primary} />
                <Text style={styles.mapsButtonText}>Open in Maps</Text>
            </Pressable>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 18,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: RADIUS.pill,
        gap: 6,
        marginBottom: 12,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
    },
    hospitalName: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.textPrimary,
        letterSpacing: -0.3,
        marginBottom: 4,
    },
    address: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 20,
        marginBottom: SPACING.md,
    },
    mapsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.primaryBorder,
        borderRadius: RADIUS.md,
        paddingVertical: 12,
        gap: 6,
    },
    mapsButtonPressed: {
        backgroundColor: COLORS.primaryTint,
    },
    mapsButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },
});