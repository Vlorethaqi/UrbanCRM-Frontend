import { FiX } from 'react-icons/fi';

import './ReferralDetails.css';

const ReferralDetails = ({
    referral,
    isPartner,
    statuses,
    onStatusChange,
    onClose,
    updating
}) => {
    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(date).toLocaleString('en-GB', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    const businessName = referral.business?.name || referral.business_name;

    return (
        <div className="referral-modal-overlay" onClick={onClose}>
            <div
                className="referral-modal referral-details-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="referral-modal-header">
                    <div>
                        <span className="referrals-eyebrow">
                            REFERRAL DETAILS
                        </span>

                        <h2>{businessName}</h2>

                        <p>Referral submitted {formatDate(referral.created_at)}</p>
                    </div>

                    <button
                        type="button"
                        className="referral-close-button"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>
                </div>

                <div className="referral-details-grid">
                    {!isPartner && (
                        <div>
                            <span>Partner</span>
                            <strong>
                                {referral.partner
                                    ? `${referral.partner.first_name} ${referral.partner.last_name}`
                                    : '—'}
                            </strong>
                        </div>
                    )}

                    <div>
                        <span>Status</span>
                        <strong>
                            {statuses.find((status) => status.value === referral.status)?.label || referral.status}
                        </strong>
                    </div>

                    <div>
                        <span>Business</span>
                        <strong>{businessName}</strong>
                    </div>

                    <div>
                        <span>Contact Name</span>
                        <strong>{referral.contact_name || 'Not provided'}</strong>
                    </div>

                    <div>
                        <span>Contact Email</span>
                        <strong>{referral.contact_email || 'Not provided'}</strong>
                    </div>

                    <div>
                        <span>Contact Phone</span>
                        <strong>{referral.contact_phone || 'Not provided'}</strong>
                    </div>

                    <div className="full-width">
                        <span>Referral Details</span>
                        <p>{referral.description || 'No additional details provided.'}</p>
                    </div>
                </div>

                {!isPartner && (
                    <div className="referral-admin-status">
                        <label htmlFor="referral-status">Update Status</label>
                        <select
                            id="referral-status"
                            value={referral.status}
                            disabled={updating}
                            onChange={(event) => onStatusChange(referral.id, event.target.value)}
                        >
                            {statuses.map((status) => (
                                <option key={status.value} value={status.value}>
                                    {status.label}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <div className="referral-form-actions">
                    <button
                        type="button"
                        className="cancel-referral-button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReferralDetails;
