import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

interface HospitalFacilityCardProps {
    name: string;
    address: string;
}

export const HospitalFacilityCard = ({
    name,
    address,
}: HospitalFacilityCardProps) => {
    return (
        <View style={styles.card}>
            <View style={styles.iconCircle}>
                <Ionicons name="business-outline" size={24} color={COLORS.primary} />
            </View>

            <View style={styles.infoBlock}>
                <Text style={styles.hospitalName} numberOfLines={2}>
                    {name}
                </Text>
                <Text style={styles.address} numberOfLines={2}>
                    {address}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 18,
        gap: SPACING.md,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primaryTint,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoBlock: {
        flex: 1,
    },
    hospitalName: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    address: {
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 19,
    },
});