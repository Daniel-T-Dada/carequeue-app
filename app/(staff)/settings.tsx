



import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';

const HospitalSettingsPlaceholder = () => {
    const { signOut } = useAuthStore();

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.badge}>DEV 5 • HOSPITAL SETTINGS</Text>
                    <Text style={styles.title}>Hospital Settings</Text>
                    <Text style={styles.subtitle}>
                        Replace this file with the capacity toggle switch and average consultation time stepper.
                    </Text>

                    <Pressable onPress={signOut} style={styles.signOutBtn}>
                        <Text style={styles.signOutText}>Sign Out</Text>
                    </Pressable>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default HospitalSettingsPlaceholder;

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
        marginBottom: SPACING.lg,
    },
    signOutBtn: {
        backgroundColor: COLORS.busyBg,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: RADIUS.md,
    },
    signOutText: {
        color: COLORS.busyText,
        fontSize: 14,
        fontWeight: '700',
    },
});