




import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';

const PatientTabsLayout = () => {
    const insets = useSafeAreaInsets();
    const bottomPadding = insets.bottom > 0 ? insets.bottom : 10;

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textSecondary,
                tabBarStyle: {
                    backgroundColor: COLORS.surface,
                    borderTopColor: COLORS.border,
                    height: 58 + bottomPadding,
                    paddingBottom: bottomPadding,
                    paddingTop: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Hospitals',
                    tabBarIcon: ({ focused, size }) => (
                        <Ionicons
                            name={focused ? 'medical' : 'medical-outline'}
                            size={size}
                            color={focused ? COLORS.primary : COLORS.textSecondary}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="my-queue"
                options={{
                    title: 'My Queue',
                    tabBarIcon: ({ focused, size }) => (
                        <Ionicons
                            name={focused ? 'time' : 'time-outline'}
                            size={size}
                            color={focused ? COLORS.primary : COLORS.textSecondary}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ focused, size }) => (
                        <Ionicons
                            name={focused ? 'person' : 'person-outline'}
                            size={size}
                            color={focused ? COLORS.primary : COLORS.textSecondary}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="hospital/[id]"
                options={{
                    href: null,
                }}
            />
        </Tabs>
    );
};

export default PatientTabsLayout;