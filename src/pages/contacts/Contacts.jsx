
import { useEffect, useState } from 'react';
import {
    FiSearch,
    FiPlus,
    FiEye,
    FiEdit2,
    FiTrash2
} from 'react-icons/fi';

import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import ContactForm from './ContactForm';
import ContactDetails from './ContactDetails';
import './Contacts.css';

const Contacts = () => {
    const { user } = useAuth();

    const [contacts, setContacts] = useState([]);
    const [businesses, setBusinesses] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingContact, setEditingContact] = useState(null);

    const [selectedContact, setSelectedContact] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState('');

    const [contactToDelete, setContactToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const [search, setSearch] = useState('');
    const [businessFilter, setBusinessFilter] = useState('ALL');
    const [primaryFilter, setPrimaryFilter] = useState('ALL');

    const canCreate = hasPermission(user, 'contacts', 'create');
    const canUpdate = hasPermission(user, 'contacts', 'update');
    const canDelete = hasPermission(user, 'contacts', 'delete');

    // Fetch contacts
    const fetchContacts = async () => {
        try {
            const response = await api.get('/api/contacts?limit=100');

            setContacts(response.data.data || []);
            setError('');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load contacts.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch businesses for the contact form and filters
    const fetchBusinesses = async () => {
        try {
            const response = await api.get('/api/businesses?limit=100');

            setBusinesses(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load businesses.'
            );
        }
    };

    useEffect(() => {
        fetchContacts();
        fetchBusinesses();
    }, []);

    // Open form for creating a contact
    const handleOpenCreateForm = () => {
        setEditingContact(null);
        setFormError('');
        setShowForm(true);
    };

    // Open form for editing a contact
    const handleOpenEditForm = (contact) => {
        setEditingContact(contact);
        setFormError('');
        setShowForm(true);
    };

    // Close form
    const handleCloseForm = () => {
        if (saving) return;

        setShowForm(false);
        setEditingContact(null);
        setFormError('');
    };

    // Create contact
    const handleCreateContact = async (formData) => {
        setSaving(true);
        setFormError('');

        try {
            await api.post('/api/contacts', formData);

            await fetchContacts();

            setShowForm(false);
            setEditingContact(null);
            setSearch('');
            setBusinessFilter('ALL');
            setPrimaryFilter('ALL');
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            setFormError(
                Array.isArray(validationErrors)
                    ? validationErrors.join(' ')
                    : err.response?.data?.message ||
                      'Unable to create contact. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Update contact
    const handleUpdateContact = async (formData) => {
        if (!editingContact) return;

        setSaving(true);
        setFormError('');

        try {
            await api.put(
                `/api/contacts/${editingContact.id}`,
                formData
            );

            await fetchContacts();

            setShowForm(false);
            setEditingContact(null);

            if (selectedContact?.id === editingContact.id) {
                setSelectedContact(null);
            }
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            setFormError(
                Array.isArray(validationErrors)
                    ? validationErrors.join(' ')
                    : err.response?.data?.message ||
                      'Unable to update contact. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Open delete confirmation
    const handleOpenDeleteConfirmation = (contact) => {
        setContactToDelete(contact);
        setDeleteError('');
    };

    // Delete contact
    const handleDeleteContact = async () => {
        if (!contactToDelete) return;

        setDeleting(true);
        setDeleteError('');

        try {
            await api.delete(
                `/api/contacts/${contactToDelete.id}`
            );

            await fetchContacts();

            setContactToDelete(null);

            if (selectedContact?.id === contactToDelete.id) {
                setSelectedContact(null);
            }
        } catch (err) {
            setDeleteError(
                err.response?.data?.message ||
                'Unable to delete contact. Please try again.'
            );
        } finally {
            setDeleting(false);
        }
    };

    // Fetch contact details by ID
    const handleViewContact = async (contactId) => {
        setDetailsLoading(true);
        setDetailsError('');
        setSelectedContact(null);

        try {
            const response = await api.get(
                `/api/contacts/${contactId}`
            );

            setSelectedContact(response.data.data);
        } catch (err) {
            setDetailsError(
                err.response?.data?.message ||
                'Unable to load contact details.'
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // Search and filter contacts
    const filteredContacts = contacts.filter((contact) => {
        const searchValue = search.toLowerCase();

        const fullName =
            `${contact.first_name || ''} ${contact.last_name || ''}`
                .toLowerCase();

        const matchesSearch =
            fullName.includes(searchValue) ||
            contact.first_name?.toLowerCase().includes(searchValue) ||
            contact.last_name?.toLowerCase().includes(searchValue) ||
            contact.email?.toLowerCase().includes(searchValue) ||
            contact.phone?.toLowerCase().includes(searchValue) ||
            contact.business?.name?.toLowerCase().includes(searchValue);

        const matchesBusiness =
            businessFilter === 'ALL' ||
            String(contact.business_id) === businessFilter;

        const matchesPrimary =
            primaryFilter === 'ALL' ||
            String(contact.is_primary) === primaryFilter;

        return matchesSearch && matchesBusiness && matchesPrimary;
    });

    return (
        <div className="contacts-page">

            {/* Page Heading */}
            <div className="contacts-heading">
                <div>
                    <span className="contacts-eyebrow">
                        CRM MANAGEMENT
                    </span>

                    <h1>Contacts</h1>

                    <p>
                        Manage people and their relationships with businesses.
                    </p>
                </div>

                {canCreate && <button
                    className="add-contact-button"
                    onClick={handleOpenCreateForm}
                >
                    <FiPlus />
                    Add Contact
                </button>}
            </div>

            {/* Summary Cards */}
            <div className="contacts-summary">
                <div>
                    <span>Total Contacts</span>
                    <strong>{contacts.length}</strong>
                </div>

                <div>
                    <span>Primary Contacts</span>
                    <strong>
                        {contacts.filter(
                            (contact) => contact.is_primary
                        ).length}
                    </strong>
                </div>

                <div>
                    <span>Other Contacts</span>
                    <strong>
                        {contacts.filter(
                            (contact) => !contact.is_primary
                        ).length}
                    </strong>
                </div>
            </div>

            {/* Contacts Table */}
            <div className="contacts-panel">

                {/* Search and Filters */}
                <div className="contacts-toolbar">
                    <div className="contact-search">
                        <FiSearch />

                        <input
                            type="text"
                            placeholder="Search contacts..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <select
                        value={businessFilter}
                        onChange={(event) => setBusinessFilter(event.target.value)}
                    >
                        <option value="ALL">All businesses</option>

                        {businesses.map((business) => (
                            <option
                                key={business.id}
                                value={String(business.id)}
                            >
                                {business.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={primaryFilter}
                        onChange={(event) => setPrimaryFilter(event.target.value)}
                    >
                        <option value="ALL">All contacts</option>
                        <option value="true">Primary contacts</option>
                        <option value="false">Other contacts</option>
                    </select>
                </div>

                {/* Table Content */}
                {loading ? (
                    <div className="contacts-message">
                        Loading contacts...
                    </div>
                ) : error ? (
                    <div className="contacts-error">
                        {error}
                    </div>
                ) : filteredContacts.length === 0 ? (
                    <div className="contacts-message">
                        No contacts found.
                    </div>
                ) : (
                    <div className="contacts-table-wrapper">
                        <table className="contacts-table">
                            <thead>
                                <tr>
                                    <th>Contact</th>
                                    <th>Business</th>
                                    <th>Position</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Type</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredContacts.map((contact) => (
                                    <tr key={contact.id}>
                                        <td>
                                            <strong>
                                                {contact.first_name} {contact.last_name}
                                            </strong>
                                        </td>

                                        <td>
                                            {contact.business?.name || '—'}
                                        </td>

                                        <td>
                                            {contact.position || '—'}
                                        </td>

                                        <td>
                                            {contact.email || '—'}
                                        </td>

                                        <td>
                                            {contact.phone || '—'}
                                        </td>

                                        <td>
                                            <span
                                                className={`contact-type ${
                                                    contact.is_primary
                                                        ? 'primary'
                                                        : 'secondary'
                                                }`}
                                            >
                                                {contact.is_primary
                                                    ? 'Primary'
                                                    : 'Other'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="contact-actions">

                                                <button
                                                    className="contact-action-button"
                                                    title="View contact"
                                                    onClick={() => handleViewContact(contact.id)}
                                                    disabled={detailsLoading}
                                                >
                                                    <FiEye />
                                                </button>

                                                {canUpdate && <button
                                                    className="contact-action-button"
                                                    title="Edit contact"
                                                    onClick={() => handleOpenEditForm(contact)}
                                                >
                                                    <FiEdit2 />
                                                </button>}

                                                {canDelete && (
                                                    <button
                                                        className="contact-action-button delete-action"
                                                        title="Delete contact"
                                                        onClick={() => handleOpenDeleteConfirmation(contact)}
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Table Footer */}
                <div className="contacts-table-footer">
                    Showing {filteredContacts.length} of {contacts.length} contacts
                </div>

            </div>

            {/* Create / Edit Contact Modal */}
            {showForm && (
                <ContactForm
                    contact={editingContact}
                    businesses={businesses}
                    onClose={handleCloseForm}
                    onSubmit={
                        editingContact
                            ? handleUpdateContact
                            : handleCreateContact
                    }
                    loading={saving}
                    error={formError}
                />
            )}

            {/* Delete Contact Confirmation */}
            {contactToDelete && (
                <div className="contact-modal-overlay">
                    <div className="contact-modal delete-contact-modal">

                        <div className="contact-modal-header">
                            <div>
                                <h2>Delete Contact</h2>
                                <p>
                                    Are you sure you want to delete this contact?
                                </p>
                            </div>
                        </div>

                        <div className="delete-contact-content">
                            <strong>
                                {contactToDelete.first_name} {contactToDelete.last_name}
                            </strong>

                            <p>
                                This action cannot be undone.
                            </p>
                        </div>

                        {deleteError && (
                            <div className="contact-form-error">
                                {deleteError}
                            </div>
                        )}

                        <div className="contact-form-actions">
                            <button
                                type="button"
                                className="cancel-contact-button"
                                onClick={() => {
                                    if (!deleting) {
                                        setContactToDelete(null);
                                        setDeleteError('');
                                    }
                                }}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="delete-contact-button"
                                onClick={handleDeleteContact}
                                disabled={deleting}
                            >
                                {deleting ? 'Deleting...' : 'Delete Contact'}
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/* Contact Details Loading */}
            {detailsLoading && (
                <div className="contact-modal-overlay">
                    <div className="contact-modal">
                        Loading contact details...
                    </div>
                </div>
            )}

            {/* Contact Details Error */}
            {detailsError && (
                <div className="contact-modal-overlay">
                    <div className="contact-modal">
                        <div className="contacts-error">
                            {detailsError}
                        </div>

                        <div className="contact-form-actions">
                            <button
                                className="cancel-contact-button"
                                onClick={() => setDetailsError('')}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Contact Details Modal */}
            {selectedContact && (
                <ContactDetails
                    contact={selectedContact}
                    onClose={() => setSelectedContact(null)}
                />
            )}

        </div>
    );
};

export default Contacts;
