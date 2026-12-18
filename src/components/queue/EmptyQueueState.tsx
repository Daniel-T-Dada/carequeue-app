import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

interface EmptyQueueStateProps {
    onBrowseHospitals: () => void;
}

export const EmptyQueueState = ({
    onBrowseHospitals,
}: EmptyQueueStateProps) => {
    return (
        <View style={styles.card}>
            <View style={styles.iconCircle}>
                <Ionicons name="ticket-outline" size={32} color={COLORS.primary} />
            </View>

            <Text style={styles.title}>You&apos;re not in any queue</Text>
            <Text style={styles.subtitle}>
                Browse nearby hospitals to check live wait times and reserve your digital pass before leaving home.
            </Text>

            <Pressable
                onPress={onBrowseHospitals}
                style={({ pressed }) => [
                    styles.ctaBtn,
                    pressed && styles.ctaBtnPressed,
                ]}
            >
                <Text style={styles.ctaBtnText}>Find Nearby Hospitals</Text>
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
        padding: SPACING.lg,
        alignItems: 'center',
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.primaryTint,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: SPACING.lg,
    },
    ctaBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingHorizontal: 20,
        paddingVertical: 14,
        width: '100%',
        alignItems: 'center',
    },
    ctaBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    ctaBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.white,
    },
});