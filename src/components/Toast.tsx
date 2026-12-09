

import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { ToastType, useToastStore } from '@/store/useToastStore';

interface ToastVisualConfig {
    icon: keyof typeof Ionicons.glyphMap;
    accentColor: string;
    badgeBg: string;
    borderColor: string;
}

const TOAST_CONFIG: Record<ToastType, ToastVisualConfig> = {
    success: {
        icon: 'checkmark-circle',
        accentColor: COLORS.lowWaitText,
        badgeBg: COLORS.lowWaitBg,
        borderColor: '#B7EBD0',
    },
    error: {
        icon: 'alert-circle',
        accentColor: COLORS.busyText,
        badgeBg: COLORS.busyBg,
        borderColor: '#F5B8CA',
    },
    info: {
        icon: 'information-circle',
        accentColor: COLORS.primary,
        badgeBg: COLORS.primaryTint,
        borderColor: COLORS.primaryBorder,
    },
};

export const Toast = () => {
    const { visible, message, type, hideToast } = useToastStore();
    const insets = useSafeAreaInsets();

    const [rendered, setRendered] = useState(visible);
    const translateY = useRef(new Animated.Value(-80)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            setRendered(true);
            Animated.parallel([
                Animated.spring(translateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    damping: 18,
                    stiffness: 180,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 180,
                    useNativeDriver: true,
                }),
            ]).start();
        } else if (rendered) {
            Animated.parallel([
                Animated.timing(translateY, {
                    toValue: -80,
                    duration: 180,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 160,
                    useNativeDriver: true,
                }),
            ]).start(({ finished }) => {
                if (finished) {
                    setRendered(false);
                }
            });
        }
    }, [visible, rendered, translateY, opacity]);

    if (!rendered || !message) {
        return null;
    }

    const config = TOAST_CONFIG[type];

    return (
        <View
            pointerEvents="box-none"
            style={[
                styles.wrapper,
                { top: Math.max(insets.top, SPACING.md) + SPACING.xs },
            ]}
        >
            <Animated.View
                style={[
                    styles.container,
                    {
                        borderColor: config.borderColor,
                        opacity,
                        transform: [{ translateY }],
                    },
                ]}
            >
                <View style={[styles.iconBadge, { backgroundColor: config.badgeBg }]}>
                    <Ionicons name={config.icon} size={20} color={config.accentColor} />
                </View>

                <Text style={styles.message} numberOfLines={3}>
                    {message}
                </Text>

                <Pressable
                    onPress={hideToast}
                    hitSlop={10}
                    style={({ pressed }) => [
                        styles.closeButton,
                        pressed && styles.closeButtonPressed,
                    ]}
                >
                    <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                </Pressable>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        left: SPACING.md,
        right: SPACING.md,
        zIndex: 9999,
        elevation: 10,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderRadius: RADIUS.lg,
        paddingVertical: 12,
        paddingHorizontal: SPACING.md,
        gap: 12,
        shadowColor: COLORS.slateNavy,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    iconBadge: {
        width: 34,
        height: 34,
        borderRadius: RADIUS.pill,
        alignItems: 'center',
        justifyContent: 'center',
    },
    message: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.textPrimary,
        lineHeight: 20,
    },
    closeButton: {
        padding: SPACING.xs,
        borderRadius: RADIUS.pill,
    },
    closeButtonPressed: {
        backgroundColor: COLORS.background,
    },
});