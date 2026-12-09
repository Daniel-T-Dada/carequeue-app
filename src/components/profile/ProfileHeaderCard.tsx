import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

interface ProfileHeaderCardProps {
    fullName: string;
    email: string;
    roleLabel?: string;
}

const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CQ';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const ProfileHeaderCard = ({
    fullName,
    email,
    roleLabel = 'Patient Account',
}: ProfileHeaderCardProps) => {
    const initials = getInitials(fullName);

    return (
        <View style={styles.card}>
            <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{initials}</Text>
            </View>

            <Text style={styles.fullName}>{fullName}</Text>
            <Text style={styles.email}>{email}</Text>

            <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>{roleLabel}</Text>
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
        paddingVertical: SPACING.lg,
        paddingHorizontal: SPACING.md,
        alignItems: 'center',
    },
    avatarCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: COLORS.primaryTint,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: 0.5,
    },
    fullName: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 14,
    },
    roleBadge: {
        backgroundColor: COLORS.primaryTint,
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
    },
    roleBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
    },
});