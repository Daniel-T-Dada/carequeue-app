


import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { HospitalWithWait } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useHospitalStore } from '@/store/useHospitalStore';
import { useToastStore } from '@/store/useToastStore';

const SelectHospitalScreen = () => {
    const { assignHospital, signOut, isSubmitting } = useAuthStore();
    const { hospitals, isLoading, fetchHospitals } = useHospitalStore();
    const showToast = useToastStore((s) => s.showToast);

    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchHospitals({ search: search.trim() || undefined });
        }, 250);

        return () => clearTimeout(timer);
    }, [search, fetchHospitals]);

    useEffect(() => {
        if (!selectedId && hospitals.length > 0) {
            setSelectedId(hospitals[0]._id);
        }
    }, [hospitals, selectedId]);

    const handleConfirm = async () => {
        if (!selectedId) {
            showToast('Please select the hospital you are managing.', 'error');
            return;
        }

        await assignHospital(selectedId);
    };

    const renderHospitalItem = ({ item }: { item: HospitalWithWait }) => {
        const isSelected = item._id === selectedId;

        return (
            <Pressable
                onPress={() => setSelectedId(item._id)}
                style={[
                    styles.facilityCard,
                    isSelected && styles.facilityCardSelected,
                ]}
            >
                <View style={styles.facilityInfo}>
                    <Text style={styles.facilityName}>{item.name}</Text>
                    <Text style={styles.facilityAddress} numberOfLines={2}>
                        {item.address}
                    </Text>
                </View>

                {isSelected ? (
                    <View style={styles.radioSelected}>
                        <Ionicons name="checkmark" size={14} color={COLORS.white} />
                    </View>
                ) : (
                    <View style={styles.radioUnselected} />
                )}
            </Pressable>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.topRow}>
                    <Pressable onPress={signOut} hitSlop={12} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
                    </Pressable>
                </View>

                <Text style={styles.title}>Select Your Hospital</Text>
                <Text style={styles.subtitle}>
                    Choose the healthcare facility you are managing today
                </Text>

                <View style={styles.searchBar}>
                    <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
                    <TextInput
                        value={search}
                        onChangeText={setSearch}
                        placeholder="Search hospital name..."
                        placeholderTextColor={COLORS.textSecondary}
                        style={styles.searchInput}
                    />
                    {search.length > 0 && (
                        <Pressable onPress={() => setSearch('')} hitSlop={8}>
                            <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
                        </Pressable>
                    )}
                </View>

                {isLoading && hospitals.length === 0 ? (
                    <View style={styles.centeredBox}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={styles.loadingText}>Loading hospitals...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={hospitals}
                        keyExtractor={(item) => item._id}
                        renderItem={renderHospitalItem}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={styles.centeredBox}>
                                <Text style={styles.loadingText}>
                                    No matching hospitals found.
                                </Text>
                            </View>
                        }
                    />
                )}

                <View style={styles.bottomBar}>
                    <Pressable
                        onPress={handleConfirm}
                        disabled={!selectedId || isSubmitting}
                        style={({ pressed }) => [
                            styles.continueBtn,
                            pressed && styles.continueBtnPressed,
                            (!selectedId || isSubmitting) && styles.continueBtnDisabled,
                        ]}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={styles.continueBtnText}>Continue to Front Desk</Text>
                        )}
                    </Pressable>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default SelectHospitalScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flex: 1,
        paddingHorizontal: SPACING.md,
    },
    topRow: {
        paddingTop: SPACING.xs,
        marginBottom: SPACING.xs,
    },
    backBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: SPACING.md,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.pill,
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 8,
        marginBottom: SPACING.md,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: COLORS.textPrimary,
    },
    listContent: {
        gap: 12,
        paddingBottom: SPACING.lg,
    },
    facilityCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        gap: 12,
    },
    facilityCardSelected: {
        borderWidth: 1.5,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryTint,
    },
    facilityInfo: {
        flex: 1,
    },
    facilityName: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    facilityAddress: {
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 18,
    },
    radioSelected: {
        width: 24,
        height: 24,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioUnselected: {
        width: 24,
        height: 24,
        borderRadius: RADIUS.pill,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    centeredBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: SPACING.xl,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    bottomBar: {
        paddingVertical: SPACING.md,
    },
    continueBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.md,
        paddingVertical: 16,
        alignItems: 'center',
    },
    continueBtnPressed: {
        backgroundColor: COLORS.primaryPressed,
    },
    continueBtnDisabled: {
        opacity: 0.65,
    },
    continueBtnText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '700',
    },
});