import { useEffect, useMemo, useState } from 'react';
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
import OpportunityForm from './OpportunityForm';
import OpportunityDetails from './OpportunityDetails';
import './Opportunities.css';

const STAGES = [
    { value: 'LEAD', label: 'Lead' },
    { value: 'QUALIFICATION', label: 'Qualification' },
    { value: 'PROPOSAL', label: 'Proposal' },
    { value: 'NEGOTIATION', label: 'Negotiation' },
    { value: 'WON', label: 'Won' },
    { value: 'LOST', label: 'Lost' }
];

const formatMoney = (amount, currency = 'EUR') => {
    return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: currency || 'EUR',
        maximumFractionDigits: 2
    }).format(Number(amount || 0));
};

const Opportunities = () => {
    const { user } = useAuth();

    const [opportunities, setOpportunities] = useState([]);
    const [businesses, setBusinesses] = useState([]);
    const [contacts, setContacts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');
    const [deleteError, setDeleteError] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingOpportunity, setEditingOpportunity] = useState(null);
    const [selectedOpportunity, setSelectedOpportunity] = useState(null);
    const [opportunityToDelete, setOpportunityToDelete] = useState(null);

    const [search, setSearch] = useState('');
    const [stageFilter, setStageFilter] = useState('ALL');

    const canCreate = hasPermission(user, 'opportunities', 'create');
    const canUpdate = hasPermission(user, 'opportunities', 'update');
    const canDelete = hasPermission(user, 'opportunities', 'delete');

    // Fetch opportunities and related records used by the form.
    const fetchOpportunities = async () => {
        try {
            const [opportunitiesResponse, businessesResponse, contactsResponse] =
                await Promise.all([
                    api.get('/api/opportunities'),
                    api.get('/api/businesses?limit=100'),
                    api.get('/api/contacts?limit=100')
                ]);

            setOpportunities(opportunitiesResponse.data.data || []);
            setBusinesses(businessesResponse.data.data || []);
            setContacts(contactsResponse.data.data || []);
            setError('');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load opportunities.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOpportunities();
    }, []);

    const filteredOpportunities = useMemo(() => {
        return opportunities.filter((opportunity) => {
            const searchValue = search.trim().toLowerCase();
            const contactName = [
                opportunity.contact?.first_name,
                opportunity.contact?.last_name
            ].filter(Boolean).join(' ');

            const matchesSearch =
                !searchValue ||
                opportunity.title?.toLowerCase().includes(searchValue) ||
                opportunity.business?.name?.toLowerCase().includes(searchValue) ||
                contactName.toLowerCase().includes(searchValue) ||
                opportunity.description?.toLowerCase().includes(searchValue);

            const matchesStage =
                stageFilter === 'ALL' || opportunity.stage === stageFilter;

            return matchesSearch && matchesStage;
        });
    }, [opportunities, search, stageFilter]);

    const openCreateForm = () => {
        setEditingOpportunity(null);
        setFormError('');
        setShowForm(true);
    };

    const openEditForm = (opportunity) => {
        setEditingOpportunity(opportunity);
        setFormError('');
        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;

        setShowForm(false);
        setEditingOpportunity(null);
        setFormError('');
    };

    // Create or update an opportunity.
    const handleSubmitOpportunity = async (formData) => {
        setSaving(true);
        setFormError('');

        try {
            if (editingOpportunity) {
                await api.put(
                    `/api/opportunities/${editingOpportunity.id}`,
                    formData
                );
            } else {
                await api.post('/api/opportunities', formData);
            }

            await fetchOpportunities();

            setShowForm(false);
            setEditingOpportunity(null);
        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            setFormError(
                Array.isArray(validationErrors)
                    ? validationErrors.join(' ')
                    : err.response?.data?.message ||
                      'Unable to save opportunity. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteOpportunity = async () => {
        if (!opportunityToDelete) return;

        setDeleting(true);
        setDeleteError('');

        try {
            await api.delete(
                `/api/opportunities/${opportunityToDelete.id}`
            );

            setOpportunities((current) => current.filter(
                (opportunity) => opportunity.id !== opportunityToDelete.id
            ));

            setOpportunityToDelete(null);

            if (selectedOpportunity?.id === opportunityToDelete.id) {
                setSelectedOpportunity(null);
            }
        } catch (err) {
            setDeleteError(
                err.response?.data?.message ||
                'Unable to delete opportunity. Please try again.'
            );
        } finally {
            setDeleting(false);
        }
    };

    const getStageLabel = (stage) => {
        return STAGES.find((item) => item.value === stage)?.label || stage;
    };

    const stageCounts = STAGES.reduce((counts, stage) => ({
        ...counts,
        [stage.value]: opportunities.filter(
            (opportunity) => opportunity.stage === stage.value
        ).length
    }), {});

    const openPipelineValue = opportunities
        .filter((opportunity) => !['WON', 'LOST'].includes(opportunity.stage))
        .reduce((total, opportunity) => total + Number(opportunity.amount || 0), 0);

    return (
        <div className="opportunities-page">

            {/* Page Heading */}
            <div className="opportunities-heading">
                <div>
                    <span className="opportunities-eyebrow">
                        CRM MANAGEMENT
                    </span>

                    <h1>Opportunities</h1>

                    <p>
                        Track sales opportunities from first contact to outcome.
                    </p>
                </div>

                {canCreate && <button
                    className="add-opportunity-button"
                    onClick={openCreateForm}
                >
                    <FiPlus />
                    Add Opportunity
                </button>}
            </div>

            {/* Summary Cards */}
            <div className="opportunities-summary">
                <div>
                    <span>Total Opportunities</span>
                    <strong>{opportunities.length}</strong>
                </div>

                <div>
                    <span>Open Pipeline</span>
                    <strong>{formatMoney(openPipelineValue)}</strong>
                </div>

                <div>
                    <span>Won</span>
                    <strong>{stageCounts.WON || 0}</strong>
                </div>
            </div>

            {/* Opportunities Table */}
            <div className="opportunities-panel">
                <div className="opportunities-toolbar">
                    <div className="opportunity-search">
                        <FiSearch />

                        <input
                            type="text"
                            placeholder="Search opportunities..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <select
                        value={stageFilter}
                        onChange={(event) => setStageFilter(event.target.value)}
                    >
                        <option value="ALL">All stages</option>
                        {STAGES.map((stage) => (
                            <option key={stage.value} value={stage.value}>
                                {stage.label}
                            </option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <div className="opportunities-message">
                        Loading opportunities...
                    </div>
                ) : error ? (
                    <div className="opportunities-error">{error}</div>
                ) : filteredOpportunities.length === 0 ? (
                    <div className="opportunities-message">
                        No opportunities found.
                    </div>
                ) : (
                    <div className="opportunities-table-wrapper">
                        <table className="opportunities-table">
                            <thead>
                                <tr>
                                    <th>Opportunity</th>
                                    <th>Business</th>
                                    <th>Contact</th>
                                    <th>Value</th>
                                    <th>Stage</th>
                                    <th>Expected Close</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOpportunities.map((opportunity) => (
                                    <tr key={opportunity.id}>
                                        <td><strong>{opportunity.title}</strong></td>
                                        <td>{opportunity.business?.name || '—'}</td>
                                        <td>
                                            {opportunity.contact
                                                ? `${opportunity.contact.first_name} ${opportunity.contact.last_name}`
                                                : '—'}
                                        </td>
                                        <td>
                                            {formatMoney(
                                                opportunity.amount,
                                                opportunity.currency
                                            )}
                                        </td>
                                        <td>
                                            <span className={`opportunity-stage ${opportunity.stage?.toLowerCase() || 'unknown'}`}>
                                                {getStageLabel(opportunity.stage)}
                                            </span>
                                        </td>
                                        <td>
                                            {opportunity.expected_close_date
                                                ? new Date(opportunity.expected_close_date).toLocaleDateString('en-GB')
                                                : '—'}
                                        </td>
                                        <td>
                                            <div className="opportunity-actions">
                                                <button
                                                    className="opportunity-action-button"
                                                    title="View opportunity"
                                                    onClick={() => setSelectedOpportunity(opportunity)}
                                                >
                                                    <FiEye />
                                                </button>

                                                {canUpdate && <button
                                                    className="opportunity-action-button"
                                                    title="Edit opportunity"
                                                    onClick={() => openEditForm(opportunity)}
                                                >
                                                    <FiEdit2 />
                                                </button>}

                                                {canDelete && (
                                                    <button
                                                        className="opportunity-action-button delete-action"
                                                        title="Delete opportunity"
                                                        onClick={() => {
                                                            setOpportunityToDelete(opportunity);
                                                            setDeleteError('');
                                                        }}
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

                {!loading && !error && (
                    <div className="opportunities-table-footer">
                        Showing {filteredOpportunities.length} of {opportunities.length} opportunities
                    </div>
                )}
            </div>

            {/* Opportunity Form Modal */}
            {showForm && (
                <OpportunityForm
                    opportunity={editingOpportunity}
                    businesses={businesses}
                    contacts={contacts}
                    onClose={closeForm}
                    onSubmit={handleSubmitOpportunity}
                    loading={saving}
                    error={formError}
                />
            )}

            {/* Opportunity Details Modal */}
            {selectedOpportunity && (
                <OpportunityDetails
                    opportunity={selectedOpportunity}
                    onClose={() => setSelectedOpportunity(null)}
                />
            )}

            {/* Delete Confirmation Modal */}
            {opportunityToDelete && (
                <div
                    className="opportunity-modal-overlay"
                    onClick={() => !deleting && setOpportunityToDelete(null)}
                >
                    <div
                        className="opportunity-modal delete-opportunity-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="opportunity-modal-header">
                            <div>
                                <h2>Delete Opportunity?</h2>
                                <p>This will permanently remove the opportunity.</p>
                            </div>
                        </div>

                        <div className="delete-opportunity-content">
                            <strong>{opportunityToDelete.title}</strong>
                            {deleteError && (
                                <p className="opportunities-error">{deleteError}</p>
                            )}
                        </div>

                        <div className="opportunity-form-actions">
                            <button
                                className="cancel-opportunity-button"
                                onClick={() => setOpportunityToDelete(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                className="delete-opportunity-button"
                                onClick={handleDeleteOpportunity}
                                disabled={deleting}
                            >
                                {deleting ? 'Deleting...' : 'Delete Opportunity'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Opportunities;
