
import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { MedicalInfo } from '@/types';

const ProfileScreen = () => {
    const {
        user,
        signOut,
        updateMedicalId,
        isSubmitting,
    } = useAuthStore();

    const [isEditing, setIsEditing] = useState(false);

    const [form, setForm] = useState<MedicalInfo>({
        bloodGroup: '',
        allergies: '',
        emergencyContact: '',
    });

    const initials = user?.fullName
        ? user.fullName
            .trim()
            .split(/\s+/)
            .map((name) => name[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()
        : 'P';

    const openEditModal = () => {
        setForm({
            bloodGroup: user?.medicalInfo?.bloodGroup ?? '',
            allergies: user?.medicalInfo?.allergies ?? '',
            emergencyContact: user?.medicalInfo?.emergencyContact ?? '',
        });

        setIsEditing(true);
    };

    const handleSave = async () => {
        const success = await updateMedicalId(form);

        if (success) {
            setIsEditing(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.screenTitle}>
                    Profile & Medical ID
                </Text>

                {/* Patient Profile Card */}
                <View style={styles.profileCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {initials}
                        </Text>
                    </View>

                    <Text style={styles.patientName}>
                        {user?.fullName || 'Patient'}
                    </Text>

                    <Text style={styles.email}>
                        {user?.email || 'No email available'}
                    </Text>

                    <Text style={styles.accountType}>
                        Patient Account
                    </Text>
                </View>

                {/* Emergency Medical Information */}
                <View style={styles.medicalSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            Emergency Medical Info
                        </Text>

                        <Pressable
                            onPress={openEditModal}
                            accessibilityRole="button"
                            accessibilityLabel="Edit medical information"
                        >
                            <Text style={styles.editText}>
                                Edit Info
                            </Text>
                        </Pressable>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>
                            Blood Group
                        </Text>
                        <Text style={styles.infoValue}>
                            {user?.medicalInfo?.bloodGroup || 'Not provided'}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>
                            Known Allergies
                        </Text>
                        <Text style={styles.infoValue}>
                            {user?.medicalInfo?.allergies || 'None provided'}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>
                            Emergency Contact
                        </Text>
                        <Text style={styles.infoValue}>
                            {user?.medicalInfo?.emergencyContact || 'Not provided'}
                        </Text>
                    </View>
                </View>

                {/* Sign Out */}
                <Pressable
                    onPress={signOut}
                    style={styles.signOutBtn}
                    accessibilityRole="button"
                >
                    <Text style={styles.signOutText}>
                        Sign Out
                    </Text>
                </Pressable>
            </ScrollView>

            {/* Edit Medical Information Modal */}
            <Modal
                visible={isEditing}
                transparent
                animationType="slide"
                onRequestClose={() => setIsEditing(false)}
            >
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>
                            Edit Medical Information
                        </Text>

                        <Text style={styles.inputLabel}>
                            Blood Group
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. O+"
                            placeholderTextColor={COLORS.textSecondary}
                            value={form.bloodGroup}
                            onChangeText={(value) =>
                                setForm((prev) => ({
                                    ...prev,
                                    bloodGroup: value,
                                }))
                            }
                        />

                        <Text style={styles.inputLabel}>
                            Known Allergies
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Penicillin or None"
                            placeholderTextColor={COLORS.textSecondary}
                            value={form.allergies}
                            onChangeText={(value) =>
                                setForm((prev) => ({
                                    ...prev,
                                    allergies: value,
                                }))
                            }
                        />

                        <Text style={styles.inputLabel}>
                            Emergency Contact
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter emergency contact number"
                            placeholderTextColor={COLORS.textSecondary}
                            keyboardType="phone-pad"
                            value={form.emergencyContact}
                            onChangeText={(value) =>
                                setForm((prev) => ({
                                    ...prev,
                                    emergencyContact: value,
                                }))
                            }
                        />

                        <Pressable
                            onPress={handleSave}
                            disabled={isSubmitting}
                            style={[
                                styles.saveBtn,
                                isSubmitting && styles.disabledBtn,
                            ]}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.saveText}>
                                    Save Changes
                                </Text>
                            )}
                        </Pressable>

                        <Pressable
                            onPress={() => setIsEditing(false)}
                            disabled={isSubmitting}
                            style={styles.cancelBtn}
                        >
                            <Text style={styles.cancelText}>
                                Cancel
                            </Text>
                        </Pressable>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
};

export default ProfileScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    container: {
        padding: SPACING.md,
        paddingBottom: SPACING.xl,
    },

    screenTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: SPACING.lg,
    },

    profileCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },

    avatar: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: COLORS.primaryTint,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },

    avatarText: {
        fontSize: 25,
        fontWeight: '700',
        color: COLORS.primary,
    },

    patientName: {
        fontSize: 21,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 5,
    },

    email: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: SPACING.sm,
    },

    accountType: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.primary,
    },

    medicalSection: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
        marginBottom: SPACING.xl,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
        flexShrink: 1,
    },

    editText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },

    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        gap: SPACING.md,
    },

    infoLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        flex: 1,
    },

    infoValue: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textPrimary,
        flex: 1,
        textAlign: 'right',
    },

    signOutBtn: {
        alignSelf: 'center',
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.md,
    },

    signOutText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.busyText,
    },

    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        padding: SPACING.md,
    },

    modalCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: SPACING.lg,
    },

    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textPrimary,
        marginBottom: SPACING.sm,
    },

    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        color: COLORS.textPrimary,
        fontSize: 15,
        marginBottom: SPACING.md,
        backgroundColor: COLORS.background,
    },

    saveBtn: {
        backgroundColor: COLORS.primary,
        padding: SPACING.md,
        borderRadius: RADIUS.md,
        alignItems: 'center',
        marginTop: SPACING.md,
    },

    disabledBtn: {
        opacity: 0.6,
    },

    saveText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
    },

    cancelBtn: {
        padding: SPACING.md,
        alignItems: 'center',
        marginTop: SPACING.sm,
    },

    cancelText: {
        color: COLORS.textSecondary,
        fontWeight: '600',
        fontSize: 15,
    },
});
