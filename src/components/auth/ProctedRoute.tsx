import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router";
import { ROUTES } from "../../routes/route";
import type { RootState } from "../../store/store";

export default function ProtectedRoute() {
    const { user, isAuthenticated } = useSelector((s: RootState) => s.auth);

    if (!isAuthenticated) {
        return <Navigate to={ROUTES.LOGIN} replace />;
    }

    return <Outlet />;
}