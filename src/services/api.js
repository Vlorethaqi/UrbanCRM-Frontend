
import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Attach JWT token to authenticated requests.
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('urbancrm_token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        const activeCompanyId = localStorage.getItem('urbancrm_active_company_id');
        if (activeCompanyId) {
            config.headers['x-company-id'] = activeCompanyId;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
