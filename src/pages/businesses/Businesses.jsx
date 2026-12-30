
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
import BusinessForm from './BusinessForm';
import BusinessDetails from './BusinessDetails';
import './Businesses.css';

const Businesses = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'businesses', 'create');
    const canUpdate = hasPermission(user, 'businesses', 'update');
    const canDelete = hasPermission(user, 'businesses', 'delete');
    const [businesses, setBusinesses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingBusiness, setEditingBusiness] = useState(null);

    const [selectedBusiness, setSelectedBusiness] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState('');

    const [businessToDelete, setBusinessToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    // Fetch all businesses
    const fetchBusinesses = async () => {
        try {
            const response = await api.get('/api/businesses');

            setBusinesses(response.data.data || []);
            setError('');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load businesses.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBusinesses();
    }, []);

    // Open form for creating a business
    const handleOpenCreateForm = () => {
        setEditingBusiness(null);
        setFormError('');
        setShowForm(true);
    };

    // Open form for editing a business
    const handleOpenEditForm = (business) => {
        setEditingBusiness(business);
        setFormError('');
        setShowForm(true);
    };

    // Close form
    const handleCloseForm = () => {
        if (saving) return;

        setShowForm(false);
        setEditingBusiness(null);
        setFormError('');
    };

    // Create a new business
    const handleCreateBusiness = async (formData) => {
        setSaving(true);
        setFormError('');

        try {
            await api.post('/api/businesses', formData);

            await fetchBusinesses();

            setShowForm(false);
            setEditingBusiness(null);
            setSearch('');
            setStatusFilter('ALL');
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            setFormError(
                Array.isArray(validationErrors)
                    ? validationErrors.join(' ')
                    : err.response?.data?.message ||
                      'Unable to create business. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Update an existing business
    const handleUpdateBusiness = async (formData) => {
        if (!editingBusiness) return;

        setSaving(true);
        setFormError('');

        try {
            await api.put(
                `/api/businesses/${editingBusiness.id}`,
                formData
            );

            await fetchBusinesses();

            setShowForm(false);
            setEditingBusiness(null);
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            setFormError(
                Array.isArray(validationErrors)
                    ? validationErrors.join(' ')
                    : err.response?.data?.message ||
                      'Unable to update business. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Open delete confirmation
    const handleOpenDeleteConfirmation = (business) => {
        setBusinessToDelete(business);
        setDeleteError('');
    };

    // Delete a business
    const handleDeleteBusiness = async () => {
        if (!businessToDelete) return;

        setDeleting(true);
        setDeleteError('');

        try {
            await api.delete(
                `/api/businesses/${businessToDelete.id}`
            );

            await fetchBusinesses();

            setBusinessToDelete(null);

            if (selectedBusiness?.id === businessToDelete.id) {
                setSelectedBusiness(null);
            }
        } catch (err) {
            setDeleteError(
                err.response?.data?.message ||
                'Unable to delete business. Please try again.'
            );
        } finally {
            setDeleting(false);
        }
    };

    // Fetch business details by ID
    const handleViewBusiness = async (businessId) => {
        setDetailsLoading(true);
        setDetailsError('');
        setSelectedBusiness(null);

        try {
            const response = await api.get(
                `/api/businesses/${businessId}`
            );

            setSelectedBusiness(response.data.data);
        } catch (err) {
            setDetailsError(
                err.response?.data?.message ||
                'Unable to load business details.'
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // Search and filter businesses
    const filteredBusinesses = businesses.filter((business) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            business.name?.toLowerCase().includes(searchValue) ||
            business.business_number?.toLowerCase().includes(searchValue) ||
            business.sector?.toLowerCase().includes(searchValue) ||
            business.municipality?.toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === 'ALL' ||
            business.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Status badge styling
    const getStatusClass = (status) => {
        return status?.toLowerCase() || 'unknown';
    };

    return (
        <div className="businesses-page">

            {/* Page Heading */}
            <div className="businesses-heading">
                <div>
                    <span className="businesses-eyebrow">
                        CRM MANAGEMENT
                    </span>

                    <h1>Businesses</h1>

                    <p>
                        Manage and organize your business relationships.
                    </p>
                </div>

                {canCreate && <button
                    className="add-business-button"
                    onClick={handleOpenCreateForm}
                >
                    <FiPlus />
                    Add Business
                </button>}
            </div>

            {/* Summary Cards */}
            <div className="businesses-summary">
                <div>
                    <span>Total Businesses</span>
                    <strong>{businesses.length}</strong>
                </div>

                <div>
                    <span>Active Businesses</span>
                    <strong>
                        {businesses.filter(
                            (business) => business.status === 'ACTIVE'
                        ).length}
                    </strong>
                </div>

                <div>
                    <span>Prospects</span>
                    <strong>
                        {businesses.filter(
                            (business) => business.status === 'PROSPECT'
                        ).length}
                    </strong>
                </div>
            </div>

            {/* Businesses Table */}
            <div className="businesses-panel">

                {/* Search and Filters */}
                <div className="businesses-toolbar">
                    <div className="business-search">
                        <FiSearch />

                        <input
                            type="text"
                            placeholder="Search businesses..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value="ALL">All statuses</option>
                        <option value="PROSPECT">Prospect</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>

                {/* Table Content */}
                {loading ? (
                    <div className="businesses-message">
                        Loading businesses...
                    </div>
                ) : error ? (
                    <div className="businesses-error">
                        {error}
                    </div>
                ) : filteredBusinesses.length === 0 ? (
                    <div className="businesses-message">
                        No businesses found.
                    </div>
                ) : (
                    <div className="businesses-table-wrapper">
                        <table className="businesses-table">
                            <thead>
                                <tr>
                                    <th>Business</th>
                                    <th>Business Number</th>
                                    <th>Sector</th>
                                    <th>Municipality</th>
                                    <th>Status</th>
                                    <th>Size</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBusinesses.map((business) => (
                                    <tr key={business.id}>
                                        <td>
                                            <strong>{business.name}</strong>
                                        </td>

                                        <td>
                                            {business.business_number || '—'}
                                        </td>

                                        <td>
                                            {business.sector || '—'}
                                        </td>

                                        <td>
                                            {business.municipality || '—'}
                                        </td>

                                        <td>
                                            <span
                                                className={`business-status ${getStatusClass(business.status)}`}
                                            >
                                                {business.status}
                                            </span>
                                        </td>

                                        <td>
                                            {business.business_size || '—'}
                                        </td>

                                        <td>
                                            <div className="business-actions">

                                                <button
                                                    className="business-action-button"
                                                    title="View business"
                                                    onClick={() => handleViewBusiness(business.id)}
                                                    disabled={detailsLoading}
                                                >
                                                    <FiEye />
                                                </button>

                                                {canUpdate && <button
                                                    className="business-action-button"
                                                    title="Edit business"
                                                    onClick={() => handleOpenEditForm(business)}
                                                >
                                                    <FiEdit2 />
                                                </button>}

                                                {canDelete && <button
                                                    className="business-action-button delete-action"
                                                    title="Delete business"
                                                    onClick={() => handleOpenDeleteConfirmation(business)}
                                                >
                                                    <FiTrash2 />
                                                </button>}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Table Footer */}
                <div className="businesses-table-footer">
                    Showing {filteredBusinesses.length} of {businesses.length} businesses
                </div>

            </div>

            {/* Create / Edit Business Modal */}
            {showForm && (
                <BusinessForm
                    business={editingBusiness}
                    onClose={handleCloseForm}
                    onSubmit={
                        editingBusiness
                            ? handleUpdateBusiness
                            : handleCreateBusiness
                    }
                    loading={saving}
                    error={formError}
                />
            )}

            {/* Delete Business Confirmation */}
            {businessToDelete && (
                <div className="business-modal-overlay">
                    <div className="business-modal delete-business-modal">

                        <div className="business-modal-header">
                            <div>
                                <h2>Delete Business</h2>
                                <p>
                                    Are you sure you want to delete this business?
                                </p>
                            </div>
                        </div>

                        <div className="delete-business-content">
                            <strong>{businessToDelete.name}</strong>

                            <p>
                                This action cannot be undone.
                            </p>
                        </div>

                        {deleteError && (
                            <div className="business-form-error">
                                {deleteError}
                            </div>
                        )}

                        <div className="business-form-actions">
                            <button
                                type="button"
                                className="cancel-business-button"
                                onClick={() => {
                                    if (!deleting) {
                                        setBusinessToDelete(null);
                                        setDeleteError('');
                                    }
                                }}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="delete-business-button"
                                onClick={handleDeleteBusiness}
                                disabled={deleting}
                            >
                                {deleting ? 'Deleting...' : 'Delete Business'}
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/* Business Details Loading */}
            {detailsLoading && (
                <div className="business-modal-overlay">
                    <div className="business-modal">
                        Loading business details...
                    </div>
                </div>
            )}

            {/* Business Details Error */}
            {detailsError && (
                <div className="business-modal-overlay">
                    <div className="business-modal">
                        <div className="businesses-error">
                            {detailsError}
                        </div>

                        <div className="business-form-actions">
                            <button
                                className="cancel-business-button"
                                onClick={() => setDetailsError('')}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Business Details Modal */}
            {selectedBusiness && (
                <BusinessDetails
                    business={selectedBusiness}
                    onClose={() => setSelectedBusiness(null)}
                />
            )}

        </div>
    );
};

export default Businesses;
