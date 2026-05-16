import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading || user === null) {
        return (
            <div className="min-h-[60vh] grid place-items-center">
                <Loader2 className="animate-spin text-green-700" size={28} />
            </div>
        );
    }
    if (!user || !user.id) return <Navigate to="/login" replace />;
    return children;
}
