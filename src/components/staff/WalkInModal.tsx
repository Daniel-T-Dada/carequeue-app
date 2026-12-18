import { useEffect, useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { QueueUrgency } from '@/types';
import { useToastStore } from '@/store/useToastStore';

interface WalkInModalProps {
    visible: boolean;
    departments: string[];
    isSubmitting: boolean;
    onClose: () => void;
    onSubmit: (payload: {
        patientName: string;
        department: string;
        urgency: QueueUrgency;
        symptomNote?: string;
    }) => Promise<boolean>;
}

const DEFAULT_DEPARTMENTS = [
    'Emergency / Triage',
    'General Outpatient',
    'Pediatrics',
];

export const WalkInModal = ({
    visible,
    departments,
    isSubmitting,
    onClose,
    onSubmit,
}: WalkInModalProps) => {
    const insets = useSafeAreaInsets();
    const showToast = useToastStore((s) => s.showToast);

    const availableDepartments =
        departments.length > 0 ? departments : DEFAULT_DEPARTMENTS;

    const [patientName, setPatientName] = useState('');
    const [department, setDepartment] = useState(availableDepartments[0]);
    const [urgency, setUrgency] = useState<QueueUrgency>('standard');
    const [symptomNote, setSymptomNote] = useState('');

    useEffect(() => {
        if (
            availableDepartments.length > 0 &&
            !availableDepartments.includes(department)
        ) {
            setDepartment(availableDepartments[0]);
        }
    }, [availableDepartments, department]);

    const handleConfirm = async () => {
        if (!patientName.trim()) {
            showToast("Please enter the walk-in patient's full name.", 'error');
            return;
        }

        const ok = await onSubmit({
            patientName: patientName.trim(),
            department,
            urgency,
            symptomNote: symptomNote.trim() || undefined,
        });

        if (ok) {
            setPatientName('');
            setUrgency('standard');
            setSymptomNote('');
            onClose();
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <Pressable style={styles.backdrop} onPress={onClose} />

                <View
                    style={[
                        styles.sheet,
                        { paddingBottom: Math.max(insets.bottom, 16) + 10 },
                    ]}
                >
                    <View style={styles.handleBar} />

                    <View style={styles.sheetHeader}>
                        <View>
                            <Text style={styles.sheetTitle}>Register Walk-In Patient</Text>
                            <Text style={styles.sheetSubtitle}>
                                Issue an immediate front-desk queue ticket
                            </Text>
                        </View>

                        <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
                            <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                        </Pressable>
                    </View>

                    <ScrollView
                        bounces={false}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Patient Name */}
                        <Text style={styles.fieldLabel}>Patient Full Name</Text>
                        <TextInput
                            value={patientName}
                            onChangeText={setPatientName}
                            placeholder="e.g., Tunde Bakare"
                            placeholderTextColor={COLORS.textSecondary}
                            style={styles.input}
                        />

                        {/* Department Chips */}
                        <Text style={styles.fieldLabel}>Department</Text>
                        <View style={styles.deptWrap}>
                            {availableDepartments.map((dept) => {
                                const active = dept === department;
                                return (
                                    <Pressable
                                        key={dept}
                                        onPress={() => setDepartment(dept)}
                                        style={[styles.deptChip, active && styles.deptChipActive]}
                                    >
                                        <Text
                                            style={[
                                                styles.deptChipText,
                                                active && styles.deptChipTextActive,
                                            ]}
                                        >
                                            {dept}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        {/* Urgency */}
                        <Text style={styles.fieldLabel}>Triage Priority</Text>
                        <View style={styles.urgencyRow}>
                            <Pressable
                                onPress={() => setUrgency('standard')}
                                style={[
                                    styles.urgencyBtn,
                                    urgency === 'standard' && styles.urgencyStandardActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.urgencyText,
                                        urgency === 'standard' && { color: COLORS.primary },
                                    ]}
                                >
                                    Standard Visit
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() => setUrgency('urgent')}
                                style={[
                                    styles.urgencyBtn,
                                    urgency === 'urgent' && styles.urgencyUrgentActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.urgencyText,
                                        urgency === 'urgent' && { color: COLORS.busyText },
                                    ]}
                                >
                                    Urgent / Emergency
                                </Text>
                            </Pressable>
                        </View>

                        {/* Optional Note */}
                        <Text style={styles.fieldLabel}>Triage Note (Optional)</Text>
                        <TextInput
                            value={symptomNote}
                            onChangeText={setSymptomNote}
                            placeholder="e.g., Referred from reception, acute pain..."
                            placeholderTextColor={COLORS.textSecondary}
                            style={styles.input}
                        />

                        <Pressable
                            onPress={handleConfirm}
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
                                <Text style={styles.submitBtnText}>Add to Live Queue</Text>
                            )}
                        </Pressable>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: 'rgba(20, 23, 26, 0.45)',
    },
    sheet: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: RADIUS.xl,
        borderTopRightRadius: RADIUS.xl,
        paddingHorizontal: SPACING.md,
        paddingTop: 10,
        maxHeight: '88%',
    },
    handleBar: {
        alignSelf: 'center',
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.border,
        marginBottom: 14,
    },
    sheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
        gap: 12,
    },
    sheetTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.textPrimary,
    },
    sheetSubtitle: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        color: COLORS.textPrimary,
        marginBottom: SPACING.md,
    },
    deptWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: SPACING.md,
    },
    deptChip: {
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.pill,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    deptChipActive: {
        backgroundColor: COLORS.primaryTint,
        borderColor: COLORS.primary,
    },
    deptChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    deptChipTextActive: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    urgencyRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: SPACING.md,
    },
    urgencyBtn: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingVertical: 13,
        alignItems: 'center',
    },
    urgencyStandardActive: {
        backgroundColor: COLORS.primaryTint,
        borderColor: COLORS.primary,
        borderWidth: 1.5,
    },
    urgencyUrgentActive: {
        backgroundColor: COLORS.busyBg,
        borderColor: COLORS.busyText,
        borderWidth: 1.5,
    },
    urgencyText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    submitBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 4,
    },
    submitBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    submitBtnDisabled: {
        opacity: 0.65,
    },
    submitBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.white,
    },
});