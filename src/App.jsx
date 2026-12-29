
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAuth } from './context/AuthContext';

import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';

import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

import Businesses from './pages/businesses/Businesses';

function App() {
    const { isAuthenticated, user } = useAuth();

    const getDefaultRoute = () => {
        if (!isAuthenticated) return '/login';

        if (user?.role === 'CLIENT') return '/client';

        if (user?.role === 'PARTNER') return '/partner';

        return '/dashboard';
    };

    return (
        <Routes>
            {/* PUBLIC ROUTES */}

            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to={getDefaultRoute()} replace />
                        : <Login />
                }
            />

            {/* PROTECTED INTERNAL ROUTES */}

            <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EMPLOYEE']} />}>
                <Route element={<MainLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/businesses" element={<Businesses />} />

                    {/* Other internal pages will be added here */}
                </Route>
            </Route>

            {/* CLIENT PORTAL */}

            <Route
                path="/client"
                element={
                    isAuthenticated && user?.role === 'CLIENT'
                        ? <div>Client Portal – Coming soon</div>
                        : <Navigate to={getDefaultRoute()} replace />
                }
            />

            {/* PARTNER PORTAL */}

            <Route
                path="/partner"
                element={
                    isAuthenticated && user?.role === 'PARTNER'
                        ? <div>Partner Portal – Coming soon</div>
                        : <Navigate to={getDefaultRoute()} replace />
                }
            />

            {/* DEFAULT ROUTE */}

            <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />

            <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
        </Routes>
    );
}

export default App;
