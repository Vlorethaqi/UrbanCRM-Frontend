
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

const ProtectedRoute = ({ allowedRoles, permissionModule, permissionAction = 'view' }) => {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        if (user?.role === 'CLIENT') {
            return <Navigate to="/client" replace />;
        }

        if (user?.role === 'PARTNER') {
            return <Navigate to="/partner" replace />;
        }

        return <Navigate to="/dashboard" replace />;
    }

    if (permissionModule && !hasPermission(user, permissionModule, permissionAction)) {
        return (
            <div className="access-denied-message">
                You do not have access to this module. Please contact your administrator.
            </div>
        );
    }

    return <Outlet />;
};

export default ProtectedRoute;
