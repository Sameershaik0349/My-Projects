import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

export default function ProtectedRoute() {
    const { isAuthenticated, isLoading } = useAuth();

    // Wait for the auth context rehydration to finish checking localStorage
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!isAuthenticated) {
        // Redirect them to the /login page
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
