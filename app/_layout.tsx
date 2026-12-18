import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { Toast } from '@/components/Toast';

const RootLayout = () => {
  const { user, isHydrating, hydrateAuth } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  useEffect(() => {
    if (isHydrating) return;

    const currentSegments = segments as string[];
    const rootGroup = currentSegments[0];
    const authScreen = currentSegments[1];
    const inAuthGroup = rootGroup === '(auth)';

    if (!user) {
      if (!inAuthGroup) {
        router.replace('/(auth)/welcome');
      }
      return;
    }

    if (user.role === 'staff') {
      if (!user.hospitalId) {
        if (authScreen !== 'select-hospital') {
          router.replace('/(auth)/select-hospital');
        }
      } else if (rootGroup !== '(staff)') {
        router.replace('/(staff)');
      }
      return;
    }

    if (user.role === 'patient' && rootGroup !== '(patient)') {
      router.replace('/(patient)/(tabs)');
    }
  }, [user, isHydrating, segments, router]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Slot />
      <Toast />

      {isHydrating && (
        <View style={styles.splashOverlay}>
          <View style={styles.splashBadge}>
            <Ionicons name="pulse" size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.splashTitle}>CareQueue</Text>
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
            style={styles.spinner}
          />
        </View>
      )}
    </SafeAreaProvider>
  );
};

export default RootLayout;

const styles = StyleSheet.create({
  splashOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  splashBadge: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  splashTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  spinner: {
    marginTop: SPACING.md,
  },
});