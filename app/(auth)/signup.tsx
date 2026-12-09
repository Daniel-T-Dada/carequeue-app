

import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { UserRole } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';

const SignUpScreen = () => {
    const router = useRouter();
    const { signUp, isSubmitting } = useAuthStore();
    const showToast = useToastStore((s) => s.showToast);

    const [role, setRole] = useState<UserRole>('patient');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSignUp = async () => {
        if (!fullName.trim() || !email.trim() || !phone.trim() || !password) {
            showToast('Please fill in all fields to create your account.', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Password must be at least 6 characters.', 'error');
            return;
        }

        await signUp({
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            role,
        });
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <Pressable
                        onPress={() =>
                            router.canGoBack() ? router.back() : router.replace('/(auth)/welcome')
                        }
                        hitSlop={12}
                        style={styles.backBtn}
                    >
                        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
                    </Pressable>

                    <View style={styles.headerBlock}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>
                            Join as a patient or hospital staff member
                        </Text>

                        {/* Role Segmented Toggle */}
                        <View style={styles.roleTrack}>
                            <Pressable
                                onPress={() => setRole('patient')}
                                style={[
                                    styles.roleTab,
                                    role === 'patient' && styles.roleTabActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.roleTabText,
                                        role === 'patient' && styles.roleTabTextActive,
                                    ]}
                                >
                                    Patient
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() => setRole('staff')}
                                style={[
                                    styles.roleTab,
                                    role === 'staff' && styles.roleTabActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.roleTabText,
                                        role === 'staff' && styles.roleTabTextActive,
                                    ]}
                                >
                                    Hospital Staff
                                </Text>
                            </Pressable>
                        </View>
                    </View>

                    <View style={styles.formCard}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Full Name</Text>
                            <TextInput
                                value={fullName}
                                onChangeText={setFullName}
                                placeholder="Daniel Okafor"
                                placeholderTextColor={COLORS.textSecondary}
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email Address</Text>
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="daniel@example.com"
                                placeholderTextColor={COLORS.textSecondary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Phone Number</Text>
                            <TextInput
                                value={phone}
                                onChangeText={setPhone}
                                placeholder="+234 801 234 5678"
                                placeholderTextColor={COLORS.textSecondary}
                                keyboardType="phone-pad"
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.passwordWrapper}>
                                <TextInput
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="Create a password"
                                    placeholderTextColor={COLORS.textSecondary}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    style={styles.passwordInput}
                                />
                                <Pressable
                                    onPress={() => setShowPassword((prev) => !prev)}
                                    hitSlop={10}
                                    style={styles.eyeBtn}
                                >
                                    <Ionicons
                                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                        size={20}
                                        color={COLORS.textSecondary}
                                    />
                                </Pressable>
                            </View>
                        </View>

                        <View style={styles.infoBanner}>
                            <Ionicons
                                name="information-circle-outline"
                                size={18}
                                color={COLORS.primary}
                            />
                            <Text style={styles.infoBannerText}>
                                Hospital staff will select their assigned facility on the next step.
                            </Text>
                        </View>

                        <Pressable
                            onPress={handleSignUp}
                            disabled={isSubmitting}
                            style={({ pressed }) => [
                                styles.submitBtn,
                                pressed && styles.submitBtnPressed,
                                isSubmitting && styles.submitBtnDisabled,
                            ]}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color={COLORS.white} />
                            ) : (
                                <Text style={styles.submitBtnText}>Create Account</Text>
                            )}
                        </Pressable>
                    </View>

                    <View style={styles.footerRow}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <Pressable onPress={() => router.replace('/(auth)/signin')}>
                            <Text style={styles.footerLink}>Sign In</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default SignUpScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: SPACING.md,
        justifyContent: 'space-between',
    },
    backBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    headerBlock: {
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: SPACING.md,
    },
    roleTrack: {
        flexDirection: 'row',
        backgroundColor: COLORS.border,
        borderRadius: RADIUS.pill,
        padding: 4,
        width: '100%',
    },
    roleTab: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: RADIUS.pill,
        alignItems: 'center',
    },
    roleTabActive: {
        backgroundColor: COLORS.primary,
    },
    roleTabText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    roleTabTextActive: {
        color: COLORS.white,
        fontWeight: '700',
    },
    formCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
    },
    inputGroup: {
        marginBottom: 14,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textPrimary,
        marginBottom: 6,
    },
    input: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.sm,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 15,
        color: COLORS.textPrimary,
    },
    passwordWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.sm,
        backgroundColor: COLORS.surface,
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 15,
        color: COLORS.textPrimary,
    },
    eyeBtn: {
        paddingHorizontal: 12,
    },
    infoBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primaryTint,
        borderRadius: RADIUS.sm,
        padding: 12,
        gap: 8,
        marginBottom: SPACING.md,
    },
    infoBannerText: {
        flex: 1,
        fontSize: 12,
        color: COLORS.primary,
        lineHeight: 17,
    },
    submitBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 15,
        alignItems: 'center',
    },
    submitBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    submitBtnDisabled: {
        opacity: 0.7,
    },
    submitBtnText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: SPACING.md,
    },
    footerText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    footerLink: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },
});