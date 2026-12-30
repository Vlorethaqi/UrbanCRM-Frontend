
import {
    FiX,
    FiCalendar,
    FiClock,
    FiBriefcase,
    FiUser,
    FiEdit2,
    FiActivity
} from 'react-icons/fi';

import './ActivityDetails.css';

const ActivityDetails = ({ activity, onClose, onEdit }) => {
    const formatDate = (date) => {
        if (!date) return 'Not provided';

        return new Date(date).toLocaleDateString();
    };

    const formatDateTime = (date) => {
        if (!date) return 'Not provided';

        return new Date(date).toLocaleString();
    };

    const getStatusClass = (status) => {
        return status?.toLowerCase().replace('_', '-') || '';
    };

    const handleEdit = () => {
        onEdit(activity);
    };

    return (
        <div className="activity-details-overlay" onClick={onClose}>
            <div
                className="activity-details-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="activity-details-header">
                    <div>
                        <span className="activity-details-label">
                            ACTIVITY DETAILS
                        </span>
                        <h2>{activity.title}</h2>
                    </div>

                    <button
                        type="button"
                        className="activity-details-close"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>
                </div>

                <div className="activity-details-body">

                    <div className="activity-details-badges">
                        <span className={`activity-type ${activity.type?.toLowerCase()}`}>
                            {activity.type?.replace('_', ' ')}
                        </span>

                        <span className={`activity-status ${getStatusClass(activity.status)}`}>
                            {activity.status?.replace('_', ' ')}
                        </span>
                    </div>

                    <div className="activity-details-description">
                        <h3>Description</h3>
                        <p>{activity.description || 'No description provided.'}</p>
                    </div>

                    <div className="activity-details-grid">

                        <div className="activity-detail-item">
                            <FiBriefcase />
                            <div>
                                <span>Business</span>
                                <strong>{activity.business?.name || 'Not provided'}</strong>
                            </div>
                        </div>

                        <div className="activity-detail-item">
                            <FiUser />
                            <div>
                                <span>Contact</span>
                                <strong>
                                    {activity.contact
                                        ? `${activity.contact.first_name} ${activity.contact.last_name}`
                                        : 'Not assigned'}
                                </strong>
                            </div>
                        </div>

                        <div className="activity-detail-item">
                            <FiUser />
                            <div>
                                <span>Assigned To</span>
                                <strong>
                                    {activity.assignee
                                        ? `${activity.assignee.first_name} ${activity.assignee.last_name}`
                                        : 'Unassigned'}
                                </strong>
                            </div>
                        </div>

                        <div className="activity-detail-item">
                            <FiCalendar />
                            <div>
                                <span>Due Date</span>
                                <strong>{formatDate(activity.due_date)}</strong>
                            </div>
                        </div>

                        <div className="activity-detail-item">
                            <FiClock />
                            <div>
                                <span>Occurred At</span>
                                <strong>{formatDateTime(activity.occurred_at)}</strong>
                            </div>
                        </div>

                        <div className="activity-detail-item">
                            <FiActivity />
                            <div>
                                <span>Activity ID</span>
                                <strong>#{activity.id}</strong>
                            </div>
                        </div>

                    </div>

                    <div className="activity-details-meta">
                        <div>
                            <span>Created At</span>
                            <strong>{formatDateTime(activity.created_at)}</strong>
                        </div>

                        <div>
                            <span>Last Updated</span>
                            <strong>{formatDateTime(activity.updated_at)}</strong>
                        </div>
                    </div>

                </div>

                <div className="activity-details-footer">
                    <button
                        type="button"
                        className="activity-details-cancel"
                        onClick={onClose}
                    >
                        Close
                    </button>

                    <button
                        type="button"
                        className="activity-details-edit"
                        onClick={handleEdit}
                    >
                        <FiEdit2 />
                        Edit Activity
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ActivityDetails;
