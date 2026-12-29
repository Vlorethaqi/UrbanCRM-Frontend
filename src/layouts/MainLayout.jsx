
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import {
    FiGrid,
    FiBriefcase,
    FiUsers,
    FiCalendar,
    FiTrendingUp,
    FiGift,
    FiBell,
    FiLogOut
} from 'react-icons/fi';

import './MainLayout.css';

const MainLayout = () => {
    const { user, logout } = useAuth();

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
        }
    ];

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
                        {navigation.map((item) => (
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

                            <span>{user?.role}</span>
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

                    <button
                        className="notification-button"
                        type="button"
                        aria-label="Notifications"
                    >
                        <FiBell />
                    </button>
                </header>

                <div className="page-content">
                    <Outlet />
                </div>

            </main>
        </div>
    );
};

export default MainLayout;
