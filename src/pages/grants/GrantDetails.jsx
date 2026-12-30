import { FiX } from 'react-icons/fi';
import './GrantDetails.css';

const GrantDetails = ({ grant, onClose }) => {
    const amount = (value) => value === null || value === undefined
        ? 'Not specified'
        : new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(Number(value));
    const date = (value) => value
        ? new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : 'Not specified';

    return <div className="grant-modal-overlay" onClick={onClose}>
        <div className="grant-modal grant-details-modal" onClick={(event) => event.stopPropagation()}>
            <div className="grant-modal-header"><div><span className="grants-eyebrow">GRANT DETAILS</span><h2>{grant.title}</h2><p>Funding opportunity information.</p></div>
                <button type="button" className="grant-close-button" onClick={onClose}><FiX /></button>
            </div>
            <div className="grant-details-grid">
                <div><span>Funding Institution</span><strong>{grant.funding_institution}</strong></div>
                <div><span>Status</span><strong>{grant.status}</strong></div>
                <div><span>Minimum Amount</span><strong>{amount(grant.min_amount)}</strong></div>
                <div><span>Maximum Amount</span><strong>{amount(grant.max_amount)}</strong></div>
                <div><span>Open Date</span><strong>{date(grant.open_date)}</strong></div>
                <div><span>Deadline</span><strong>{date(grant.deadline)}</strong></div>
                <div className="full-width"><span>Eligible Sectors</span><strong>{grant.eligible_sectors?.length ? grant.eligible_sectors.join(', ') : 'Not specified'}</strong></div>
                <div className="full-width"><span>Eligibility Criteria</span><p>{grant.eligibility_criteria || 'Not specified'}</p></div>
                <div className="full-width"><span>Description</span><p>{grant.description || 'No description provided.'}</p></div>
            </div>
            <div className="grant-form-actions"><button className="cancel-grant-button" onClick={onClose}>Close</button></div>
        </div>
    </div>;
};

export default GrantDetails;
