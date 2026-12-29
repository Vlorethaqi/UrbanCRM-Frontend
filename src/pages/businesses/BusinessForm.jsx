
import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';

const initialForm = {
    name: '',
    business_number: '',
    sector: '',
    municipality: '',
    business_size: '',
    status: 'PROSPECT',
    lead_source: '',
    description: ''
};

const BusinessForm = ({
    business,
    onClose,
    onSubmit,
    loading,
    error
}) => {
    const [formData, setFormData] = useState(initialForm);

    const isEditing = Boolean(business);

    useEffect(() => {
        if (business) {
            setFormData({
                name: business.name || '',
                business_number: business.business_number || '',
                sector: business.sector || '',
                municipality: business.municipality || '',
                business_size: business.business_size || '',
                status: business.status || 'PROSPECT',
                lead_source: business.lead_source || '',
                description: business.description || ''
            });
        } else {
            setFormData(initialForm);
        }
    }, [business]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="business-modal-overlay" onClick={onClose}>
            <div
                className="business-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="business-modal-header">
                    <div>
                        <h2>
                            {isEditing ? 'Edit Business' : 'Add New Business'}
                        </h2>

                        <p>
                            {isEditing
                                ? 'Update the business information below.'
                                : 'Enter the business information below.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close-button"
                        onClick={onClose}
                        disabled={loading}
                    >
                        <FiX />
                    </button>
                </div>

                {error && (
                    <div className="business-form-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="business-form-grid">

                        <div className="business-form-group full-width">
                            <label htmlFor="name">Business Name *</label>
                            <input
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter business name"
                                maxLength={200}
                                required
                            />
                        </div>

                        <div className="business-form-group">
                            <label htmlFor="business_number">
                                Business Number
                            </label>
                            <input
                                id="business_number"
                                name="business_number"
                                value={formData.business_number}
                                onChange={handleChange}
                                placeholder="Enter business number"
                                maxLength={50}
                            />
                        </div>

                        <div className="business-form-group">
                            <label htmlFor="sector">Sector</label>
                            <input
                                id="sector"
                                name="sector"
                                value={formData.sector}
                                onChange={handleChange}
                                placeholder="e.g. Technology"
                                maxLength={100}
                            />
                        </div>

                        <div className="business-form-group">
                            <label htmlFor="municipality">Municipality</label>
                            <input
                                id="municipality"
                                name="municipality"
                                value={formData.municipality}
                                onChange={handleChange}
                                placeholder="Enter municipality"
                                maxLength={100}
                            />
                        </div>

                        <div className="business-form-group">
                            <label htmlFor="business_size">Business Size</label>
                            <select
                                id="business_size"
                                name="business_size"
                                value={formData.business_size}
                                onChange={handleChange}
                            >
                                <option value="">Select size</option>
                                <option value="SMALL">Small</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="LARGE">Large</option>
                            </select>
                        </div>

                        <div className="business-form-group">
                            <label htmlFor="status">Status</label>
                            <select
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="PROSPECT">Prospect</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>

                        <div className="business-form-group">
                            <label htmlFor="lead_source">Lead Source</label>
                            <input
                                id="lead_source"
                                name="lead_source"
                                value={formData.lead_source}
                                onChange={handleChange}
                                placeholder="e.g. Website, Referral"
                                maxLength={50}
                            />
                        </div>

                        <div className="business-form-group full-width">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Additional business information..."
                                rows={4}
                            />
                        </div>

                    </div>

                    <div className="business-form-actions">
                        <button
                            type="button"
                            className="cancel-business-button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-business-button"
                            disabled={loading}
                        >
                            {loading
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Business'
                                    : 'Save Business'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BusinessForm;
