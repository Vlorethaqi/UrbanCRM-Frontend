
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';

function App() {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to="/dashboard" replace />
                        : <Login />
                }
            />

            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            <Route
                path="/dashboard"
                element={
                    <div>
                        <h1>UrbanCRM Dashboard</h1>
                        <p>Authentication successful.</p>
                    </div>
                }
            />

            <Route
                path="/client"
                element={<div>Client Portal – Coming soon</div>}
            />

            <Route
                path="/partner"
                element={<div>Partner Portal – Coming soon</div>}
            />
        </Routes>
    );
}

export default App;
