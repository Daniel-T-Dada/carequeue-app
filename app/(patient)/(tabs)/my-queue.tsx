


import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

const MyQueuePlaceholder = () => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.badge}>DEV 4 • MY QUEUE</Text>
                    <Text style={styles.title}>My Queue Pass</Text>
                    <Text style={styles.subtitle}>
                        Replace this file with the active queue ticket, live people-ahead tracker, cancel button, and past visits.
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default MyQueuePlaceholder;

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