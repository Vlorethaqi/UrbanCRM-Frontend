import { useEffect, useMemo, useState } from 'react';
import { FiEdit2, FiEye, FiPlus, FiSearch, FiTrash2, FiCheck, FiX, FiMessageSquare } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';
import api from '../../services/api';
import GrantForm from './GrantForm';
import GrantDetails from './GrantDetails';
import './Grants.css';

const statusLabels = { UPCOMING: 'Upcoming', OPEN: 'Open', CLOSED: 'Closed' };

const Grants = () => {
    const { user } = useAuth();
    const [grants, setGrants] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showForm, setShowForm] = useState(false);
    const [editingGrant, setEditingGrant] = useState(null);
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [selectedGrant, setSelectedGrant] = useState(null);
    const [requestGrant, setRequestGrant] = useState(null);
    const [requestAction, setRequestAction] = useState('UPDATE');
    const [requestReason, setRequestReason] = useState('');
    const [requestData, setRequestData] = useState({});
    const [requestError, setRequestError] = useState('');
    const [sendingRequest, setSendingRequest] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState('');
    const [reviewingId, setReviewingId] = useState(null);
    const [reviewError, setReviewError] = useState('');

    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(user?.role);
    const canCreate = hasPermission(user, 'grants', 'create');
    const canUpdate = hasPermission(user, 'grants', 'update');
    const canDelete = hasPermission(user, 'grants', 'delete');

    const fetchGrants = async () => {
        try {
            const [grantsResponse, requestsResponse] = await Promise.all([
                api.get('/api/grants'),
                api.get('/api/grants/requests')
            ]);
            setGrants(grantsResponse.data.data || []);
            setRequests(requestsResponse.data.data || []);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load grants.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchGrants(); }, []);

    const filteredGrants = useMemo(() => grants.filter((grant) => {
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [grant.title, grant.funding_institution, grant.description]
            .some((value) => value?.toLowerCase().includes(query));
        return matchesSearch && (statusFilter === 'ALL' || grant.status === statusFilter);
    }), [grants, search, statusFilter]);

    const openCreate = () => { setEditingGrant(null); setFormError(''); setShowForm(true); };
    const openEdit = (grant) => { setEditingGrant(grant); setFormError(''); setShowForm(true); };

    const handleSaveGrant = async (formData) => {
        setSaving(true);
        setFormError('');
        try {
            if (editingGrant) await api.put(`/api/grants/${editingGrant.id}`, formData);
            else await api.post('/api/grants', formData);
            await fetchGrants();
            setShowForm(false);
            setEditingGrant(null);
        } catch (err) {
            setFormError(err.response?.data?.message || 'Unable to save grant.');
        } finally { setSaving(false); }
    };

    const openRequest = (grant) => {
        setRequestGrant(grant);
        setRequestAction('UPDATE');
        setRequestReason('');
        setRequestData({
            title: grant.title,
            funding_institution: grant.funding_institution,
            description: grant.description || '',
            eligibility_criteria: grant.eligibility_criteria || '',
            min_amount: grant.min_amount ?? '',
            max_amount: grant.max_amount ?? '',
            eligible_sectors: Array.isArray(grant.eligible_sectors) ? grant.eligible_sectors.join(', ') : '',
            open_date: grant.open_date || '',
            deadline: grant.deadline || '',
            status: grant.status
        });
        setRequestError('');
    };

    const submitRequest = async (event) => {
        event.preventDefault();
        setSendingRequest(true);
        setRequestError('');
        const data = {};
        Object.entries(requestData).forEach(([key, value]) => {
            if (value !== '' && value !== null && value !== undefined) data[key] = value;
        });
        if (data.min_amount !== undefined) data.min_amount = Number(data.min_amount);
        if (data.max_amount !== undefined) data.max_amount = Number(data.max_amount);
        if (data.eligible_sectors !== undefined) {
            data.eligible_sectors = data.eligible_sectors
                .split(',')
                .map((sector) => sector.trim())
                .filter(Boolean);
        }

        try {
            await api.post(`/api/grants/${requestGrant.id}/requests`, {
                action: requestAction,
                reason: requestReason,
                data: requestAction === 'UPDATE' ? data : undefined
            });
            await fetchGrants();
            setRequestGrant(null);
        } catch (err) {
            setRequestError(err.response?.data?.message || 'Unable to send request.');
        } finally { setSendingRequest(false); }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleteError('');
        try {
            await api.delete(`/api/grants/${deleteTarget.id}`);
            setDeleteTarget(null);
            await fetchGrants();
        } catch (err) {
            setDeleteError(err.response?.data?.message || 'Unable to delete grant.');
        }
    };

    const reviewRequest = async (request, decision) => {
        setReviewingId(request.id);
        setReviewError('');
        try {
            await api.patch(`/api/grants/requests/${request.id}/review`, { decision });
            await fetchGrants();
        } catch (err) {
            setReviewError(err.response?.data?.message || 'Unable to review request.');
        } finally { setReviewingId(null); }
    };

    const formatAmount = (amount) => amount === null || amount === undefined
        ? '—'
        : new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Number(amount));

    const pendingRequests = requests.filter((request) => request.status === 'PENDING');

    return (
        <div className="grants-page">
            <div className="grants-heading">
                <div>
                    <span className="grants-eyebrow">CRM MANAGEMENT</span>
                    <h1>Grants</h1>
                    <p>Manage funding opportunities and review staff requests.</p>
                </div>
                {canCreate && <button className="add-grant-button" onClick={openCreate}><FiPlus /> Add Grant</button>}
            </div>

            <div className="grants-summary">
                <div><span>Total Grants</span><strong>{grants.length}</strong></div>
                <div><span>Open</span><strong>{grants.filter((grant) => grant.status === 'OPEN').length}</strong></div>
                <div><span>Pending Requests</span><strong>{isAdmin ? pendingRequests.length : requests.filter((request) => request.status === 'PENDING').length}</strong></div>
            </div>

            <section className="grants-panel">
                <div className="grants-toolbar">
                    <div className="grant-search"><FiSearch /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search grants..." /></div>
                    <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                        <option value="ALL">All statuses</option>
                        <option value="UPCOMING">Upcoming</option>
                        <option value="OPEN">Open</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>

                {loading ? <div className="grants-message">Loading grants...</div>
                    : error ? <div className="grants-error">{error}</div>
                    : filteredGrants.length === 0 ? <div className="grants-message">No grants found.</div>
                    : <div className="grants-table-wrapper"><table className="grants-table">
                        <thead><tr><th>Grant</th><th>Funding Institution</th><th>Amount Range</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>{filteredGrants.map((grant) => {
                            const hasPending = requests.some((request) => String(request.grant_id) === String(grant.id) && request.status === 'PENDING');
                            return <tr key={grant.id}>
                                <td><strong>{grant.title}</strong></td>
                                <td>{grant.funding_institution}</td>
                                <td>{formatAmount(grant.min_amount)} – {formatAmount(grant.max_amount)}</td>
                                <td>{grant.deadline ? new Date(`${grant.deadline}T00:00:00`).toLocaleDateString('en-GB') : '—'}</td>
                                <td><span className={`grant-status ${grant.status.toLowerCase()}`}>{statusLabels[grant.status] || grant.status}</span></td>
                                <td><div className="grant-actions">
                                    <button title="View grant" onClick={() => setSelectedGrant(grant)}><FiEye /></button>
                                    {canUpdate ? <button title="Edit grant" onClick={() => openEdit(grant)}><FiEdit2 /></button> : <button title={hasPending ? 'Request pending' : 'Request grant update'} disabled={hasPending} onClick={() => { openRequest(grant); setRequestAction('UPDATE'); }}><FiMessageSquare /></button>}
                                    {canDelete ? <button title="Delete grant" className="delete-action" onClick={() => { setDeleteTarget(grant); setDeleteError(''); }}><FiTrash2 /></button> : <button title={hasPending ? 'Request pending' : 'Request grant deletion'} disabled={hasPending} onClick={() => { openRequest(grant); setRequestAction('DELETE'); }}><FiTrash2 /></button>}
                                </div></td>
                            </tr>;
                        })}</tbody>
                    </table></div>}
                {!loading && !error && <div className="grants-table-footer">Showing {filteredGrants.length} of {grants.length} grants</div>}
            </section>

            {isAdmin && <section className="grant-requests-panel">
                <div className="grant-requests-heading"><div><h2>Grant Change Requests</h2><p>Review requests submitted by employees.</p></div></div>
                {reviewError && <div className="grants-error compact-error">{reviewError}</div>}
                {pendingRequests.length === 0 ? <div className="grants-message">No pending requests.</div> : <div className="grant-requests-list">
                    {pendingRequests.map((request) => <article className="grant-request-card" key={request.id}>
                        <div className="grant-request-copy">
                            <span className="grant-request-type">{request.action} REQUEST</span>
                            <h3>{request.grant?.title || 'Grant'}</h3>
                            <p>Requested by {request.requester?.first_name} {request.requester?.last_name}</p>
                            <p>{request.reason}</p>
                            {request.action === 'UPDATE' && <pre>{JSON.stringify(request.requested_data, null, 2)}</pre>}
                        </div>
                        <div className="grant-request-actions">
                            <button className="approve-request-button" disabled={reviewingId === request.id} onClick={() => reviewRequest(request, 'APPROVED')}><FiCheck /> Approve</button>
                            <button className="reject-request-button" disabled={reviewingId === request.id} onClick={() => reviewRequest(request, 'REJECTED')}><FiX /> Reject</button>
                        </div>
                    </article>)}
                </div>}
            </section>}

            {showForm && <GrantForm grant={editingGrant} onClose={() => !saving && setShowForm(false)} onSubmit={handleSaveGrant} loading={saving} error={formError} />}
            {selectedGrant && <GrantDetails grant={selectedGrant} onClose={() => setSelectedGrant(null)} />}

            {requestGrant && <div className="grant-modal-overlay" onClick={() => !sendingRequest && setRequestGrant(null)}><div className="grant-modal" onClick={(event) => event.stopPropagation()}>
                <div className="grant-modal-header"><div><h2>Request Grant Change</h2><p>ADMIN must approve this request before it takes effect.</p></div><button className="grant-close-button" onClick={() => setRequestGrant(null)}><FiX /></button></div>
                {requestError && <div className="grant-form-error">{requestError}</div>}
                <form onSubmit={submitRequest}>
                    <label className="grant-form-group">Request type<select value={requestAction} onChange={(event) => setRequestAction(event.target.value)}><option value="UPDATE">Request an update</option><option value="DELETE">Request deletion</option></select></label>
                    {requestAction === 'UPDATE' && <div className="grant-request-fields">
                        {['title', 'funding_institution', 'description', 'eligibility_criteria', 'min_amount', 'max_amount', 'eligible_sectors', 'open_date', 'deadline'].map((field) => <label className="grant-form-group" key={field}>{field.replaceAll('_', ' ')}{['description', 'eligibility_criteria'].includes(field) ? <textarea rows="3" value={requestData[field] ?? ''} onChange={(event) => setRequestData((current) => ({ ...current, [field]: event.target.value }))} /> : <input type={field.includes('date') || field === 'deadline' ? 'date' : field.includes('amount') ? 'number' : 'text'} value={requestData[field] ?? ''} onChange={(event) => setRequestData((current) => ({ ...current, [field]: event.target.value }))} />}</label>)}
                        <label className="grant-form-group">Status<select value={requestData.status || 'UPCOMING'} onChange={(event) => setRequestData((current) => ({ ...current, status: event.target.value }))}><option value="UPCOMING">Upcoming</option><option value="OPEN">Open</option><option value="CLOSED">Closed</option></select></label>
                    </div>}
                    <label className="grant-form-group">Reason for request<textarea value={requestReason} onChange={(event) => setRequestReason(event.target.value)} required maxLength={1000} rows="3" /></label>
                    <div className="grant-form-actions"><button type="button" className="cancel-grant-button" onClick={() => setRequestGrant(null)}>Cancel</button><button type="submit" className="save-grant-button" disabled={sendingRequest}>{sendingRequest ? 'Sending...' : 'Send Request'}</button></div>
                </form>
            </div></div>}

            {deleteTarget && <div className="grant-modal-overlay"><div className="grant-modal grant-delete-modal">
                <div className="grant-modal-header"><div><h2>Delete Grant</h2><p>This action cannot be undone.</p></div></div>
                <div className="grant-delete-content"><strong>{deleteTarget.title}</strong></div>
                {deleteError && <div className="grant-form-error">{deleteError}</div>}
                <div className="grant-form-actions"><button className="cancel-grant-button" onClick={() => setDeleteTarget(null)}>Cancel</button><button className="delete-grant-button" onClick={handleDelete}>Delete Grant</button></div>
            </div></div>}
        </div>
    );
};

export default Grants;
