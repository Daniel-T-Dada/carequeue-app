

import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

interface StaffHeaderBannerProps {
    hospitalName: string;
    isAcceptingPatients: boolean;
}

export const StaffHeaderBanner = ({
    hospitalName,
    isAcceptingPatients,
}: StaffHeaderBannerProps) => {
    return (
        <View style={styles.banner}>
            <View style={styles.titleBlock}>
                <Text style={styles.hospitalName} numberOfLines={1}>
                    {hospitalName}
                </Text>
                <Text style={styles.subtitle}>Front-Desk Queue Manager</Text>
            </View>

            <View
                style={[
                    styles.statusPill,
                    isAcceptingPatients ? styles.pillAccepting : styles.pillPaused,
                ]}
            >
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>
                    {isAcceptingPatients ? 'Accepting' : 'Paused'}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    banner: {
        backgroundColor: COLORS.slateNavy,
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.sm,
        paddingBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    titleBlock: {
        flex: 1,
    },
    hospitalName: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.white,
        letterSpacing: -0.3,
        marginBottom: 3,
    },
    subtitle: {
        fontSize: 13,
        fontWeight: '500',
        color: '#8899A6',
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
        gap: 6,
    },
    pillAccepting: {
        backgroundColor: '#17BF63',
    },
    pillPaused: {
        backgroundColor: COLORS.busyText,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: COLORS.white,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.white,
    },
});