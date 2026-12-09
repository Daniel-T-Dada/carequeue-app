import { create } from 'zustand';
import { api, extractErrorMessage } from '@/services/api';
import {
    ActiveQueuePass,
    QueueEntry,
    QueueUrgency,
    StaffDashboardStats,
} from '@/types';
import { useToastStore } from '@/store/useToastStore';

interface JoinQueuePayload {
    hospitalId: string;
    department: string;
    urgency: QueueUrgency;
    symptomNote?: string;
}

interface WalkInPayload {
    patientName: string;
    department: string;
    urgency: QueueUrgency;
    symptomNote?: string;
}

interface QueueState {
    activePass: ActiveQueuePass | null;
    pastVisits: QueueEntry[];
    staffQueue: QueueEntry[];
    staffStats: StaffDashboardStats;
    isLoading: boolean;
    isSubmitting: boolean;

    // Patient actions (Devs 3 & 4)
    joinQueue: (payload: JoinQueuePayload) => Promise<boolean>;
    fetchMyActivePass: () => Promise<void>;
    fetchMyHistory: () => Promise<void>;
    cancelMyPass: (queueId: string) => Promise<boolean>;

    // Staff actions (Dev 5)
    fetchStaffDashboard: (hospitalId: string) => Promise<void>;
    addWalkIn: (payload: WalkInPayload, hospitalId: string) => Promise<boolean>;
    callNextPatient: (queueId: string, hospitalId: string) => Promise<boolean>;
    markPatientSeen: (queueId: string, hospitalId: string) => Promise<boolean>;
}

const initialStaffStats: StaffDashboardStats = {
    waitingCount: 0,
    inProgressCount: 0,
    servedToday: 0,
    avgWaitMins: 0,
    isAcceptingPatients: true,
    avgConsultationMins: 15,
};

export const useQueueStore = create<QueueState>((set, get) => ({
    activePass: null,
    pastVisits: [],
    staffQueue: [],
    staffStats: initialStaffStats,
    isLoading: false,
    isSubmitting: false,

    joinQueue: async (payload) => {
        set({ isSubmitting: true });
        try {
            const res = await api.post('/queues/join', payload);
            set({ activePass: res.data.data.pass, isSubmitting: false });
            useToastStore.getState().showToast('Queue pass confirmed!', 'success');
            return true;
        } catch (error) {
            set({ isSubmitting: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    fetchMyActivePass: async () => {
        set({ isLoading: true });
        try {
            const res = await api.get('/queues/my-active');
            set({ activePass: res.data.data.pass, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
        }
    },

    fetchMyHistory: async () => {
        try {
            const res = await api.get('/queues/my-history');
            set({ pastVisits: res.data.data.history });
        } catch (error) {
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
        }
    },

    cancelMyPass: async (queueId) => {
        set({ isSubmitting: true });
        try {
            await api.patch(`/queues/${queueId}/cancel`);
            set({ activePass: null, isSubmitting: false });
            await get().fetchMyHistory();
            useToastStore.getState().showToast('Queue booking cancelled.', 'info');
            return true;
        } catch (error) {
            set({ isSubmitting: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    fetchStaffDashboard: async (hospitalId) => {
        set({ isLoading: true });
        try {
            const res = await api.get(`/queues/hospital/${hospitalId}`);
            set({
                staffStats: res.data.data.stats,
                staffQueue: res.data.data.queue,
                isLoading: false,
            });
        } catch (error) {
            set({ isLoading: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
        }
    },

    addWalkIn: async (payload, hospitalId) => {
        set({ isSubmitting: true });
        try {
            await api.post('/queues/walk-in', payload);
            set({ isSubmitting: false });
            await get().fetchStaffDashboard(hospitalId);
            useToastStore.getState().showToast('Walk-in patient added to queue.', 'success');
            return true;
        } catch (error) {
            set({ isSubmitting: false });
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    callNextPatient: async (queueId, hospitalId) => {
        try {
            await api.patch(`/queues/${queueId}/call`);
            await get().fetchStaffDashboard(hospitalId);
            useToastStore.getState().showToast('Patient called for consultation.', 'success');
            return true;
        } catch (error) {
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },

    markPatientSeen: async (queueId, hospitalId) => {
        try {
            await api.patch(`/queues/${queueId}/complete`);
            await get().fetchStaffDashboard(hospitalId);
            useToastStore.getState().showToast('Visit marked as completed.', 'success');
            return true;
        } catch (error) {
            useToastStore.getState().showToast(extractErrorMessage(error), 'error');
            return false;
        }
    },
}));