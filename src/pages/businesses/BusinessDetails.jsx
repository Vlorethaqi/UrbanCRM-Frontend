
import { FiX } from 'react-icons/fi';

const BusinessDetails = ({ business, onClose }) => {
    if (!business) return null;

    const formatValue = (value) => value || 'Not provided';

    const formatStatus = (status) => {
        if (!status) return 'Unknown';

        return status.charAt(0) + status.slice(1).toLowerCase();
    };

    const details = [
        { label: 'Business Number', value: business.business_number },
        { label: 'Sector', value: business.sector },
        { label: 'Municipality', value: business.municipality },
        { label: 'Business Size', value: business.business_size },
        { label: 'Status', value: formatStatus(business.status) },
        { label: 'Lead Source', value: business.lead_source },
        { label: 'Created At', value: business.created_at
            ? new Date(business.created_at).toLocaleDateString()
            : null
        },
        { label: 'Last Updated', value: business.updated_at
            ? new Date(business.updated_at).toLocaleDateString()
            : null
        }
    ];

    return (
        <div className="business-modal-overlay" onClick={onClose}>
            <div
                className="business-modal business-details-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="business-modal-header">
                    <div>
                        <span className="businesses-eyebrow">
                            BUSINESS DETAILS
                        </span>
                        <h2>{business.name}</h2>
                        <p>View business information.</p>
                    </div>

                    <button
                        type="button"
                        className="modal-close-button"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>
                </div>

                <div className="business-details-grid">
                    {details.map((item) => (
                        <div
                            className="business-detail-item"
                            key={item.label}
                        >
                            <span>{item.label}</span>
                            <strong>
                                {formatValue(item.value)}
                            </strong>
                        </div>
                    ))}
                </div>

                <div className="business-description">
                    <span>Description</span>
                    <p>
                        {formatValue(business.description)}
                    </p>
                </div>

                <div className="business-form-actions">
                    <button
                        type="button"
                        className="cancel-business-button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BusinessDetails;
