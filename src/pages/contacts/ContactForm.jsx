
import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';

const initialForm = {
    business_id: '',
    first_name: '',
    last_name: '',
    position: '',
    email: '',
    phone: '',
    is_primary: false
};

const ContactForm = ({
    contact,
    businesses,
    onClose,
    onSubmit,
    loading,
    error
}) => {
    const [formData, setFormData] = useState(initialForm);

    const isEditing = Boolean(contact);

    useEffect(() => {
        if (contact) {
            setFormData({
                business_id: contact.business_id
                    ? String(contact.business_id)
                    : '',
                first_name: contact.first_name || '',
                last_name: contact.last_name || '',
                position: contact.position || '',
                email: contact.email || '',
                phone: contact.phone || '',
                is_primary: Boolean(contact.is_primary)
            });
        } else {
            setFormData(initialForm);
        }
    }, [contact]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        onSubmit({
            ...formData,
            business_id: Number(formData.business_id)
        });
    };

    return (
        <div className="contact-modal-overlay" onClick={onClose}>
            <div
                className="contact-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="contact-modal-header">
                    <div>
                        <h2>
                            {isEditing ? 'Edit Contact' : 'Add New Contact'}
                        </h2>

                        <p>
                            {isEditing
                                ? 'Update the contact information below.'
                                : 'Enter the contact information below.'}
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
                    <div className="contact-form-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="contact-form-grid">

                        <div className="contact-form-group full-width">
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
                                    <option
                                        key={business.id}
                                        value={String(business.id)}
                                    >
                                        {business.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="contact-form-group">
                            <label htmlFor="first_name">First Name *</label>

                            <input
                                id="first_name"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                placeholder="Enter first name"
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="contact-form-group">
                            <label htmlFor="last_name">Last Name *</label>

                            <input
                                id="last_name"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                placeholder="Enter last name"
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="contact-form-group">
                            <label htmlFor="position">Position</label>

                            <input
                                id="position"
                                name="position"
                                value={formData.position}
                                onChange={handleChange}
                                placeholder="e.g. Manager"
                                maxLength={100}
                            />
                        </div>

                        <div className="contact-form-group">
                            <label htmlFor="email">Email</label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                maxLength={150}
                            />
                        </div>

                        <div className="contact-form-group">
                            <label htmlFor="phone">Phone</label>

                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                                maxLength={30}
                            />
                        </div>

                        <div className="contact-form-group contact-primary-group">
                            <label className="contact-checkbox-label">
                                <input
                                    type="checkbox"
                                    name="is_primary"
                                    checked={formData.is_primary}
                                    onChange={handleChange}
                                />

                                <span>Primary contact</span>
                            </label>

                            <small>
                                Mark this person as the primary contact for the business.
                            </small>
                        </div>

                    </div>

                    <div className="contact-form-actions">
                        <button
                            type="button"
                            className="cancel-contact-button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-contact-button"
                            disabled={loading || businesses.length === 0}
                        >
                            {loading
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Contact'
                                    : 'Save Contact'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ContactForm;
