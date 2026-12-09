
import { Stack } from 'expo-router';
import { COLORS } from '@/constants/theme';

const AuthLayout = () => {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: COLORS.background },
                animation: 'slide_from_right',
            }}
        >
            <Stack.Screen name="welcome" />
            <Stack.Screen name="signin" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="select-hospital" />
        </Stack>
    );
};

export default AuthLayout;