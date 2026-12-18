



import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { ProfileHeaderCard } from '@/components/profile/ProfileHeaderCard';
import { EmergencyMedicalCard } from '@/components/profile/EmergencyMedicalCard';

const ProfileScreen = () => {
    const { user, isSubmitting, updateMedicalId, signOut } = useAuthStore();

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Text style={styles.screenTitle}>Profile & Medical ID</Text>

                    <View style={styles.stack}>
                        <ProfileHeaderCard
                            fullName={user?.fullName || 'Patient'}
                            email={user?.email || ''}
                            roleLabel="Patient Account"
                        />

                        <EmergencyMedicalCard
                            medicalInfo={user?.medicalInfo}
                            isSubmitting={isSubmitting}
                            onSave={updateMedicalId}
                        />

                        <Pressable
                            onPress={signOut}
                            style={({ pressed }) => [
                                styles.signOutCard,
                                pressed && styles.signOutCardPressed,
                            ]}
                        >
                            <Text style={styles.signOutText}>Sign Out</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ProfileScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        padding: SPACING.md,
        paddingBottom: SPACING.xl,
    },
    screenTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.textPrimary,
        letterSpacing: -0.4,
        marginBottom: SPACING.md,
    },
    stack: {
        gap: 14,
    },
    signOutCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    signOutCardPressed: {
        backgroundColor: COLORS.busyBg,
        borderColor: '#F5B8CA',
    },
    signOutText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.busyText,
    },
});
