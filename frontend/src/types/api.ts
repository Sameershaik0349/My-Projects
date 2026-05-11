export interface HealthResponse {
    success: boolean;
    message: string;
}

export interface ApiError {
    message: string;
    statusText?: string;
    status?: number;
}
