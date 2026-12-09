


import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

const WelcomeScreen = () => {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.heroCard}>
                    <View style={styles.brandHeader}>
                        <View style={styles.logoBadge}>
                            <Ionicons name="pulse" size={28} color={COLORS.primary} />
                        </View>
                        <Text style={styles.brandName}>CareQueue</Text>
                    </View>

                    <Image
                        source={require('@/assets/careQueue/onboarding-img.png')}
                        style={styles.onboardingImage}
                        resizeMode="contain"
                    />

                    <Text style={styles.headline}>
                        Know Hospital Wait Times Before You Leave
                    </Text>
                    <Text style={styles.subtitle}>
                        Check live emergency and outpatient queues at nearby hospitals and book your spot ahead of time
                    </Text>
                </View>

                <View style={styles.ctaStack}>
                    <Pressable
                        onPress={() => router.push('/(auth)/signup')}
                        style={({ pressed }) => [
                            styles.primaryBtn,
                            pressed && styles.primaryBtnPressed,
                        ]}
                    >
                        <Text style={styles.primaryBtnText}>Get Started</Text>
                    </Pressable>

                    <Pressable
                        onPress={() => router.push('/(auth)/signin')}
                        style={({ pressed }) => [
                            styles.secondaryBtn,
                            pressed && styles.secondaryBtnPressed,
                        ]}
                    >
                        <Text style={styles.secondaryBtnText}>Sign In</Text>
                    </Pressable>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flex: 1,
        padding: SPACING.md,
        justifyContent: 'space-between',
    },
    heroCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SPACING.sm,
    },
    brandHeader: {
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    logoBadge: {
        width: 56,
        height: 56,
        borderRadius: RADIUS.md,
        backgroundColor: COLORS.primaryTint,
        borderWidth: 1.5,
        borderColor: COLORS.primaryBorder,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    brandName: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    onboardingImage: {
        width: '100%',
        height: 190,
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.lg,
    },
    headline: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.textPrimary,
        textAlign: 'center',
        lineHeight: 31,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 21,
        paddingHorizontal: SPACING.xs,
    },
    ctaStack: {
        gap: 12,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.xs,
    },
    primaryBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 16,
        alignItems: 'center',
    },
    primaryBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    primaryBtnText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
    },
    secondaryBtn: {
        backgroundColor: COLORS.primaryTint,
        borderRadius: RADIUS.md,
        paddingVertical: 16,
        alignItems: 'center',
    },
    secondaryBtnPressed: {
        opacity: 0.85,
    },
    secondaryBtnText: {
        color: COLORS.primary,
        fontSize: 16,
        fontWeight: '700',
    },
});