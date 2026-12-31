
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAuth } from './context/AuthContext';

import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Businesses from './pages/businesses/Businesses';
import Contacts from './pages/contacts/Contacts';
import Activities from './pages/activities/Activities';
import Opportunities from './pages/opportunities/Opportunities';
import Grants from './pages/grants/Grants';
import UserManagement from './pages/users/UserManagement';
import Referrals from './pages/referrals/Referrals';
import ClientPortal from './pages/portals/ClientPortal';
import CompanyManagement from './pages/companies/CompanyManagement';

import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { hasPermission } from './utils/permissions';

function App() {
    const { isAuthenticated, user } = useAuth();

    const getDefaultRoute = () => {
        if (!isAuthenticated) return '/login';

        if (user?.role === 'CLIENT') return '/client';

        if (user?.role === 'PARTNER') return '/partner';

        if (user?.role === 'EMPLOYEE') {
            const modules = ['dashboard', 'businesses', 'contacts', 'activities', 'opportunities', 'grants'];
            const firstAccessibleModule = modules.find((moduleName) => hasPermission(user, moduleName, 'view'));
            return firstAccessibleModule ? `/${firstAccessibleModule}` : '/dashboard';
        }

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

            <Route
                element={
                    <ProtectedRoute
                        allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EMPLOYEE']}
                    />
                }
            >
                <Route element={<MainLayout />}>

                    <Route element={<ProtectedRoute permissionModule="dashboard" />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                    </Route>

                    <Route element={<ProtectedRoute permissionModule="businesses" />}>
                        <Route path="/businesses" element={<Businesses />} />
                    </Route>

                    <Route element={<ProtectedRoute permissionModule="contacts" />}>
                        <Route path="/contacts" element={<Contacts />} />
                    </Route>

                    <Route element={<ProtectedRoute permissionModule="activities" />}>
                        <Route path="/activities" element={<Activities />} />
                    </Route>

                    <Route element={<ProtectedRoute permissionModule="opportunities" />}>
                        <Route path="/opportunities" element={<Opportunities />} />
                    </Route>

                    <Route element={<ProtectedRoute permissionModule="grants" />}>
                        <Route path="/grants" element={<Grants />} />
                    </Route>

                </Route>
            </Route>

            <Route
                element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']} />}
            >
                <Route element={<MainLayout />}>
                    <Route path="/users" element={<UserManagement />} />
                    <Route path="/referrals" element={<Referrals />} />
                </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
                <Route element={<MainLayout />}>
                    <Route path="/companies" element={<CompanyManagement />} />
                </Route>
            </Route>

            {/* CLIENT PORTAL */}

            <Route
                path="/client"
                element={
                    isAuthenticated && user?.role === 'CLIENT'
                        ? <ClientPortal />
                        : <Navigate to={getDefaultRoute()} replace />
                }
            />

            {/* PARTNER PORTAL */}

            <Route
                path="/partner"
                element={
                    isAuthenticated && user?.role === 'PARTNER'
                        ? <Referrals />
                        : <Navigate to={getDefaultRoute()} replace />
                }
            />

            {/* DEFAULT ROUTE */}

            <Route
                path="/"
                element={<Navigate to={getDefaultRoute()} replace />
                }
            />

            {/* UNKNOWN ROUTES */}

            <Route
                path="*"
                element={<Navigate to={getDefaultRoute()} replace />}
            />

        </Routes>
    );
}

export default App;
