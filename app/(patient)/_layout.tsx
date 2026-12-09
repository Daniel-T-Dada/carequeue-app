




import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '@/constants/theme';

const PatientStackLayout = () => {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: COLORS.background },
                animation: 'slide_from_right',
            }}
        >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="hospital/[id]" />
        </Stack>
    );
};

export default PatientStackLayout;