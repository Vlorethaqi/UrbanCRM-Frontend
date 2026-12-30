
import { useEffect, useState } from 'react';
import {
    FiSearch,
    FiPlus,
    FiEye,
    FiEdit2,
    FiTrash2,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiActivity
} from 'react-icons/fi';

import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import ActivityForm from './ActivityForm';
import ActivityDetails from './ActivityDetails';
import './Activities.css';

const Activities = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'activities', 'create');
    const canUpdate = hasPermission(user, 'activities', 'update');
    const canDelete = hasPermission(user, 'activities', 'delete');
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [editingActivity, setEditingActivity] = useState(null);

    const fetchActivities = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/api/activities?limit=100');

            setActivities(response.data.data || []);
        } catch (err) {
            console.error('Failed to fetch activities:', err);
            setError(
                err.response?.data?.message ||
                'Failed to load activities.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    const filteredActivities = activities.filter((activity) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            activity.title?.toLowerCase().includes(searchValue) ||
            activity.description?.toLowerCase().includes(searchValue) ||
            activity.business?.name?.toLowerCase().includes(searchValue);

        const matchesType =
            !typeFilter || activity.type === typeFilter;

        const matchesStatus =
            !statusFilter || activity.status === statusFilter;

        return matchesSearch && matchesType && matchesStatus;
    });

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this activity?'
        );

        if (!confirmed) return;

        try {
            await api.delete(`/api/activities/${id}`);
            fetchActivities();
        } catch (err) {
            console.error('Failed to delete activity:', err);
            alert(
                err.response?.data?.message ||
                'Failed to delete activity.'
            );
        }
    };

    const handleCreate = () => {
        setEditingActivity(null);
        setShowForm(true);
    };

    const handleEdit = (activity) => {
        setSelectedActivity(null);
        setEditingActivity(activity);
        setShowForm(true);
    };

    const handleFormSuccess = () => {
        setShowForm(false);
        setEditingActivity(null);
        fetchActivities();
    };

    const getStatusClass = (status) => {
        return status?.toLowerCase().replace('_', '-') || '';
    };

    const formatDate = (date) => {
        if (!date) return 'Not set';

        return new Date(date).toLocaleDateString();
    };

    const totalActivities = activities.length;
    const pendingActivities = activities.filter(
        (activity) => activity.status === 'PENDING'
    ).length;
    const inProgressActivities = activities.filter(
        (activity) => activity.status === 'IN_PROGRESS'
    ).length;
    const completedActivities = activities.filter(
        (activity) => activity.status === 'COMPLETED'
    ).length;

    return (
        <div className="activities-page">

            <div className="activities-header">
                <div>
                    <h1>Activities</h1>
                    <p>Manage tasks, meetings and communication history.</p>
                </div>

                {canCreate && <button
                    className="activity-add-button"
                    onClick={handleCreate}
                    type="button"
                >
                    <FiPlus />
                    <span>Add Activity</span>
                </button>}
            </div>

            <div className="activity-stats">

                <div className="activity-stat-card">
                    <div className="activity-stat-icon total">
                        <FiActivity />
                    </div>
                    <div>
                        <span>Total Activities</span>
                        <h3>{totalActivities}</h3>
                    </div>
                </div>

                <div className="activity-stat-card">
                    <div className="activity-stat-icon pending">
                        <FiClock />
                    </div>
                    <div>
                        <span>Pending</span>
                        <h3>{pendingActivities}</h3>
                    </div>
                </div>

                <div className="activity-stat-card">
                    <div className="activity-stat-icon progress">
                        <FiCalendar />
                    </div>
                    <div>
                        <span>In Progress</span>
                        <h3>{inProgressActivities}</h3>
                    </div>
                </div>

                <div className="activity-stat-card">
                    <div className="activity-stat-icon completed">
                        <FiCheckCircle />
                    </div>
                    <div>
                        <span>Completed</span>
                        <h3>{completedActivities}</h3>
                    </div>
                </div>

            </div>

            <div className="activities-container">

                <div className="activities-toolbar">

                    <div className="activity-search">
                        <FiSearch />
                        <input
                            type="text"
                            placeholder="Search activities..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                    >
                        <option value="">All Types</option>
                        <option value="TASK">Task</option>
                        <option value="MEETING">Meeting</option>
                        <option value="CALL">Call</option>
                        <option value="EMAIL">Email</option>
                        <option value="SMS">SMS</option>
                        <option value="OTHER">Other</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>

                </div>

                <div className="activities-table-wrapper">

                    <table className="activities-table">
                        <thead>
                            <tr>
                                <th>Activity</th>
                                <th>Business</th>
                                <th>Type</th>
                                <th>Due Date</th>
                                <th>Status</th>
                                <th>Assigned To</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="activity-message">
                                        Loading activities...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="7" className="activity-message error">
                                        {error}
                                    </td>
                                </tr>
                            ) : filteredActivities.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="activity-message">
                                        No activities found.
                                    </td>
                                </tr>
                            ) : (
                                filteredActivities.map((activity) => (
                                    <tr key={activity.id}>
                                        <td>
                                            <div className="activity-title-cell">
                                                <strong>{activity.title}</strong>
                                                <span>
                                                    {activity.description || 'No description'}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            {activity.business?.name || '—'}
                                        </td>

                                        <td>
                                            <span className={`activity-type ${activity.type?.toLowerCase()}`}>
                                                {activity.type?.replace('_', ' ')}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(activity.due_date)}
                                        </td>

                                        <td>
                                            <span className={`activity-status ${getStatusClass(activity.status)}`}>
                                                {activity.status?.replace('_', ' ')}
                                            </span>
                                        </td>

                                        <td>
                                            {activity.assignee
                                                ? `${activity.assignee.first_name} ${activity.assignee.last_name}`
                                                : 'Unassigned'}
                                        </td>

                                        <td>
                                            <div className="activity-actions">
                                                <button
                                                    type="button"
                                                    title="View details"
                                                    onClick={() => setSelectedActivity(activity)}
                                                >
                                                    <FiEye />
                                                </button>

                                                {canUpdate && <button
                                                    type="button"
                                                    title="Edit activity"
                                                    onClick={() => handleEdit(activity)}
                                                >
                                                    <FiEdit2 />
                                                </button>}

                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        title="Delete activity"
                                                        className="delete"
                                                        onClick={() => handleDelete(activity.id)}
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}

                        </tbody>
                    </table>

                </div>

                <div className="activities-footer">
                    Showing {filteredActivities.length} of {totalActivities} activities
                </div>

            </div>

            {showForm && (
                <ActivityForm
                    activity={editingActivity}
                    onClose={() => {
                        setShowForm(false);
                        setEditingActivity(null);
                    }}
                    onSuccess={handleFormSuccess}
                />
            )}

            {selectedActivity && (
                <ActivityDetails
                    activity={selectedActivity}
                    onClose={() => setSelectedActivity(null)}
                    onEdit={handleEdit}
                />
            )}

        </div>
    );
};

export default Activities;
