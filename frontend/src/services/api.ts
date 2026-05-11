import axios from 'axios';

// Create a configured Axios instance
const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Pointing to the Express backend
    timeout: 10000, // 10 second timeout
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach JWT from localStorage on every request automatically
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Global response interceptor: Kick user to login if backend throws a 401 Unauthorized
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear storage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('org');

            // Attempt a soft redirect (avoiding hard window.location.href if possible, 
            // but acceptable as a fallback for pure API abstraction)
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
