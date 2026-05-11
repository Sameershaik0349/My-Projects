import api from './api';
import type { Visitor, VisitorStatus } from '../types';

export const visitorService = {
    getAll: async (): Promise<Visitor[]> => {
        const response = await api.get<{ status: string; data: Visitor[] }>('/v1/visitors');
        return response.data.data;
    },

    getById: async (id: string): Promise<Visitor> => {
        const response = await api.get<{ status: string; data: Visitor }>(`/v1/visitors/${id}`);
        return response.data.data;
    },

    create: async (data: Partial<Visitor>): Promise<Visitor> => {
        const response = await api.post<{ status: string; data: Visitor }>('/v1/visitors', data);
        return response.data.data;
    },

    updateStatus: async (id: string, status: VisitorStatus): Promise<Visitor> => {
        const response = await api.patch<{ status: string; data: Visitor }>(`/v1/visitors/${id}/status`, { status });
        return response.data.data;
    },
};
