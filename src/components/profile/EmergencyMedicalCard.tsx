import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { MedicalInfo } from '@/types';

interface EmergencyMedicalCardProps {
    medicalInfo?: MedicalInfo;
    isSubmitting: boolean;
    onSave: (updated: MedicalInfo) => Promise<boolean>;
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const EmergencyMedicalCard = ({
    medicalInfo,
    isSubmitting,
    onSave,
}: EmergencyMedicalCardProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [bloodGroup, setBloodGroup] = useState(medicalInfo?.bloodGroup || '');
    const [allergies, setAllergies] = useState(medicalInfo?.allergies || '');
    const [emergencyContact, setEmergencyContact] = useState(
        medicalInfo?.emergencyContact || ''
    );

    useEffect(() => {
        if (!isEditing) {
            setBloodGroup(medicalInfo?.bloodGroup || '');
            setAllergies(medicalInfo?.allergies || '');
            setEmergencyContact(medicalInfo?.emergencyContact || '');
        }
    }, [medicalInfo, isEditing]);

    const handleCancelEdit = () => {
        setBloodGroup(medicalInfo?.bloodGroup || '');
        setAllergies(medicalInfo?.allergies || '');
        setEmergencyContact(medicalInfo?.emergencyContact || '');
        setIsEditing(false);
    };

    const handleSave = async () => {
        const ok = await onSave({
            bloodGroup: bloodGroup.trim(),
            allergies: allergies.trim(),
            emergencyContact: emergencyContact.trim(),
        });

        if (ok) {
            setIsEditing(false);
        }
    };

    return (
        <View style={styles.card}>
            {/* Header Row */}
            <View style={styles.headerRow}>
                <Text style={styles.cardTitle}>Emergency Medical Info</Text>

                {!isEditing ? (
                    <Pressable onPress={() => setIsEditing(true)} hitSlop={10}>
                        <Text style={styles.editLink}>Edit Info</Text>
                    </Pressable>
                ) : (
                    <Pressable
                        onPress={handleCancelEdit}
                        disabled={isSubmitting}
                        hitSlop={10}
                    >
                        <Text style={styles.cancelLink}>Cancel</Text>
                    </Pressable>
                )}
            </View>

            {!isEditing ? (
                <View>
                    {/* Row 1: Blood Group */}
                    <View style={[styles.infoRow, styles.rowDivider]}>
                        <Text style={styles.rowLabel}>Blood Group</Text>
                        <Text
                            style={[
                                styles.rowValue,
                                !medicalInfo?.bloodGroup && styles.rowValueMuted,
                            ]}
                        >
                            {medicalInfo?.bloodGroup || 'Not set'}
                        </Text>
                    </View>

                    {/* Row 2: Known Allergies */}
                    <View style={[styles.infoRow, styles.rowDivider]}>
                        <Text style={styles.rowLabel}>Known Allergies</Text>
                        <Text
                            style={[
                                styles.rowValue,
                                !medicalInfo?.allergies && styles.rowValueMuted,
                            ]}
                            numberOfLines={2}
                        >
                            {medicalInfo?.allergies || 'None listed'}
                        </Text>
                    </View>

                    {/* Row 3: Emergency Contact */}
                    <View style={styles.infoRow}>
                        <Text style={styles.rowLabel}>Emergency Contact</Text>
                        <Text
                            style={[
                                styles.rowValue,
                                !medicalInfo?.emergencyContact && styles.rowValueMuted,
                            ]}
                        >
                            {medicalInfo?.emergencyContact || 'Not set'}
                        </Text>
                    </View>
                </View>
            ) : (
                <View style={styles.editForm}>
                    {/* Blood Group Selector */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Blood Group</Text>
                        <View style={styles.chipGrid}>
                            {BLOOD_GROUPS.map((group) => {
                                const active = bloodGroup === group;
                                return (
                                    <Pressable
                                        key={group}
                                        onPress={() => setBloodGroup(group)}
                                        style={[styles.chip, active && styles.chipActive]}
                                    >
                                        <Text
                                            style={[
                                                styles.chipText,
                                                active && styles.chipTextActive,
                                            ]}
                                        >
                                            {group}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>

                    {/* Known Allergies Input */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Known Allergies</Text>
                        <TextInput
                            value={allergies}
                            onChangeText={setAllergies}
                            placeholder="e.g., Penicillin, Peanuts, None"
                            placeholderTextColor={COLORS.textSecondary}
                            style={styles.input}
                        />
                    </View>

                    {/* Emergency Contact Input */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Emergency Contact</Text>
                        <TextInput
                            value={emergencyContact}
                            onChangeText={setEmergencyContact}
                            placeholder="+234 801 234 5678"
                            placeholderTextColor={COLORS.textSecondary}
                            keyboardType="phone-pad"
                            style={styles.input}
                        />
                    </View>

                    <Pressable
                        onPress={handleSave}
                        disabled={isSubmitting}
                        style={({ pressed }) => [
                            styles.saveBtn,
                            pressed && styles.saveBtnPressed,
                            isSubmitting && styles.saveBtnDisabled,
                        ]}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color={COLORS.white} />
                        ) : (
                            <Text style={styles.saveBtnText}>Save Medical Info</Text>
                        )}
                    </Pressable>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 18,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    editLink: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.primary,
    },
    cancelLink: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        gap: 16,
    },
    rowDivider: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    rowLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    rowValue: {
        flex: 1,
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.textPrimary,
        textAlign: 'right',
    },
    rowValueMuted: {
        fontWeight: '500',
        color: COLORS.textSecondary,
    },
    editForm: {
        gap: 14,
        paddingTop: 4,
    },
    fieldGroup: {
        gap: 6,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textPrimary,
    },
    chipGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: RADIUS.pill,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.background,
    },
    chipActive: {
        backgroundColor: COLORS.primaryTint,
        borderColor: COLORS.primary,
    },
    chipText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    chipTextActive: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    input: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.sm,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 14,
        color: COLORS.textPrimary,
    },
    saveBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 4,
    },
    saveBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    saveBtnDisabled: {
        opacity: 0.7,
    },
    saveBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.white,
    },
});