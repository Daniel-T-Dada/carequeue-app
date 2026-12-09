import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from '@/services/api';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
    if (!socket) {
        socket = io(API_BASE_URL, {
            transports: ['websocket'],
            autoConnect: true,
        });
    }
    return socket;
};

export const joinHospitalRoom = (hospitalId: string): void => {
    if (!hospitalId) return;
    getSocket().emit('join:hospital', hospitalId);
};

export const leaveHospitalRoom = (hospitalId: string): void => {
    if (!hospitalId) return;
    getSocket().emit('leave:hospital', hospitalId);
};