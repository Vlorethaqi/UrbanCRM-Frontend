import { useState } from 'react';
import { FiX } from 'react-icons/fi';

import './ReferralForm.css';

const initialForm = {
    business_name: '',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    description: ''
};

const ReferralForm = ({ onClose, onSubmit, loading, error }) => {
    const [formData, setFormData] = useState(initialForm);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        onSubmit({
            ...formData,
            business_name: formData.business_name.trim(),
            contact_name: formData.contact_name.trim() || null,
            contact_email: formData.contact_email.trim() || null,
            contact_phone: formData.contact_phone.trim() || null,
            description: formData.description.trim() || null
        });
    };

    return (
        <div className="referral-modal-overlay" onClick={onClose}>
            <div
                className="referral-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="referral-modal-header">
                    <div>
                        <h2>Submit a Referral</h2>
                        <p>
                            Share the business details so the company team can follow up.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="referral-close-button"
                        onClick={onClose}
                        disabled={loading}
                    >
                        <FiX />
                    </button>
                </div>

                {error && (
                    <div className="referral-form-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="referral-form-grid">
                        <div className="referral-form-group full-width">
                            <label htmlFor="business_name">Business Name *</label>
                            <input
                                id="business_name"
                                name="business_name"
                                value={formData.business_name}
                                onChange={handleChange}
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="referral-form-group">
                            <label htmlFor="contact_name">Contact Name</label>
                            <input
                                id="contact_name"
                                name="contact_name"
                                value={formData.contact_name}
                                onChange={handleChange}
                                maxLength={150}
                            />
                        </div>

                        <div className="referral-form-group">
                            <label htmlFor="contact_email">Contact Email</label>
                            <input
                                id="contact_email"
                                name="contact_email"
                                type="email"
                                value={formData.contact_email}
                                onChange={handleChange}
                                maxLength={150}
                            />
                        </div>

                        <div className="referral-form-group">
                            <label htmlFor="contact_phone">Contact Phone</label>
                            <input
                                id="contact_phone"
                                name="contact_phone"
                                type="tel"
                                value={formData.contact_phone}
                                onChange={handleChange}
                                maxLength={30}
                            />
                        </div>

                        <div className="referral-form-group full-width">
                            <label htmlFor="description">Referral Details</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                placeholder="How do you know this business, and what service may it need?"
                            />
                        </div>
                    </div>

                    <div className="referral-form-actions">
                        <button
                            type="button"
                            className="cancel-referral-button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-referral-button"
                            disabled={loading}
                        >
                            {loading ? 'Submitting...' : 'Submit Referral'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReferralForm;
