import api from './api';
import type { User, Organization } from '../types';

export interface AuthResponse {
    status: string;
    data: {
        token: string;
        user: User;
        organization?: Organization;
    };
}

export const authService = {
    // Login with credentials
    login: async (email: string, password: string, subdomain?: string) => {
        // Note: Adjusting the payload to match backend `authController.ts`
        const payload = subdomain
            ? { email, password, subdomain }
            : { email, password };

        const response = await api.post<AuthResponse>('/v1/auth/login', payload);
        return response.data;
    },

    // Register a completely new organization
    register: async (
        organizationName: string,
        subdomain: string,
        adminName: string,
        adminEmail: string,
        password: string
    ) => {
        const payload = {
            organizationName,
            subdomain,
            adminName,
            adminEmail,
            password,
        };

        const response = await api.post<AuthResponse>('/v1/auth/register', payload);
        return response.data;
    },
};
