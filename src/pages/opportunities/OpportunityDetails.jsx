import { FiX, FiBriefcase, FiUser, FiDollarSign, FiCalendar } from 'react-icons/fi';

import './OpportunityDetails.css';

const stageLabels = {
    LEAD: 'Lead',
    QUALIFICATION: 'Qualification',
    PROPOSAL: 'Proposal',
    NEGOTIATION: 'Negotiation',
    WON: 'Won',
    LOST: 'Lost'
};

const OpportunityDetails = ({ opportunity, onClose }) => {
    const formatDate = (date) => {
        if (!date) return 'Not set';

        return new Date(date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatMoney = () => {
        return new Intl.NumberFormat('en-IE', {
            style: 'currency',
            currency: opportunity.currency || 'EUR'
        }).format(Number(opportunity.amount || 0));
    };

    return (
        <div className="opportunity-modal-overlay" onClick={onClose}>
            <div
                className="opportunity-modal opportunity-details-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="opportunity-modal-header">
                    <div>
                        <span className="opportunities-eyebrow">
                            OPPORTUNITY DETAILS
                        </span>

                        <h2>{opportunity.title}</h2>

                        <p>
                            Review the sales opportunity and its current status.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="opportunity-close-button"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>
                </div>

                <div className="opportunity-details-content">
                    <div className="opportunity-details-section">
                        <h3>Opportunity Information</h3>

                        <div className="opportunity-details-grid">
                            <div className="opportunity-detail-item">
                                <span>Stage</span>
                                <strong>
                                    {stageLabels[opportunity.stage] || opportunity.stage}
                                </strong>
                            </div>

                            <div className="opportunity-detail-item">
                                <span>
                                    <FiDollarSign />
                                    Estimated Value
                                </span>
                                <strong>{formatMoney()}</strong>
                            </div>

                            <div className="opportunity-detail-item">
                                <span>
                                    <FiCalendar />
                                    Expected Close
                                </span>
                                <strong>{formatDate(opportunity.expected_close_date)}</strong>
                            </div>

                            <div className="opportunity-detail-item">
                                <span>
                                    <FiBriefcase />
                                    Business
                                </span>
                                <strong>{opportunity.business?.name || 'Not provided'}</strong>
                            </div>

                            <div className="opportunity-detail-item">
                                <span>
                                    <FiUser />
                                    Contact
                                </span>
                                <strong>
                                    {opportunity.contact
                                        ? `${opportunity.contact.first_name} ${opportunity.contact.last_name}`
                                        : 'Not provided'}
                                </strong>
                            </div>

                            <div className="opportunity-detail-item">
                                <span>Assigned To</span>
                                <strong>
                                    {opportunity.assignee
                                        ? `${opportunity.assignee.first_name} ${opportunity.assignee.last_name}`
                                        : 'Unassigned'}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="opportunity-details-section">
                        <h3>Description</h3>
                        <div className="opportunity-description">
                            {opportunity.description || 'No description provided.'}
                        </div>
                    </div>
                </div>

                <div className="opportunity-form-actions">
                    <button
                        type="button"
                        className="cancel-opportunity-button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OpportunityDetails;
