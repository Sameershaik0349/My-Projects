import api from './api';
import type { Employee } from '../types';

export const employeeService = {
    getAll: async (): Promise<Employee[]> => {
        const response = await api.get<{ status: string; data: Employee[] }>('/v1/employees');
        return response.data.data;
    },

    getById: async (id: string): Promise<Employee> => {
        const response = await api.get<{ status: string; data: Employee }>(`/v1/employees/${id}`);
        return response.data.data;
    },

    create: async (data: Partial<Employee>): Promise<Employee> => {
        const response = await api.post<{ status: string; data: Employee }>('/v1/employees', data);
        return response.data.data;
    },

    update: async (id: string, data: Partial<Employee>): Promise<Employee> => {
        const response = await api.put<{ status: string; data: Employee }>(`/v1/employees/${id}`, data);
        return response.data.data;
    },

    delete: async (id: string): Promise<{ status: string; message: string }> => {
        const response = await api.delete<{ status: string; message: string }>(`/v1/employees/${id}`);
        return response.data;
    },
};
