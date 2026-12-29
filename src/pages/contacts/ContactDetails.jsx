
import { FiX, FiMail, FiPhone, FiBriefcase, FiUser } from 'react-icons/fi';

const ContactDetails = ({ contact, onClose }) => {
    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="contact-modal-overlay" onClick={onClose}>
            <div
                className="contact-modal contact-details-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="contact-modal-header">
                    <div>
                        <span className="contact-details-eyebrow">
                            CONTACT DETAILS
                        </span>

                        <h2>
                            {contact.first_name} {contact.last_name}
                        </h2>

                        <p>
                            View contact information and business relationship.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close-button"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>
                </div>

                <div className="contact-details-content">

                    <div className="contact-details-section">
                        <h3>Personal Information</h3>

                        <div className="contact-details-grid">
                            <div className="contact-detail-item">
                                <span>
                                    <FiUser />
                                    Full Name
                                </span>

                                <strong>
                                    {contact.first_name} {contact.last_name}
                                </strong>
                            </div>

                            <div className="contact-detail-item">
                                <span>Position</span>
                                <strong>{contact.position || 'Not provided'}</strong>
                            </div>

                            <div className="contact-detail-item">
                                <span>
                                    <FiMail />
                                    Email
                                </span>

                                <strong>
                                    {contact.email || 'Not provided'}
                                </strong>
                            </div>

                            <div className="contact-detail-item">
                                <span>
                                    <FiPhone />
                                    Phone
                                </span>

                                <strong>
                                    {contact.phone || 'Not provided'}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="contact-details-section">
                        <h3>Business Relationship</h3>

                        <div className="contact-details-grid">
                            <div className="contact-detail-item">
                                <span>
                                    <FiBriefcase />
                                    Business
                                </span>

                                <strong>
                                    {contact.business?.name || 'Not provided'}
                                </strong>
                            </div>

                            <div className="contact-detail-item">
                                <span>Contact Type</span>

                                <strong>
                                    {contact.is_primary
                                        ? 'Primary Contact'
                                        : 'Other Contact'}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="contact-details-section">
                        <h3>Record Information</h3>

                        <div className="contact-details-grid">
                            <div className="contact-detail-item">
                                <span>Created At</span>
                                <strong>{formatDate(contact.created_at)}</strong>
                            </div>

                            <div className="contact-detail-item">
                                <span>Last Updated</span>
                                <strong>{formatDate(contact.updated_at)}</strong>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="contact-form-actions">
                    <button
                        type="button"
                        className="cancel-contact-button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ContactDetails;
