

import React, { useState } from 'react';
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
import { DepartmentQueueSummary, QueueUrgency } from '@/types';

interface JoinQueueModalProps {
    visible: boolean;
    hospitalName: string;
    departmentQueues: DepartmentQueueSummary[];
    selectedDepartment: string;
    onSelectDepartment: (department: string) => void;
    isSubmitting: boolean;
    onClose: () => void;
    onConfirm: (payload: {
        urgency: QueueUrgency;
        symptomNote: string;
    }) => Promise<void>;
}

export const JoinQueueModal = ({
    visible,
    hospitalName,
    departmentQueues,
    selectedDepartment,
    onSelectDepartment,
    isSubmitting,
    onClose,
    onConfirm,
}: JoinQueueModalProps) => {
    const insets = useSafeAreaInsets();
    const [urgency, setUrgency] = useState<QueueUrgency>('standard');
    const [symptomNote, setSymptomNote] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const activeDept =
        departmentQueues.find((d) => d.department === selectedDepartment) ||
        departmentQueues[0] ||
        null;

    const peopleAheadCount = activeDept?.waitingCount ?? 0;
    const peopleAheadLabel =
        peopleAheadCount === 1
            ? '1 person ahead of you.'
            : `${peopleAheadCount} people ahead of you.`;

    const handleClose = () => {
        setDropdownOpen(false);
        onClose();
    };

    const handleSubmit = async () => {
        setDropdownOpen(false);
        await onConfirm({
            urgency,
            symptomNote: symptomNote.trim(),
        });
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <Pressable style={styles.backdrop} onPress={handleClose} />

                <View
                    style={[
                        styles.sheet,
                        { paddingBottom: Math.max(insets.bottom, 16) + 10 },
                    ]}
                >
                    <View style={styles.handleBar} />

                    {/* Header */}
                    <View style={styles.sheetHeader}>
                        <View style={styles.headerTextGroup}>
                            <Text style={styles.sheetTitle}>Join Queue</Text>
                            <Text style={styles.sheetSubtitle} numberOfLines={1}>
                                {hospitalName}
                            </Text>
                        </View>

                        <Pressable
                            onPress={handleClose}
                            hitSlop={10}
                            style={styles.closeBtn}
                        >
                            <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                        </Pressable>
                    </View>

                    <ScrollView
                        bounces={false}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Select Department Dropdown */}
                        <Text style={styles.fieldLabel}>Select Department</Text>
                        <Pressable
                            onPress={() => setDropdownOpen((prev) => !prev)}
                            style={[
                                styles.dropdownTrigger,
                                dropdownOpen && styles.dropdownTriggerActive,
                            ]}
                        >
                            <Text style={styles.dropdownValue} numberOfLines={1}>
                                {activeDept
                                    ? `${activeDept.department} (~${activeDept.estimatedWaitMins} mins)`
                                    : 'Select a department'}
                            </Text>
                            <Ionicons
                                name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
                                size={18}
                                color={COLORS.primary}
                            />
                        </Pressable>

                        {dropdownOpen && (
                            <View style={styles.dropdownMenu}>
                                {departmentQueues.map((dept, index) => {
                                    const isCurrent = dept.department === selectedDepartment;
                                    const isLast = index === departmentQueues.length - 1;

                                    return (
                                        <Pressable
                                            key={dept.department}
                                            onPress={() => {
                                                onSelectDepartment(dept.department);
                                                setDropdownOpen(false);
                                            }}
                                            style={[
                                                styles.dropdownOption,
                                                !isLast && styles.dropdownOptionBorder,
                                                isCurrent && styles.dropdownOptionSelected,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.dropdownOptionText,
                                                    isCurrent && styles.dropdownOptionTextSelected,
                                                ]}
                                            >
                                                {dept.department} (~{dept.estimatedWaitMins} mins)
                                            </Text>
                                            {isCurrent && (
                                                <Ionicons
                                                    name="checkmark"
                                                    size={16}
                                                    color={COLORS.primary}
                                                />
                                            )}
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}

                        {/* Visit Urgency */}
                        <Text style={styles.fieldLabel}>Visit Urgency</Text>
                        <View style={styles.urgencyRow}>
                            <Pressable
                                onPress={() => setUrgency('standard')}
                                style={[
                                    styles.urgencyBtn,
                                    urgency === 'standard' && styles.urgencyBtnStandardActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.urgencyBtnText,
                                        urgency === 'standard' &&
                                        styles.urgencyBtnTextStandardActive,
                                    ]}
                                >
                                    Standard Visit
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() => setUrgency('urgent')}
                                style={[
                                    styles.urgencyBtn,
                                    urgency === 'urgent' && styles.urgencyBtnUrgentActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.urgencyBtnText,
                                        urgency === 'urgent' && styles.urgencyBtnTextUrgentActive,
                                    ]}
                                >
                                    Urgent / Emergency
                                </Text>
                            </Pressable>
                        </View>

                        {/* Brief Symptom Note */}
                        <Text style={styles.fieldLabel}>Brief Symptom Note (Optional)</Text>
                        <TextInput
                            value={symptomNote}
                            onChangeText={setSymptomNote}
                            placeholder="e.g., High fever, ankle sprain"
                            placeholderTextColor={COLORS.textSecondary}
                            style={styles.noteInput}
                        />

                        {/* Queue Info Banner */}
                        <View style={styles.infoBanner}>
                            <Ionicons
                                name="ticket-outline"
                                size={18}
                                color={COLORS.primary}
                                style={styles.bannerIcon}
                            />
                            <Text style={styles.infoBannerText}>
                                You will be assigned a digital queue pass with{' '}
                                {peopleAheadLabel}
                            </Text>
                        </View>

                        {/* Confirm CTA */}
                        <Pressable
                            onPress={handleSubmit}
                            disabled={isSubmitting || !activeDept}
                            style={({ pressed }) => [
                                styles.confirmBtn,
                                pressed && styles.confirmBtnPressed,
                                (isSubmitting || !activeDept) && styles.confirmBtnDisabled,
                            ]}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color={COLORS.white} />
                            ) : (
                                <Text style={styles.confirmBtnText}>
                                    Confirm & Get Queue Pass
                                </Text>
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
    headerTextGroup: {
        flex: 1,
    },
    sheetTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.textPrimary,
        letterSpacing: -0.3,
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
    dropdownTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingHorizontal: 14,
        paddingVertical: 13,
        marginBottom: SPACING.md,
        gap: 8,
    },
    dropdownTriggerActive: {
        borderColor: COLORS.primary,
        marginBottom: 6,
    },
    dropdownValue: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.textPrimary,
    },
    dropdownMenu: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        marginBottom: SPACING.md,
        overflow: 'hidden',
    },
    dropdownOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    dropdownOptionBorder: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    dropdownOptionSelected: {
        backgroundColor: COLORS.primaryTint,
    },
    dropdownOptionText: {
        fontSize: 14,
        color: COLORS.textPrimary,
    },
    dropdownOptionTextSelected: {
        fontWeight: '700',
        color: COLORS.primary,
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
        paddingVertical: 14,
        paddingHorizontal: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    urgencyBtnStandardActive: {
        backgroundColor: COLORS.primaryTint,
        borderWidth: 1.5,
        borderColor: COLORS.primary,
    },
    urgencyBtnUrgentActive: {
        backgroundColor: COLORS.busyBg,
        borderWidth: 1.5,
        borderColor: COLORS.busyText,
    },
    urgencyBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textPrimary,
        textAlign: 'center',
    },
    urgencyBtnTextStandardActive: {
        color: COLORS.primary,
    },
    urgencyBtnTextUrgentActive: {
        color: COLORS.busyText,
    },
    noteInput: {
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
    infoBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: COLORS.primaryTint,
        borderRadius: RADIUS.md,
        padding: 12,
        gap: 10,
        marginBottom: SPACING.md,
    },
    bannerIcon: {
        marginTop: 1,
    },
    infoBannerText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.textPrimary,
        lineHeight: 19,
    },
    confirmBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 16,
        alignItems: 'center',
    },
    confirmBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    confirmBtnDisabled: {
        opacity: 0.65,
    },
    confirmBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.white,
    },
});