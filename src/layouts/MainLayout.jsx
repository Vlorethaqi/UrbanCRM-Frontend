
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

import {
    FiGrid,
    FiBriefcase,
    FiUsers,
    FiCalendar,
    FiTrendingUp,
    FiGift,
    FiBell,
    FiLogOut,
    FiUserCheck,
    FiLayers
} from 'react-icons/fi';
import { hasPermission } from '../utils/permissions';

import './MainLayout.css';

const MainLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [companies, setCompanies] = useState([]);
    const [activeCompanyId, setActiveCompanyId] = useState(() => (
        localStorage.getItem('urbancrm_active_company_id') ||
        (user?.company_id ? String(user.company_id) : '')
    ));

    useEffect(() => {
        if (user?.role !== 'SUPER_ADMIN') return;

        const fetchCompanies = async () => {
            try {
                const response = await api.get('/api/companies');
                const availableCompanies = response.data.data || [];
                setCompanies(availableCompanies);

                const savedId = localStorage.getItem('urbancrm_active_company_id');
                const savedCompanyExists = availableCompanies.some(
                    (company) => String(company.id) === String(savedId)
                );
                const preferredCompany = availableCompanies.find(
                    (company) => String(company.id) === String(user.company_id)
                );
                const nextCompanyId = savedCompanyExists
                    ? String(savedId)
                    : String(preferredCompany?.id || availableCompanies[0]?.id || '');

                if (nextCompanyId) {
                    setActiveCompanyId(nextCompanyId);
                    if (nextCompanyId !== savedId) {
                        localStorage.setItem('urbancrm_active_company_id', nextCompanyId);
                        window.location.reload();
                    }
                }
            } catch (error) {
                console.error('Unable to load companies:', error);
            }
        };

        fetchCompanies();
    }, [user?.role, user?.company_id]);

    useEffect(() => {
        if (user?.role === 'SUPER_ADMIN' && !activeCompanyId) return;

        const fetchNotifications = async () => {
            try {
                const response = await api.get('/api/notifications');
                setNotifications(response.data.data || []);
            } catch (error) {
                console.error('Unable to load notifications:', error);
            }
        };

        fetchNotifications();
    }, [user?.role, activeCompanyId]);

    const handleCompanyChange = (event) => {
        const companyId = event.target.value;
        if (!companyId || companyId === activeCompanyId) return;

        localStorage.setItem('urbancrm_active_company_id', companyId);
        setActiveCompanyId(companyId);
        window.location.reload();
    };

    const unreadCount = notifications.filter((notification) => !notification.is_read).length;

    const handleNotificationClick = async (notification) => {
        if (!notification.is_read) {
            try {
                const response = await api.patch(
                    `/api/notifications/${notification.id}/read`
                );
                setNotifications((current) => current.map((item) =>
                    item.id === notification.id ? response.data.data : item
                ));
            } catch (error) {
                console.error('Unable to mark notification as read:', error);
            }
        }

        if (notification.type === 'GRANT_REQUEST' || notification.type === 'GRANT') {
            navigate('/grants');
        }

        setShowNotifications(false);
    };

    const navigation = [
        {
            label: 'Dashboard',
            path: '/dashboard',
            icon: <FiGrid />
        },
        {
            label: 'Businesses',
            path: '/businesses',
            icon: <FiBriefcase />
        },
        {
            label: 'Contacts',
            path: '/contacts',
            icon: <FiUsers />
        },
        {
            label: 'Activities',
            path: '/activities',
            icon: <FiCalendar />
        },
        {
            label: 'Opportunities',
            path: '/opportunities',
            icon: <FiTrendingUp />
        },
        {
            label: 'Grants',
            path: '/grants',
            icon: <FiGift />
        },
        {
            label: 'Referrals',
            path: '/referrals',
            icon: <FiUsers  />
        },
        ...(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? [{
            label: 'User Management',
            path: '/users',
            icon: <FiUserCheck />
        }] : []),
        ...(user?.role === 'SUPER_ADMIN' ? [{
            label: 'Companies',
            path: '/companies',
            icon: <FiLayers />
        }] : [])
    ];

    const visibleNavigation = navigation.filter((item) => {
        if (item.path === '/users' || item.path === '/companies') return true;
        if (item.path === '/referrals') {
            return ['ADMIN', 'SUPER_ADMIN'].includes(user?.role);
        }
        const moduleName = item.path.slice(1);
        return hasPermission(user, moduleName, 'view');
    });

    const initials = `${user?.first_name?.charAt(0) || ''}${user?.last_name?.charAt(0) || ''}`;

    return (
        <div className="app-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">U</div>
                    <span>UrbanCRM</span>
                </div>

                <div className="sidebar-section">
                    <p className="sidebar-label">WORKSPACE</p>

                    <nav className="sidebar-navigation">
                        {visibleNavigation.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? 'active' : ''}`
                                }
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* Sidebar Bottom */}
                <div className="sidebar-bottom">

                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {initials || 'U'}
                        </div>

                        <div className="user-info">
                            <strong>
                                {user?.first_name} {user?.last_name}
                            </strong>

                            <span>
                                {user?.job_title
                                    ? `${user.job_title} · ${user.role}`
                                    : user?.role}
                            </span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={logout}
                        type="button"
                    >
                        <FiLogOut />
                        <span>Log out</span>
                    </button>

                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">

                <header className="topbar">
                    <div>
                        <h2>Workspace</h2>
                        <p>Welcome to your UrbanCRM workspace.</p>
                    </div>

                    <div className="topbar-actions">
                        {user?.role === 'SUPER_ADMIN' && (
                            <label className="active-company-picker">
                                <span>Company workspace</span>
                                <select value={activeCompanyId} onChange={handleCompanyChange} aria-label="Select company workspace">
                                    {companies.map((company) => (
                                    <option value={String(company.id)} key={company.id}>{company.name}</option>
                                    ))}
                                </select>
                            </label>
                        )}
                        <div className="notification-area">
                            <button
                                className="notification-button"
                                type="button"
                                aria-label="Notifications"
                                onClick={() => setShowNotifications((current) => !current)}
                            >
                                <FiBell />
                                {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
                            </button>

                            {showNotifications && (
                                <div className="notification-menu">
                                    <div className="notification-menu-heading">Notifications</div>
                                    {notifications.length === 0 ? (
                                        <div className="notification-empty">No notifications.</div>
                                    ) : notifications.slice(0, 8).map((notification) => (
                                        <button
                                            type="button"
                                            key={notification.id}
                                            className={`notification-item ${notification.is_read ? '' : 'unread'}`}
                                            onClick={() => handleNotificationClick(notification)}
                                        >
                                            <strong>{notification.title}</strong>
                                            <span>{notification.message}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="page-content">
                    <Outlet />
                </div>

            </main>
        </div>
    );
};

export default MainLayout;
