import api from './api';
import type { Activity, ActivityStat } from '../types';

export const activityService = {
    getRecent: async (limit = 20): Promise<Activity[]> => {
        const res = await api.get(`/v1/activity?limit=${limit}`);
        return res.data.data;
    },
    getStats: async (): Promise<ActivityStat[]> => {
        const res = await api.get('/v1/activity/stats');
        return res.data.data;
    },
};
