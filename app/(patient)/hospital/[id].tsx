


import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

const HospitalDetailsPlaceholder = () => {
    const { id } = useLocalSearchParams<{ id: string }>();

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.badge}>DEV 3 • HOSPITAL DETAILS</Text>
                    <Text style={styles.title}>Hospital Details & Join Queue</Text>
                    <Text style={styles.subtitle}>
                        Hospital ID: {id || 'N/A'}. Replace this file with the department queue list and Join Queue bottom sheet.
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default HospitalDetailsPlaceholder;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flex: 1,
        padding: SPACING.md,
        justifyContent: 'center',
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
        alignItems: 'center',
    },
    badge: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
        backgroundColor: COLORS.primaryTint,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: RADIUS.pill,
        marginBottom: 12,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
    },
});