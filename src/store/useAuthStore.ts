import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api, TOKEN_STORAGE_KEY, extractErrorMessage } from '@/services/api';
import { User, UserRole, MedicalInfo } from '@/types';
import { useToastStore } from '@/store/useToastStore';

interface SignUpPayload {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isHydrating: boolean;
    isSubmitting: boolean;
    hydrateAuth: () => Promise<void>;
    signIn: (email: string, password: string) => Promise<boolean>;
    signUp: (payload: SignUpPayload) => Promise<boolean>;
    assignHospital: (hospitalId: string) => Promise<boolean>;
    updateMedicalId: (info: Partial<MedicalInfo>) => Promise<boolean>;
    signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isHydrating: true,
    isSubmitting: false,

    hydrateAuth: async () => {
        try {
            const savedToken = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
            if (!savedToken) {
                set({ user: null, token: null, isHydrating: false });
                return;
            }

            const res = await api.get('/auth/me');
            set({
                user: res.data.data.user,
                token: savedToken,
                isHydrating: false,
            });
        } catch {
            await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
            set({ user: null, token: null, isHydrating: false });
        }
    },

    signIn: async (email, password) => {
        set({ isSubmitting: true });
        try {
            const res = await api.post('/auth/signin', { email, password });
            const { token, user } = res.data.data;
            await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token);
            set({ token, user, isSubmitting: false });
            useToastStore.getState().showToast(`Welcome back, ${user.fullName.split(' ')[0]}!`, 'success');
            return true;
        } catch (error) {
            set({ isSubmitting: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    signUp: async (payload) => {
        set({ isSubmitting: true });
        try {
            const res = await api.post('/auth/signup', payload);
            const { token, user } = res.data.data;
            await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token);
            set({ token, user, isSubmitting: false });
            useToastStore.getState().showToast('Account created successfully!', 'success');
            return true;
        } catch (error) {
            set({ isSubmitting: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    assignHospital: async (hospitalId) => {
        set({ isSubmitting: true });
        try {
            const res = await api.patch('/auth/assign-hospital', { hospitalId });
            set({ user: res.data.data.user, isSubmitting: false });
            useToastStore.getState().showToast('Hospital assigned to your account.', 'success');
            return true;
        } catch (error) {
            set({ isSubmitting: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    updateMedicalId: async (info) => {
        set({ isSubmitting: true });
        try {
            const res = await api.patch('/users/medical-id', info);
            set({ user: res.data.data.user, isSubmitting: false });
            useToastStore.getState().showToast('Emergency Medical ID updated.', 'success');
            return true;
        } catch (error) {
            set({ isSubmitting: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    signOut: async () => {
        await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
        set({ user: null, token: null });
        useToastStore.getState().showToast('Signed out.', 'info');
    },
}));