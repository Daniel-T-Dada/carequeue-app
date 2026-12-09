import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const API_BASE_URL = (
    process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'carequeue_jwt_token';

export const api = axios.create({
    baseURL: `${API_BASE_URL}/api`,
    timeout: 12000,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const extractErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        return (
            (error.response?.data as { message?: string })?.message ||
            error.message ||
            'Network error. Please check your connection.'
        );
    }
    if (error instanceof Error) {
        return error.message;
    }
    return 'An unexpected error occurred.';
};