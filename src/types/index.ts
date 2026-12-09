export type UserRole = 'patient' | 'staff';
export type CongestionLevel = 'low' | 'moderate' | 'busy';
export type QueueUrgency = 'standard' | 'urgent';
export type QueueStatus = 'waiting' | 'in_progress' | 'completed' | 'cancelled';
export type BookingSource = 'app' | 'walk_in';

export interface MedicalInfo {
    bloodGroup: string;
    allergies: string;
    emergencyContact: string;
}

export interface User {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    role: UserRole;
    hospitalId: string | { _id: string; name: string; address: string; city: string } | null;
    staffBadgeId?: string;
    medicalInfo: MedicalInfo;
}

export interface HospitalWithWait {
    _id: string;
    name: string;
    address: string;
    city: string;
    location: {
        type: 'Point';
        coordinates: [number, number]; // [lng, lat]
    };
    departments: string[];
    avgConsultationMins: number;
    isAcceptingPatients: boolean;
    waitingCount: number;
    estimatedWaitMins: number;
    congestionLevel: CongestionLevel;
    distanceKm: number | null;
}

export interface DepartmentQueueSummary {
    department: string;
    waitingCount: number;
    estimatedWaitMins: number;
    congestionLevel: CongestionLevel;
}

export interface HospitalDetail extends HospitalWithWait {
    departmentQueues: DepartmentQueueSummary[];
}

export interface ActiveQueuePass {
    _id: string;
    ticketNumber: string;
    hospital: {
        _id: string;
        name: string;
        address: string;
        avgConsultationMins: number;
        location: {
            type: 'Point';
            coordinates: [number, number];
        };
    };
    patientName: string;
    department: string;
    urgency: QueueUrgency;
    symptomNote: string;
    status: 'waiting' | 'in_progress';
    peopleAhead: number;
    estimatedWaitMins: number;
    createdAt: string;
    calledAt: string | null;
}

export interface QueueEntry {
    _id: string;
    ticketNumber: string;
    hospitalId: string | { _id: string; name: string; address: string };
    patientId: string | null;
    patientName: string;
    bookingSource: BookingSource;
    department: string;
    urgency: QueueUrgency;
    symptomNote: string;
    status: QueueStatus;
    createdAt: string;
    calledAt: string | null;
    completedAt: string | null;
}

export interface StaffDashboardStats {
    waitingCount: number;
    inProgressCount: number;
    servedToday: number;
    avgWaitMins: number;
    isAcceptingPatients: boolean;
    avgConsultationMins: number;
}