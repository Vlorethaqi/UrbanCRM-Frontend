import { useEffect, useMemo, useState } from 'react';
import {
    FiSearch,
    FiPlus,
    FiEye,
    FiCopy,
    FiLogOut
} from 'react-icons/fi';

import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import ReferralForm from './ReferralForm';
import ReferralDetails from './ReferralDetails';
import './Referrals.css';

const STATUSES = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'CONTACTED', label: 'Contacted' },
    { value: 'CONVERTED', label: 'Converted' },
    { value: 'REJECTED', label: 'Rejected' }
];

const getBusinessName = (referral) => {
    return referral.business?.name || referral.business_name || '—';
};

const Referrals = () => {
    const { user, logout } = useAuth();
    const isPartner = user?.role === 'PARTNER';

    const [referrals, setReferrals] = useState([]);
    const [partnerInfo, setPartnerInfo] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');
    const [actionError, setActionError] = useState('');

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showForm, setShowForm] = useState(false);
    const [selectedReferral, setSelectedReferral] = useState(null);
    const [copied, setCopied] = useState(false);

    // Partners see only their referrals and their own portal information.
    // Administrators see all referrals within their company.
    const fetchReferrals = async () => {
        try {
            if (isPartner) {
                const [referralsResponse, portalResponse] = await Promise.all([
                    api.get('/api/referrals/my-referrals'),
                    api.get('/api/portal/partner/businesses')
                ]);

                setReferrals(referralsResponse.data.data || []);
                setPartnerInfo(portalResponse.data.data?.partner || null);
            } else {
                const response = await api.get('/api/referrals');
                setReferrals(response.data.data || []);
            }

            setError('');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load referrals.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReferrals();
    }, [isPartner]);

    // Search and status filtering are local to the currently authorized list.
    const filteredReferrals = useMemo(() => {
        return referrals.filter((referral) => {
            const searchValue = search.trim().toLowerCase();
            const partnerName = [
                referral.partner?.first_name,
                referral.partner?.last_name
            ].filter(Boolean).join(' ');

            const matchesSearch =
                !searchValue ||
                getBusinessName(referral).toLowerCase().includes(searchValue) ||
                referral.contact_name?.toLowerCase().includes(searchValue) ||
                referral.contact_email?.toLowerCase().includes(searchValue) ||
                referral.description?.toLowerCase().includes(searchValue) ||
                partnerName.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === 'ALL' || referral.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [referrals, search, statusFilter]);

    const handleOpenForm = () => {
        setFormError('');
        setShowForm(true);
    };

    const handleCloseForm = () => {
        if (saving) return;

        setShowForm(false);
        setFormError('');
    };

    // Partner submits a referral; the backend assigns partner and company IDs.
    const handleCreateReferral = async (formData) => {
        setSaving(true);
        setFormError('');

        try {
            await api.post('/api/referrals', formData);
            await fetchReferrals();
            setShowForm(false);
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                'Unable to submit referral.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Only administrators can update referral status through the backend.
    const handleStatusChange = async (referralId, status) => {
        setUpdatingId(referralId);
        setActionError('');

        try {
            const response = await api.patch(
                `/api/referrals/${referralId}/status`,
                { status }
            );

            setReferrals((current) => current.map((referral) => (
                referral.id === referralId
                    ? { ...referral, status: response.data.data.status }
                    : referral
            )));

            if (selectedReferral?.id === referralId) {
                setSelectedReferral((current) => ({
                    ...current,
                    status: response.data.data.status
                }));
            }
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                'Unable to update referral status.'
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleCopyReferralCode = async () => {
        if (!partnerInfo?.referral_code) return;

        try {
            await navigator.clipboard.writeText(partnerInfo.referral_code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setError('Could not copy the code. Please copy it manually.');
        }
    };

    const statusCounts = STATUSES.reduce((counts, status) => ({
        ...counts,
        [status.value]: referrals.filter(
            (referral) => referral.status === status.value
        ).length
    }), {});

    return (
        <div className={`referrals-page ${isPartner ? 'partner-referrals-page' : ''}`}>

            {/* Partner Portal Header */}
            {isPartner && (
                <div className="partner-portal-topbar">
                    <div className="partner-portal-brand">
                        <span className="partner-brand-icon">U</span>
                        <div>
                            <strong>UrbanCRM</strong>
                            <span>Partner Portal</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="partner-logout-button"
                        onClick={logout}
                    >
                        <FiLogOut />
                        Log out
                    </button>
                </div>
            )}

            {/* Page Heading */}
            <div className="referrals-heading">
                <div>
                    <span className="referrals-eyebrow">
                        {isPartner ? 'PARTNER PORTAL' : 'CRM MANAGEMENT'}
                    </span>

                    <h1>{isPartner ? 'My Referrals' : 'Partner Referrals'}</h1>

                    <p>
                        {isPartner
                            ? 'Submit a business referral and follow its progress.'
                            : 'Review partner referrals and update their progress.'}
                    </p>
                </div>

                {isPartner && (
                    <button
                        className="add-referral-button"
                        onClick={handleOpenForm}
                    >
                        <FiPlus />
                        Submit Referral
                    </button>
                )}
            </div>

            {/* Partner Referral Code */}
            {isPartner && partnerInfo?.referral_code && (
                <section className="partner-code-card">
                    <div>
                        <span>Your Referral Code</span>
                        <strong>{partnerInfo.referral_code}</strong>
                        <p>Share this code with businesses to identify referrals from you.</p>
                    </div>

                    <button type="button" onClick={handleCopyReferralCode}>
                        <FiCopy />
                        {copied ? 'Copied' : 'Copy Code'}
                    </button>
                </section>
            )}

            {/* Summary Cards */}
            <div className="referrals-summary">
                <div>
                    <span>Total Referrals</span>
                    <strong>{referrals.length}</strong>
                </div>

                <div>
                    <span>Pending</span>
                    <strong>{statusCounts.PENDING || 0}</strong>
                </div>

                <div>
                    <span>Converted</span>
                    <strong>{statusCounts.CONVERTED || 0}</strong>
                </div>
            </div>

            {/* Referrals Table */}
            <section className="referrals-panel">
                <div className="referrals-toolbar">
                    <div className="referral-search">
                        <FiSearch />
                        <input
                            type="text"
                            placeholder="Search referrals..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value="ALL">All statuses</option>
                        {STATUSES.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                </div>

                {actionError && (
                    <div className="referrals-error compact-referral-error">
                        {actionError}
                    </div>
                )}

                {loading ? (
                    <div className="referrals-message">Loading referrals...</div>
                ) : error ? (
                    <div className="referrals-error">{error}</div>
                ) : filteredReferrals.length === 0 ? (
                    <div className="referrals-message">No referrals found.</div>
                ) : (
                    <div className="referrals-table-wrapper">
                        <table className="referrals-table">
                            <thead>
                                <tr>
                                    <th>Business</th>
                                    {!isPartner && <th>Partner</th>}
                                    <th>Contact</th>
                                    <th>Submitted</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredReferrals.map((referral) => (
                                    <tr key={referral.id}>
                                        <td><strong>{getBusinessName(referral)}</strong></td>

                                        {!isPartner && (
                                            <td>
                                                {referral.partner
                                                    ? `${referral.partner.first_name} ${referral.partner.last_name}`
                                                    : '—'}
                                            </td>
                                        )}

                                        <td>
                                            {referral.contact_name || referral.contact_email || '—'}
                                        </td>

                                        <td>
                                            {referral.created_at
                                                ? new Date(referral.created_at).toLocaleDateString('en-GB')
                                                : '—'}
                                        </td>

                                        <td>
                                            {isPartner ? (
                                                <span className={`referral-status ${referral.status.toLowerCase()}`}>
                                                    {STATUSES.find((status) => status.value === referral.status)?.label || referral.status}
                                                </span>
                                            ) : (
                                                <select
                                                    className={`referral-status-select ${referral.status.toLowerCase()}`}
                                                    value={referral.status}
                                                    disabled={updatingId === referral.id}
                                                    onChange={(event) => handleStatusChange(referral.id, event.target.value)}
                                                >
                                                    {STATUSES.map((status) => (
                                                        <option key={status.value} value={status.value}>
                                                            {status.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="referral-action-button"
                                                title="View referral"
                                                onClick={() => setSelectedReferral(referral)}
                                            >
                                                <FiEye />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && !error && (
                    <div className="referrals-table-footer">
                        Showing {filteredReferrals.length} of {referrals.length} referrals
                    </div>
                )}
            </section>

            {/* Partner Referral Form */}
            {showForm && (
                <ReferralForm
                    onClose={handleCloseForm}
                    onSubmit={handleCreateReferral}
                    loading={saving}
                    error={formError}
                />
            )}

            {/* Referral Details */}
            {selectedReferral && (
                <ReferralDetails
                    referral={selectedReferral}
                    isPartner={isPartner}
                    statuses={STATUSES}
                    onStatusChange={handleStatusChange}
                    onClose={() => setSelectedReferral(null)}
                    updating={updatingId === selectedReferral.id}
                />
            )}

        </div>
    );
};

export default Referrals;
