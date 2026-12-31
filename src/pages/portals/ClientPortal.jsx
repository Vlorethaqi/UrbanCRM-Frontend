import { useEffect, useState } from 'react';
import {
    FiBriefcase,
    FiLogOut,
    FiMapPin,
    FiMail,
    FiPhone,
    FiUsers,
    FiBell
} from 'react-icons/fi';

import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './ClientPortal.css';

const ClientPortal = () => {
    const { user, logout } = useAuth();
    const [businesses, setBusinesses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const fetchMyBusinesses = async () => {
            try {
                const response = await api.get('/api/portal/businesses');
                setBusinesses(response.data.data || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load your business information.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMyBusinesses();
    }, []);

    useEffect(() => {
        const fetchMyNotifications = async () => {
            try {
                const response = await api.get('/api/notifications');
                setNotifications(response.data.data || []);
            } catch (notificationError) {
                console.error('Unable to load client notifications:', notificationError);
            }
        };

        fetchMyNotifications();
    }, []);

    const markNotificationAsRead = async (notification) => {
        if (notification.is_read) return;

        try {
            const response = await api.patch(`/api/notifications/${notification.id}/read`);
            setNotifications((current) => current.map((item) => (
                item.id === notification.id ? response.data.data : item
            )));
        } catch (notificationError) {
            console.error('Unable to mark client notification as read:', notificationError);
        }
    };

    const totalContacts = businesses.reduce(
        (total, accessRecord) => total + (accessRecord.business?.contacts?.length || 0),
        0
    );

    return (
        <div className="client-portal-page">
            <header className="client-portal-topbar">
                <div className="client-portal-brand">
                    <span className="client-brand-icon">U</span>
                    <div>
                        <strong>UrbanCRM</strong>
                        <span>Client Portal</span>
                    </div>
                </div>

                <div className="client-portal-user">
                    <div className="client-portal-user-copy">
                        <strong>{user?.first_name} {user?.last_name}</strong>
                        <span>{user?.email}</span>
                    </div>

                    <button
                        type="button"
                        className="client-logout-button"
                        onClick={logout}
                    >
                        <FiLogOut />
                        Log out
                    </button>
                </div>
            </header>

            <main className="client-portal-content">
                <div className="client-portal-heading">
                    <span className="client-portal-eyebrow">YOUR WORKSPACE</span>
                    <h1>Welcome, {user?.first_name}</h1>
                    <p>View the business information and contacts shared with your account.</p>
                </div>

                <div className="client-portal-summary">
                    <div>
                        <span><FiBriefcase /> Businesses</span>
                        <strong>{businesses.length}</strong>
                    </div>
                    <div>
                        <span><FiUsers /> Contacts</span>
                        <strong>{totalContacts}</strong>
                    </div>
                </div>

                <section className="client-notifications-panel">
                    <div className="client-section-heading">
                        <div>
                            <h3><FiBell /> Notifications</h3>
                            <p>Updates shared with your account.</p>
                        </div>
                        <span>{notifications.filter((notification) => !notification.is_read).length}</span>
                    </div>

                    {notifications.length === 0 ? (
                        <div className="client-contacts-empty">No notifications yet.</div>
                    ) : (
                        <div className="client-notifications-list">
                            {notifications.slice(0, 5).map((notification) => (
                                <button
                                    type="button"
                                    key={notification.id}
                                    className={`client-notification-item ${notification.is_read ? '' : 'unread'}`}
                                    onClick={() => markNotificationAsRead(notification)}
                                >
                                    <strong>{notification.title}</strong>
                                    <span>{notification.message}</span>
                                    {notification.created_at && <small>{new Date(notification.created_at).toLocaleString()}</small>}
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                {loading ? (
                    <div className="client-portal-message">Loading your business information...</div>
                ) : error ? (
                    <div className="client-portal-error">{error}</div>
                ) : businesses.length === 0 ? (
                    <div className="client-portal-message">
                        No businesses have been linked to your account yet.
                    </div>
                ) : (
                    <div className="client-business-list">
                        {businesses.map((accessRecord) => {
                            const business = accessRecord.business;

                            if (!business) return null;

                            return (
                                <section className="client-business-card" key={business.id}>
                                    <div className="client-business-header">
                                        <div>
                                            <span className="client-business-eyebrow">
                                                BUSINESS PROFILE
                                            </span>
                                            <h2>{business.name}</h2>
                                        </div>

                                        <span className={`client-business-status ${business.status?.toLowerCase() || 'unknown'}`}>
                                            {business.status || 'Status not set'}
                                        </span>
                                    </div>

                                    <div className="client-business-details">
                                        <div>
                                            <span>Business Number</span>
                                            <strong>{business.business_number || 'Not provided'}</strong>
                                        </div>

                                        <div>
                                            <span>Sector</span>
                                            <strong>{business.sector || 'Not provided'}</strong>
                                        </div>

                                        <div>
                                            <span><FiMapPin /> Municipality</span>
                                            <strong>{business.municipality || 'Not provided'}</strong>
                                        </div>

                                        <div>
                                            <span>Business Size</span>
                                            <strong>{business.business_size || 'Not provided'}</strong>
                                        </div>

                                        <div>
                                            <span>Account Access</span>
                                            <strong>{accessRecord.access_level || 'Authorized'}</strong>
                                        </div>
                                    </div>

                                    {business.description && (
                                        <div className="client-business-description">
                                            <span>Description</span>
                                            <p>{business.description}</p>
                                        </div>
                                    )}

                                    <div className="client-contacts-section">
                                        <div className="client-section-heading">
                                            <div>
                                                <h3>Authorized Contacts</h3>
                                                <p>Contacts currently shared with your account.</p>
                                            </div>
                                            <span>{business.contacts?.length || 0}</span>
                                        </div>

                                        {business.contacts?.length ? (
                                            <div className="client-contacts-grid">
                                                {business.contacts.map((contact) => (
                                                    <article className="client-contact-card" key={contact.id}>
                                                        <strong>{contact.first_name} {contact.last_name}</strong>
                                                        {contact.position && <span>{contact.position}</span>}
                                                        {contact.email && <a href={`mailto:${contact.email}`}><FiMail /> {contact.email}</a>}
                                                        {contact.phone && <a href={`tel:${contact.phone}`}><FiPhone /> {contact.phone}</a>}
                                                    </article>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="client-contacts-empty">No contacts are available for this business.</div>
                                        )}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

export default ClientPortal;
