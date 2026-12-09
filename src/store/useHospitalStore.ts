import { create } from 'zustand';
import { api, extractErrorMessage } from '@/services/api';
import { HospitalWithWait, HospitalDetail, CongestionLevel } from '@/types';
import { useToastStore } from '@/store/useToastStore';

interface FetchHospitalsParams {
    lat?: number;
    lng?: number;
    sort?: 'wait' | 'nearest';
    search?: string;
    congestion?: CongestionLevel;
}

interface HospitalState {
    hospitals: HospitalWithWait[];
    selectedHospital: HospitalDetail | null;
    isLoading: boolean;
    isSavingSettings: boolean;
    fetchHospitals: (params?: FetchHospitalsParams) => Promise<void>;
    fetchHospitalDetails: (hospitalId: string, coords?: { lat?: number; lng?: number }) => Promise<void>;
    updateHospitalSettings: (
        hospitalId: string,
        payload: { isAcceptingPatients?: boolean; avgConsultationMins?: number }
    ) => Promise<boolean>;
}

export const useHospitalStore = create<HospitalState>((set, get) => ({
    hospitals: [],
    selectedHospital: null,
    isLoading: false,
    isSavingSettings: false,

    fetchHospitals: async (params) => {
        set({ isLoading: true });
        try {
            const res = await api.get('/hospitals', { params });
            set({ hospitals: res.data.data.hospitals, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
        }
    },

    fetchHospitalDetails: async (hospitalId, coords) => {
        set({ isLoading: true });
        try {
            const res = await api.get(`/hospitals/${hospitalId}`, { params: coords });
            set({ selectedHospital: res.data.data.hospital, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
        }
    },

    updateHospitalSettings: async (hospitalId, payload) => {
        set({ isSavingSettings: true });
        try {
            const res = await api.patch(`/hospitals/${hospitalId}/settings`, payload);
            const updated = res.data.data.hospital;
            const currentSelected = get().selectedHospital;

            set({
                isSavingSettings: false,
                selectedHospital:
                    currentSelected && currentSelected._id === hospitalId
                        ? { ...currentSelected, ...updated }
                        : currentSelected,
            });

            useToastStore.getState().showToast('Hospital settings updated.', 'success');
            return true;
        } catch (error) {
            set({ isSavingSettings: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },
}));