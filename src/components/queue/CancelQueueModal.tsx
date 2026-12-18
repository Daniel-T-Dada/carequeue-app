import {
    ActivityIndicator,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

interface CancelQueueModalProps {
    visible: boolean;
    ticketNumber: string;
    hospitalName: string;
    isSubmitting: boolean;
    onClose: () => void;
    onConfirmCancel: () => Promise<void>;
}

export const CancelQueueModal = ({
    visible,
    ticketNumber,
    hospitalName,
    isSubmitting,
    onClose,
    onConfirmCancel,
}: CancelQueueModalProps) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <Pressable style={styles.backdrop} onPress={onClose} />

                <View style={styles.dialog}>
                    <View style={styles.iconBadge}>
                        <Ionicons name="warning-outline" size={26} color={COLORS.busyText} />
                    </View>

                    <Text style={styles.title}>Leave Queue?</Text>
                    <Text style={styles.message}>
                        Are you sure you want to release pass #{ticketNumber} at{' '}
                        {hospitalName}? You will lose your current spot in line.
                    </Text>

                    <View style={styles.buttonRow}>
                        <Pressable
                            onPress={onClose}
                            disabled={isSubmitting}
                            style={styles.keepBtn}
                        >
                            <Text style={styles.keepBtnText}>Keep Spot</Text>
                        </Pressable>

                        <Pressable
                            onPress={onConfirmCancel}
                            disabled={isSubmitting}
                            style={styles.confirmBtn}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <Text style={styles.confirmBtnText}>Yes, Leave</Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: 'rgba(20, 23, 26, 0.5)',
    },
    dialog: {
        width: '100%',
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        alignItems: 'center',
    },
    iconBadge: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: COLORS.busyBg,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    title: {
        fontSize: 19,
        fontWeight: '800',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    message: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: SPACING.lg,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    keepBtn: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingVertical: 13,
        alignItems: 'center',
    },
    keepBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    confirmBtn: {
        flex: 1,
        backgroundColor: COLORS.busyText,
        borderRadius: RADIUS.md,
        paddingVertical: 13,
        alignItems: 'center',
    },
    confirmBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.white,
    },
});