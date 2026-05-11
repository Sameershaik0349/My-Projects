import api from './api';
import type { Organization } from '../types';

export const organizationService = {
    get: async (): Promise<Organization> => {
        const res = await api.get('/v1/organization');
        return res.data.data;
    },
    update: async (data: { name: string; adminEmail: string }): Promise<Organization> => {
        const res = await api.put('/v1/organization', data);
        return res.data.data;
    },
};
