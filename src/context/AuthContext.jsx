
import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('urbancrm_user');

        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem('urbancrm_token');
    });

    const login = async (email, password) => {
        const response = await api.post('/api/auth/login', {
            email,
            password
        });

        const { token: newToken, user: loggedInUser } = response.data.data;

        localStorage.setItem('urbancrm_token', newToken);
        localStorage.setItem('urbancrm_user', JSON.stringify(loggedInUser));

        if (loggedInUser.role === 'SUPER_ADMIN' && loggedInUser.company_id) {
            localStorage.setItem('urbancrm_active_company_id', String(loggedInUser.company_id));
        } else {
            localStorage.removeItem('urbancrm_active_company_id');
        }

        setToken(newToken);
        setUser(loggedInUser);

        return loggedInUser;
    };

    const logout = () => {
        localStorage.removeItem('urbancrm_token');
        localStorage.removeItem('urbancrm_user');
        localStorage.removeItem('urbancrm_active_company_id');

        setToken(null);
        setUser(null);
    };

    const isAuthenticated = Boolean(token && user);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
};
