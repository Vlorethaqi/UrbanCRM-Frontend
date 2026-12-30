
import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';

import api from '../../services/api';
import './ActivityForm.css';

const ActivityForm = ({ activity, onClose, onSuccess }) => {
    const [businesses, setBusinesses] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        business_id: '',
        contact_id: '',
        type: 'TASK',
        title: '',
        description: '',
        assigned_to: '',
        due_date: '',
        occurred_at: '',
        status: 'PENDING'
    });

    useEffect(() => {
        const fetchBusinesses = async () => {
            try {
                const response = await api.get('/api/businesses?limit=100');
                setBusinesses(response.data.data || []);
            } catch (err) {
                console.error('Failed to load businesses:', err);
                setError('Failed to load businesses.');
            }
        };

        fetchBusinesses();
    }, []);

    useEffect(() => {
        if (!activity) return;

        setFormData({
            business_id: activity.business_id || '',
            contact_id: activity.contact_id || '',
            type: activity.type || 'TASK',
            title: activity.title || '',
            description: activity.description || '',
            assigned_to: activity.assigned_to || '',
            due_date: activity.due_date?.slice(0, 10) || '',
            occurred_at: activity.occurred_at
                ? activity.occurred_at.slice(0, 16)
                : '',
            status: activity.status || 'PENDING'
        });
    }, [activity]);

    useEffect(() => {
        const fetchContacts = async () => {
            if (!formData.business_id) {
                setContacts([]);
                return;
            }

            try {
                const response = await api.get(
                    `/api/contacts?limit=100&business_id=${formData.business_id}`
                );

                setContacts(response.data.data || []);
            } catch (err) {
                console.error('Failed to load contacts:', err);
                setContacts([]);
            }
        };

        fetchContacts();
    }, [formData.business_id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
            ...(name === 'business_id' ? { contact_id: '' } : {})
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.business_id) {
            setError('Please select a business.');
            return;
        }

        if (!formData.title.trim()) {
            setError('Activity title is required.');
            return;
        }

        const payload = {
            ...formData,
            business_id: Number(formData.business_id),
            contact_id: formData.contact_id
                ? Number(formData.contact_id)
                : null,
            assigned_to: formData.assigned_to
                ? Number(formData.assigned_to)
                : null,
            due_date: formData.due_date || null,
            occurred_at: formData.occurred_at || null
        };

        try {
            setLoading(true);

            if (activity) {
                await api.put(`/api/activities/${activity.id}`, payload);
            } else {
                await api.post('/api/activities', payload);
            }

            onSuccess();
        } catch (err) {
            console.error('Failed to save activity:', err);
            setError(
                err.response?.data?.message ||
                'Failed to save activity. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="activity-modal-overlay" onClick={onClose}>
            <div
                className="activity-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="activity-modal-header">
                    <div>
                        <h2>{activity ? 'Edit Activity' : 'Create Activity'}</h2>
                        <p>Enter the activity information below.</p>
                    </div>

                    <button
                        type="button"
                        className="activity-close-button"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="activity-form-body">

                        {error && (
                            <div className="activity-form-error">
                                {error}
                            </div>
                        )}

                        <div className="activity-form-group">
                            <label>Business *</label>
                            <select
                                name="business_id"
                                value={formData.business_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select business</option>
                                {businesses.map((business) => (
                                    <option key={business.id} value={business.id}>
                                        {business.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="activity-form-group">
                            <label>Contact</label>
                            <select
                                name="contact_id"
                                value={formData.contact_id}
                                onChange={handleChange}
                                disabled={!formData.business_id}
                            >
                                <option value="">No contact selected</option>
                                {contacts.map((contact) => (
                                    <option key={contact.id} value={contact.id}>
                                        {contact.first_name} {contact.last_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="activity-form-row">
                            <div className="activity-form-group">
                                <label>Activity Type *</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="TASK">Task</option>
                                    <option value="MEETING">Meeting</option>
                                    <option value="CALL">Call</option>
                                    <option value="EMAIL">Email</option>
                                    <option value="SMS">SMS</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div className="activity-form-group">
                                <label>Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                            </div>
                        </div>

                        <div className="activity-form-group">
                            <label>Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter activity title"
                                maxLength="150"
                                required
                            />
                        </div>

                        <div className="activity-form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Add more information..."
                                rows="3"
                            />
                        </div>

                        <div className="activity-form-row">
                            <div className="activity-form-group">
                                <label>Due Date</label>
                                <input
                                    type="date"
                                    name="due_date"
                                    value={formData.due_date}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="activity-form-group">
                                <label>Occurred At</label>
                                <input
                                    type="datetime-local"
                                    name="occurred_at"
                                    value={formData.occurred_at}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="activity-form-note">
                            Assignment to another user is optional in this prototype.
                        </div>

                    </div>

                    <div className="activity-form-footer">
                        <button
                            type="button"
                            className="activity-cancel-button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="activity-save-button"
                            disabled={loading}
                        >
                            {loading
                                ? 'Saving...'
                                : activity
                                    ? 'Save Changes'
                                    : 'Create Activity'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ActivityForm;
