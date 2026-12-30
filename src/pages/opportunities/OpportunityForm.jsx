import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';

import './OpportunityForm.css';

const initialForm = {
    business_id: '',
    contact_id: '',
    title: '',
    description: '',
    amount: '0',
    currency: 'EUR',
    stage: 'LEAD',
    expected_close_date: ''
};

const stages = [
    { value: 'LEAD', label: 'Lead' },
    { value: 'QUALIFICATION', label: 'Qualification' },
    { value: 'PROPOSAL', label: 'Proposal' },
    { value: 'NEGOTIATION', label: 'Negotiation' },
    { value: 'WON', label: 'Won' },
    { value: 'LOST', label: 'Lost' }
];

const OpportunityForm = ({
    opportunity,
    businesses,
    contacts,
    onClose,
    onSubmit,
    loading,
    error
}) => {
    const [formData, setFormData] = useState(initialForm);

    const isEditing = Boolean(opportunity);

    useEffect(() => {
        if (opportunity) {
            setFormData({
                business_id: opportunity.business_id
                    ? String(opportunity.business_id)
                    : '',
                contact_id: opportunity.contact_id
                    ? String(opportunity.contact_id)
                    : '',
                title: opportunity.title || '',
                description: opportunity.description || '',
                amount: String(opportunity.amount ?? 0),
                currency: opportunity.currency || 'EUR',
                stage: opportunity.stage || 'LEAD',
                expected_close_date: opportunity.expected_close_date
                    ? opportunity.expected_close_date.slice(0, 10)
                    : ''
            });
        } else {
            setFormData(initialForm);
        }
    }, [opportunity]);

    const businessContacts = contacts.filter(
        (contact) => String(contact.business_id) === formData.business_id
    );

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
            ...(name === 'business_id' ? { contact_id: '' } : {})
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        onSubmit({
            ...formData,
            business_id: Number(formData.business_id),
            contact_id: formData.contact_id
                ? Number(formData.contact_id)
                : null,
            amount: Number(formData.amount),
            expected_close_date: formData.expected_close_date || null
        });
    };

    return (
        <div className="opportunity-modal-overlay" onClick={onClose}>
            <div
                className="opportunity-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="opportunity-modal-header">
                    <div>
                        <h2>
                            {isEditing
                                ? 'Edit Opportunity'
                                : 'Add New Opportunity'}
                        </h2>

                        <p>
                            {isEditing
                                ? 'Update the opportunity information below.'
                                : 'Enter the opportunity information below.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="opportunity-close-button"
                        onClick={onClose}
                        disabled={loading}
                    >
                        <FiX />
                    </button>
                </div>

                {error && (
                    <div className="opportunity-form-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="opportunity-form-grid">
                        <div className="opportunity-form-group full-width">
                            <label htmlFor="title">Opportunity Title *</label>
                            <input
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter opportunity title"
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="opportunity-form-group">
                            <label htmlFor="business_id">Business *</label>
                            <select
                                id="business_id"
                                name="business_id"
                                value={formData.business_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select a business</option>
                                {businesses.map((business) => (
                                    <option key={business.id} value={business.id}>
                                        {business.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="opportunity-form-group">
                            <label htmlFor="contact_id">Contact</label>
                            <select
                                id="contact_id"
                                name="contact_id"
                                value={formData.contact_id}
                                onChange={handleChange}
                                disabled={!formData.business_id}
                            >
                                <option value="">No contact selected</option>
                                {businessContacts.map((contact) => (
                                    <option key={contact.id} value={contact.id}>
                                        {contact.first_name} {contact.last_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="opportunity-form-group">
                            <label htmlFor="amount">Estimated Value</label>
                            <input
                                id="amount"
                                name="amount"
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.amount}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="opportunity-form-group">
                            <label htmlFor="currency">Currency</label>
                            <select
                                id="currency"
                                name="currency"
                                value={formData.currency}
                                onChange={handleChange}
                            >
                                <option value="EUR">EUR</option>
                                <option value="USD">USD</option>
                                <option value="GBP">GBP</option>
                            </select>
                        </div>

                        <div className="opportunity-form-group">
                            <label htmlFor="stage">Stage</label>
                            <select
                                id="stage"
                                name="stage"
                                value={formData.stage}
                                onChange={handleChange}
                            >
                                {stages.map((stage) => (
                                    <option key={stage.value} value={stage.value}>
                                        {stage.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="opportunity-form-group">
                            <label htmlFor="expected_close_date">
                                Expected Close Date
                            </label>
                            <input
                                id="expected_close_date"
                                name="expected_close_date"
                                type="date"
                                value={formData.expected_close_date}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="opportunity-form-group full-width">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                            />
                        </div>
                    </div>

                    <div className="opportunity-form-actions">
                        <button
                            type="button"
                            className="cancel-opportunity-button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-opportunity-button"
                            disabled={loading || businesses.length === 0}
                        >
                            {loading
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Opportunity'
                                    : 'Save Opportunity'}
                        </button>
                    </div>
                </form>

                {businesses.length === 0 && (
                    <p className="opportunity-form-hint">
                        Add a business before creating an opportunity.
                    </p>
                )}
            </div>
        </div>
    );
};

export default OpportunityForm;
