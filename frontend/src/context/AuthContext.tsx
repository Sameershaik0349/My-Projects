import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, Organization } from '../types';
import api from '../services/api';

interface AuthState {
    user: User | null;
    organization: Organization | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

interface AuthContextType extends AuthState {
    login: (token: string, user: User, org?: Organization) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({
        user: null,
        organization: null,
        token: null,
        isAuthenticated: false,
        isLoading: true, // Start in loading state
    });

    // Re-hydrate session on mount
    useEffect(() => {
        try {
            const storedToken = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            const storedOrg = localStorage.getItem('org');

            if (storedToken && storedUser) {
                // Set the default Authorization header globally for the API instance
                api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;

                setState({
                    user: JSON.parse(storedUser),
                    organization: storedOrg ? JSON.parse(storedOrg) : null,
                    token: storedToken,
                    isAuthenticated: true,
                    isLoading: false,
                });
            } else {
                setState((prev) => ({ ...prev, isLoading: false }));
            }
        } catch (error) {
            console.error("Auth Rehydration failed", error);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('org');
            setState((prev) => ({ ...prev, isLoading: false }));
        }
    }, []);

    const login = (token: string, user: User, org?: Organization) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        if (org) {
            localStorage.setItem('org', JSON.stringify(org));
        }

        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        setState({
            user,
            organization: org || null,
            token,
            isAuthenticated: true,
            isLoading: false,
        });
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('org');

        // Clear interceptor token
        delete api.defaults.headers.common['Authorization'];

        setState({
            user: null,
            organization: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
        });
    };

    return (
        <AuthContext.Provider value={{ ...state, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// Global Custom Hook
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
