


import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Href, useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { CongestionLevel, HospitalWithWait } from '@/types';
import { useHospitalStore } from '@/store/useHospitalStore';


type SortOption = 'wait' | 'nearest';

const CONGESTION_BADGE_MAP: Record<
    CongestionLevel,
    { label: string; textColor: string; bgColor: string }
> = {
    low: {
        label: 'Low Wait',
        textColor: COLORS.lowWaitText,
        bgColor: COLORS.lowWaitBg,
    },
    moderate: {
        label: 'Moderate',
        textColor: COLORS.moderateText,
        bgColor: COLORS.moderateBg,
    },
    busy: {
        label: 'Busy',
        textColor: COLORS.busyText,
        bgColor: COLORS.busyBg,
    },
};

const NearbyHospitalsScreen = () => {
    const router = useRouter();
    const { hospitals, isLoading, fetchHospitals } = useHospitalStore();

    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [cityLabel, setCityLabel] = useState('Lagos, NG');
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('wait');
    const [onlyLowCongestion, setOnlyLowCongestion] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Debounce search input so typing doesn't spam requests
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery.trim());
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Request foreground GPS once on mount for distance calculation
    useEffect(() => {
        let isMounted = true;

        const resolveUserLocation = async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    return;
                }

                const position = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });

                if (!isMounted) return;

                const nextCoords = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                setCoords(nextCoords);

                const [place] = await Location.reverseGeocodeAsync({
                    latitude: nextCoords.lat,
                    longitude: nextCoords.lng,
                });

                if (isMounted && place?.city) {
                    const regionCode = place.isoCountryCode || 'NG';
                    setCityLabel(`${place.city}, ${regionCode}`);
                }
            } catch {
                // Keep default Lagos fallback silently if location services are disabled
            }
        };

        resolveUserLocation();

        return () => {
            isMounted = false;
        };
    }, []);

    // Fetch hospitals whenever filters, sort, or coordinates change
    useEffect(() => {
        fetchHospitals({
            lat: coords?.lat,
            lng: coords?.lng,
            sort: sortBy,
            search: debouncedSearch || undefined,
            congestion: onlyLowCongestion ? 'low' : undefined,
        });
    }, [coords, sortBy, debouncedSearch, onlyLowCongestion, fetchHospitals]);

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await fetchHospitals({
            lat: coords?.lat,
            lng: coords?.lng,
            sort: sortBy,
            search: debouncedSearch || undefined,
            congestion: onlyLowCongestion ? 'low' : undefined,
        });
        setIsRefreshing(false);
    }, [coords, sortBy, debouncedSearch, onlyLowCongestion, fetchHospitals]);

    const handleResetFilters = () => {
        setSearchQuery('');
        setDebouncedSearch('');
        setSortBy('wait');
        setOnlyLowCongestion(false);
    };

    const renderHospitalCard = ({ item }: { item: HospitalWithWait }) => {
        const badge = CONGESTION_BADGE_MAP[item.congestionLevel];
        const waitingText =
            item.waitingCount === 1
                ? '1 person waiting'
                : `${item.waitingCount} people waiting`;

        const shortDepartments = item.departments
            .map((dept) => dept.split('/')[0].trim())
            .join(' • ');

        return (
            <Pressable
                onPress={() =>
                    router.push({
                        pathname: '/(patient)/hospital/[id]',
                        params: { id: item._id },
                    })
                }
                style={({ pressed }) => [
                    styles.card,
                    pressed && styles.cardPressed,
                ]}
            >
                <View style={styles.cardTopRow}>
                    <Text style={styles.hospitalName} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={COLORS.textSecondary}
                    />
                </View>

                <Text style={styles.distanceText}>
                    {item.distanceKm !== null
                        ? `${item.distanceKm.toFixed(1)} km away`
                        : item.address}
                </Text>

                {/* Adaptive wrapping pills matching low/moderate/busy card layout */}
                <View style={styles.badgesRow}>
                    {item.isAcceptingPatients ? (
                        <View style={[styles.statusPill, { backgroundColor: badge.bgColor }]}>
                            <View
                                style={[styles.statusDot, { backgroundColor: badge.textColor }]}
                            />
                            <Text style={[styles.statusPillText, { color: badge.textColor }]}>
                                {badge.label} • ~{item.estimatedWaitMins} mins
                            </Text>
                        </View>
                    ) : (
                        <View
                            style={[styles.statusPill, { backgroundColor: COLORS.busyBg }]}
                        >
                            <View
                                style={[styles.statusDot, { backgroundColor: COLORS.busyText }]}
                            />
                            <Text
                                style={[styles.statusPillText, { color: COLORS.busyText }]}
                            >
                                At Capacity • Paused
                            </Text>
                        </View>
                    )}

                    <View style={styles.waitingPill}>
                        <Text style={styles.waitingPillText}>{waitingText}</Text>
                    </View>
                </View>

                <Text style={styles.departmentsText} numberOfLines={1}>
                    {shortDepartments}
                </Text>
            </Pressable>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.container}>
                {/* Top Header */}
                <View style={styles.headerRow}>
                    <Text style={styles.screenTitle}>Nearby Hospitals</Text>
                    <View style={styles.locationPill}>
                        <Ionicons
                            name="location-outline"
                            size={14}
                            color={COLORS.primary}
                        />
                        <Text style={styles.locationPillText} numberOfLines={1}>
                            {cityLabel}
                        </Text>
                    </View>
                </View>

                {/* Search Input */}
                <View style={styles.searchBar}>
                    <Ionicons
                        name="search-outline"
                        size={18}
                        color={COLORS.textSecondary}
                    />
                    <TextInput
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Search hospitals or departments..."
                        placeholderTextColor={COLORS.textSecondary}
                        autoCorrect={false}
                        style={styles.searchInput}
                    />
                    {searchQuery.length > 0 && (
                        <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                            <Ionicons
                                name="close-circle"
                                size={18}
                                color={COLORS.textSecondary}
                            />
                        </Pressable>
                    )}
                </View>

                {/* Filter Chips */}
                <View style={styles.filterRow}>
                    <Pressable
                        onPress={() => setSortBy('wait')}
                        style={[
                            styles.filterChip,
                            sortBy === 'wait' && styles.filterChipActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterChipText,
                                sortBy === 'wait' && styles.filterChipTextActive,
                            ]}
                        >
                            Shortest Wait
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setSortBy('nearest')}
                        style={[
                            styles.filterChip,
                            sortBy === 'nearest' && styles.filterChipActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterChipText,
                                sortBy === 'nearest' && styles.filterChipTextActive,
                            ]}
                        >
                            Nearest
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setOnlyLowCongestion((prev) => !prev)}
                        style={[
                            styles.filterChip,
                            onlyLowCongestion && styles.filterChipActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterChipText,
                                onlyLowCongestion && styles.filterChipTextActive,
                            ]}
                        >
                            Low Congestion
                        </Text>
                    </Pressable>
                </View>

                {/* Hospital Cards List */}
                {isLoading && hospitals.length === 0 ? (
                    <View style={styles.centeredBox}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                        <Text style={styles.loadingText}>Finding nearby hospitals...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={hospitals}
                        keyExtractor={(item) => item._id}
                        renderItem={renderHospitalCard}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={handleRefresh}
                                tintColor={COLORS.primary}
                                colors={[COLORS.primary]}
                            />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyCard}>
                                <Ionicons
                                    name="medical-outline"
                                    size={34}
                                    color={COLORS.primary}
                                />
                                <Text style={styles.emptyTitle}>No hospitals match</Text>
                                <Text style={styles.emptySubtitle}>
                                    Try clearing your search or turning off the Low Congestion filter.
                                </Text>
                                <Pressable
                                    onPress={handleResetFilters}
                                    style={styles.resetBtn}
                                >
                                    <Text style={styles.resetBtnText}>Reset Filters</Text>
                                </Pressable>
                            </View>
                        }
                    />
                )}
            </View>
        </SafeAreaView>
    );
};

export default NearbyHospitalsScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flex: 1,
        paddingHorizontal: SPACING.md,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: SPACING.sm,
        marginBottom: SPACING.md,
        gap: SPACING.sm,
    },
    screenTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.textPrimary,
        letterSpacing: -0.4,
    },
    locationPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primaryTint,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
        gap: 4,
        maxWidth: 140,
    },
    locationPillText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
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
        marginBottom: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: COLORS.textPrimary,
    },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: SPACING.md,
    },
    filterChip: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.pill,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    filterChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textPrimary,
    },
    filterChipTextActive: {
        color: COLORS.white,
        fontWeight: '700',
    },
    listContent: {
        gap: 14,
        paddingBottom: SPACING.lg,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 18,
    },
    cardPressed: {
        backgroundColor: '#FAFCFE',
        borderColor: COLORS.primaryBorder,
    },
    cardTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginBottom: 4,
    },
    hospitalName: {
        flex: 1,
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    distanceText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginBottom: 14,
    },
    badgesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
        marginBottom: 14,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
        gap: 6,
    },
    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },
    statusPillText: {
        fontSize: 12,
        fontWeight: '700',
    },
    waitingPill: {
        backgroundColor: COLORS.primaryTint,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
    },
    waitingPillText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
    },
    departmentsText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '500',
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
    emptyCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: SPACING.lg,
        alignItems: 'center',
        marginTop: SPACING.md,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.textPrimary,
        marginTop: 10,
        marginBottom: 4,
    },
    emptySubtitle: {
        fontSize: 13,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 19,
        marginBottom: SPACING.md,
    },
    resetBtn: {
        backgroundColor: COLORS.primaryTint,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: RADIUS.pill,
    },
    resetBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.primary,
    },
});