import api from './api';
import type { User } from '../types';

export const userService = {
    getTeamMembers: async (): Promise<User[]> => {
        const res = await api.get('/v1/users');
        return res.data.data;
    },
    invite: async (data: { name: string; email: string; role: string }): Promise<User> => {
        const res = await api.post('/v1/users', data);
        return res.data.data;
    },
    updateRole: async (id: string, role: string): Promise<User> => {
        const res = await api.put(`/v1/users/${id}`, { role });
        return res.data.data;
    },
    remove: async (id: string): Promise<void> => {
        await api.delete(`/v1/users/${id}`);
    },
    updateProfile: async (data: { name?: string; currentPassword?: string; newPassword?: string }): Promise<User> => {
        const res = await api.put('/v1/users/me', data);
        return res.data.data;
    },
};
