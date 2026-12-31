import { useEffect, useState } from 'react';
import { FiBriefcase, FiEdit2, FiPlus, FiUserCheck, FiUsers, FiX } from 'react-icons/fi';
import api from '../../services/api';
import './UserManagement.css';

const MODULES = [
    { key: 'dashboard', label: 'Dashboard', actions: ['view'] },
    { key: 'businesses', label: 'Businesses', actions: ['view', 'create', 'update', 'delete'] },
    { key: 'contacts', label: 'Contacts', actions: ['view', 'create', 'update', 'delete'] },
    { key: 'activities', label: 'Activities', actions: ['view', 'create', 'update', 'delete'] },
    { key: 'opportunities', label: 'Opportunities', actions: ['view', 'create', 'update', 'delete'] },
    { key: 'grants', label: 'Grants', actions: ['view', 'create', 'update', 'delete'] }
];

const emptyForm = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    job_title: '',
    permissions: { dashboard: ['view'] },
    is_active: true
};

const emptyClientForm = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    businessIds: []
};

const emptyPartnerForm = { ...emptyClientForm, businessIds: [] };

const UserManagement = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [showClientForm, setShowClientForm] = useState(false);
    const [clientForm, setClientForm] = useState(emptyClientForm);
    const [clientFormError, setClientFormError] = useState('');
    const [clientBusinesses, setClientBusinesses] = useState([]);
    const [clientBusinessesLoading, setClientBusinessesLoading] = useState(false);
    const [clientSaving, setClientSaving] = useState(false);
    const [clientSuccess, setClientSuccess] = useState('');
    const [showPartnerForm, setShowPartnerForm] = useState(false);
    const [partnerForm, setPartnerForm] = useState(emptyPartnerForm);
    const [partnerFormError, setPartnerFormError] = useState('');
    const [partnerSaving, setPartnerSaving] = useState(false);
    const [partnerSuccess, setPartnerSuccess] = useState('');

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/api/accounts/employees');
            setEmployees(response.data.data || []);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load employees.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchEmployees(); }, []);

    const openCreate = () => {
        setEditingEmployee(null);
        setFormData(emptyForm);
        setFormError('');
        setShowForm(true);
    };

    const openClientCreate = async () => {
        setClientForm(emptyClientForm);
        setClientFormError('');
        setClientSuccess('');
        setShowClientForm(true);
        setClientBusinessesLoading(true);

        try {
            const response = await api.get('/api/businesses');
            setClientBusinesses(response.data.data || []);
        } catch (err) {
            setClientFormError(err.response?.data?.message || 'Unable to load businesses.');
        } finally {
            setClientBusinessesLoading(false);
        }
    };

    const openPartnerCreate = async () => {
        setPartnerForm(emptyPartnerForm);
        setPartnerFormError('');
        setPartnerSuccess('');
        setShowPartnerForm(true);
        setClientBusinessesLoading(true);

        try {
            const response = await api.get('/api/businesses');
            setClientBusinesses(response.data.data || []);
        } catch (err) {
            setPartnerFormError(err.response?.data?.message || 'Unable to load businesses.');
        } finally {
            setClientBusinessesLoading(false);
        }
    };

    const toggleClientBusiness = (businessId) => {
        setClientForm((current) => {
            const isSelected = current.businessIds.includes(businessId);

            return {
                ...current,
                businessIds: isSelected
                    ? current.businessIds.filter((id) => id !== businessId)
                    : [...current.businessIds, businessId]
            };
        });
    };

    const togglePartnerBusiness = (businessId) => {
        setPartnerForm((current) => {
            const isSelected = current.businessIds.includes(businessId);

            return {
                ...current,
                businessIds: isSelected
                    ? current.businessIds.filter((id) => id !== businessId)
                    : [...current.businessIds, businessId]
            };
        });
    };

    const handleClientSubmit = async (event) => {
        event.preventDefault();

        if (clientForm.businessIds.length === 0) {
            setClientFormError('Select at least one business for this client.');
            return;
        }

        setClientSaving(true);
        setClientFormError('');
        setClientSuccess('');

        try {
            const response = await api.post('/api/accounts/clients', {
                ...clientForm,
                email: clientForm.email.trim().toLowerCase()
            });

            setClientSuccess(
                `Client account created for ${response.data.data.first_name} ${response.data.data.last_name}. They can now sign in at /login.`
            );
            setClientForm(emptyClientForm);
            setShowClientForm(false);
        } catch (err) {
            setClientFormError(err.response?.data?.message || 'Unable to create client account.');
        } finally {
            setClientSaving(false);
        }
    };

    const handlePartnerSubmit = async (event) => {
        event.preventDefault();

        if (partnerForm.businessIds.length === 0) {
            setPartnerFormError('Select at least one business for this partner.');
            return;
        }

        setPartnerSaving(true);
        setPartnerFormError('');
        setPartnerSuccess('');

        try {
            const response = await api.post('/api/accounts/partners', {
                ...partnerForm,
                email: partnerForm.email.trim().toLowerCase()
            });

            setPartnerSuccess(
                `Partner account created for ${response.data.data.first_name} ${response.data.data.last_name}. Referral code: ${response.data.data.referral_code}.`
            );
            setPartnerForm(emptyPartnerForm);
            setShowPartnerForm(false);
        } catch (err) {
            setPartnerFormError(err.response?.data?.message || 'Unable to create partner account.');
        } finally {
            setPartnerSaving(false);
        }
    };

    const openEdit = (employee) => {
        setEditingEmployee(employee);
        setFormData({
            ...emptyForm,
            job_title: employee.job_title || '',
            permissions: employee.permissions || {},
            is_active: employee.is_active
        });
        setFormError('');
        setShowForm(true);
    };

    const togglePermission = (moduleName, action, checked) => {
        setFormData((current) => {
            const permissions = { ...current.permissions };
            const actions = new Set(permissions[moduleName] || []);

            if (checked) {
                actions.add(action);
                if (action !== 'view') actions.add('view');
            } else {
                actions.delete(action);
                if (action === 'view') actions.clear();
            }

            if (actions.size) permissions[moduleName] = [...actions];
            else delete permissions[moduleName];

            return { ...current, permissions };
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setFormError('');

        try {
            if (editingEmployee) {
                await api.put(`/api/accounts/employees/${editingEmployee.id}`, {
                    job_title: formData.job_title,
                    permissions: formData.permissions,
                    is_active: formData.is_active
                });
            } else {
                await api.post('/api/accounts/employees', formData);
            }

            await fetchEmployees();
            setShowForm(false);
        } catch (err) {
            setFormError(err.response?.data?.message || 'Unable to save employee.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="users-page">
            <div className="users-heading">
                <div>
                    <span className="users-eyebrow">COMPANY ADMINISTRATION</span>
                    <h1>User Management</h1>
                    <p>Create employee, client and partner accounts for your company.</p>
                </div>
                <div className="user-create-actions">
                    <button className="add-partner-button" onClick={openPartnerCreate}>
                        <FiUsers /> Add Partner
                    </button>
                    <button className="add-client-button" onClick={openClientCreate}>
                        <FiBriefcase /> Add Client
                    </button>
                    <button className="add-employee-button" onClick={openCreate}>
                        <FiPlus /> Add Employee
                    </button>
                </div>
            </div>

            {clientSuccess && <div className="client-created-message">{clientSuccess}</div>}
            {partnerSuccess && <div className="partner-created-message">{partnerSuccess}</div>}

            {loading ? <div className="users-message">Loading employees...</div>
                : error ? <div className="users-error">{error}</div>
                : employees.length === 0 ? <div className="users-message">No employees have been created yet.</div>
                : <div className="users-table-wrapper"><table className="users-table">
                    <thead><tr><th>Employee</th><th>Job Title</th><th>Email</th><th>Access</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>{employees.map((employee) => (
                        <tr key={employee.id}>
                            <td><strong>{employee.first_name} {employee.last_name}</strong></td>
                            <td>{employee.job_title || '—'}</td>
                            <td>{employee.email}</td>
                            <td>{Object.keys(employee.permissions || {}).length} modules</td>
                            <td><span className={`employee-status ${employee.is_active ? 'active' : 'inactive'}`}>{employee.is_active ? 'Active' : 'Inactive'}</span></td>
                            <td><button className="edit-employee-button" title="Edit employee access" onClick={() => openEdit(employee)}><FiEdit2 /></button></td>
                        </tr>
                    ))}</tbody>
                </table></div>}

            {showForm && <div className="employee-modal-overlay" onClick={() => !saving && setShowForm(false)}>
                <div className="employee-modal" onClick={(event) => event.stopPropagation()}>
                    <div className="employee-modal-header">
                        <div><h2>{editingEmployee ? 'Edit Employee Access' : 'Create Employee'}</h2><p>Employee belongs to your company and receives only selected permissions.</p></div>
                        <button className="employee-close-button" onClick={() => !saving && setShowForm(false)}><FiX /></button>
                    </div>
                    {formError && <div className="users-error form-error">{formError}</div>}

                    <form onSubmit={handleSubmit}>
                        {!editingEmployee && <div className="employee-form-grid">
                            <label>First Name *<input value={formData.first_name} onChange={(event) => setFormData({ ...formData, first_name: event.target.value })} required maxLength={100} /></label>
                            <label>Last Name *<input value={formData.last_name} onChange={(event) => setFormData({ ...formData, last_name: event.target.value })} required maxLength={100} /></label>
                            <label>Email *<input type="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} required /></label>
                            <label>Temporary Password *<input type="password" value={formData.password} onChange={(event) => setFormData({ ...formData, password: event.target.value })} required minLength={8} /></label>
                            <label>Phone<input value={formData.phone} onChange={(event) => setFormData({ ...formData, phone: event.target.value })} /></label>
                        </div>}

                        <label className="job-title-field">Job Title<input value={formData.job_title} onChange={(event) => setFormData({ ...formData, job_title: event.target.value })} placeholder="e.g. Sales Consultant" maxLength={120} /></label>

                        {editingEmployee && <label className="employee-active-toggle"><input type="checkbox" checked={formData.is_active} onChange={(event) => setFormData({ ...formData, is_active: event.target.checked })} /> Account active</label>}

                        <div className="permission-section">
                            <h3>Module Permissions</h3>
                            <p>Select the actions this employee can perform. Selecting an action automatically grants view access.</p>
                            <div className="permission-table-wrapper"><table className="permission-table">
                                <thead><tr><th>Module</th><th>View</th><th>Create</th><th>Update</th><th>Delete</th></tr></thead>
                                <tbody>{MODULES.map((module) => (
                                    <tr key={module.key}>
                                        <td>{module.label}</td>
                                        {['view', 'create', 'update', 'delete'].map((action) => <td key={action}>
                                            {module.actions.includes(action) && <input type="checkbox" checked={Boolean(formData.permissions[module.key]?.includes(action))} onChange={(event) => togglePermission(module.key, action, event.target.checked)} aria-label={`${module.label} ${action}`} />}
                                        </td>)}
                                    </tr>
                                ))}</tbody>
                            </table></div>
                        </div>

                        <div className="employee-form-actions">
                            <button type="button" className="cancel-employee-button" onClick={() => setShowForm(false)} disabled={saving}>Cancel</button>
                            <button type="submit" className="save-employee-button" disabled={saving}><FiUserCheck /> {saving ? 'Saving...' : editingEmployee ? 'Save Access' : 'Create Employee'}</button>
                        </div>
                    </form>
                </div>
            </div>}

            {showClientForm && <div className="employee-modal-overlay" onClick={() => !clientSaving && setShowClientForm(false)}>
                <div className="employee-modal client-modal" onClick={(event) => event.stopPropagation()}>
                    <div className="employee-modal-header">
                        <div>
                            <h2>Create Client Account</h2>
                            <p>The client will be linked to your company and the selected businesses.</p>
                        </div>
                        <button className="employee-close-button" onClick={() => !clientSaving && setShowClientForm(false)} aria-label="Close">
                            <FiX />
                        </button>
                    </div>

                    {clientFormError && <div className="users-error form-error">{clientFormError}</div>}

                    <form onSubmit={handleClientSubmit}>
                        <div className="employee-form-grid">
                            <label>First Name *<input value={clientForm.first_name} onChange={(event) => setClientForm({ ...clientForm, first_name: event.target.value })} required maxLength={100} /></label>
                            <label>Last Name *<input value={clientForm.last_name} onChange={(event) => setClientForm({ ...clientForm, last_name: event.target.value })} required maxLength={100} /></label>
                            <label>Email *<input type="email" value={clientForm.email} onChange={(event) => setClientForm({ ...clientForm, email: event.target.value })} required /></label>
                            <label>Temporary Password *<input type="password" value={clientForm.password} onChange={(event) => setClientForm({ ...clientForm, password: event.target.value })} required minLength={8} /></label>
                            <label>Phone<input value={clientForm.phone} onChange={(event) => setClientForm({ ...clientForm, phone: event.target.value })} /></label>
                        </div>

                        <div className="client-business-select-section">
                            <h3>Businesses *</h3>
                            <p>Select which business information this client can access in the portal.</p>
                            {clientBusinessesLoading ? (
                                <div className="client-business-select-message">Loading businesses...</div>
                            ) : clientBusinesses.length === 0 ? (
                                <div className="client-business-select-message">Create a business first, then return here to add its client account.</div>
                            ) : (
                                <div className="client-business-options">
                                    {clientBusinesses.map((business) => (
                                        <label className="client-business-option" key={business.id}>
                                            <input
                                                type="checkbox"
                                                checked={clientForm.businessIds.includes(business.id)}
                                                onChange={() => toggleClientBusiness(business.id)}
                                            />
                                            <span><strong>{business.name}</strong><small>{business.business_number || business.municipality || 'Business profile'}</small></span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="employee-form-actions">
                            <button type="button" className="cancel-employee-button" onClick={() => setShowClientForm(false)} disabled={clientSaving}>Cancel</button>
                            <button type="submit" className="save-employee-button" disabled={clientSaving || clientBusinessesLoading || clientBusinesses.length === 0}>
                                <FiUserCheck /> {clientSaving ? 'Creating...' : 'Create Client'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>}

            {showPartnerForm && <div className="employee-modal-overlay" onClick={() => !partnerSaving && setShowPartnerForm(false)}>
                <div className="employee-modal client-modal" onClick={(event) => event.stopPropagation()}>
                    <div className="employee-modal-header">
                        <div>
                            <h2>Create Partner Account</h2>
                            <p>The partner receives a referral code and access to referrals for your company.</p>
                        </div>
                        <button className="employee-close-button" onClick={() => !partnerSaving && setShowPartnerForm(false)} aria-label="Close">
                            <FiX />
                        </button>
                    </div>

                    {partnerFormError && <div className="users-error form-error">{partnerFormError}</div>}

                    <form onSubmit={handlePartnerSubmit}>
                        <div className="employee-form-grid">
                            <label>First Name *<input value={partnerForm.first_name} onChange={(event) => setPartnerForm({ ...partnerForm, first_name: event.target.value })} required maxLength={100} /></label>
                            <label>Last Name *<input value={partnerForm.last_name} onChange={(event) => setPartnerForm({ ...partnerForm, last_name: event.target.value })} required maxLength={100} /></label>
                            <label>Email *<input type="email" value={partnerForm.email} onChange={(event) => setPartnerForm({ ...partnerForm, email: event.target.value })} required /></label>
                            <label>Temporary Password *<input type="password" value={partnerForm.password} onChange={(event) => setPartnerForm({ ...partnerForm, password: event.target.value })} required minLength={8} /></label>
                            <label>Phone<input value={partnerForm.phone} onChange={(event) => setPartnerForm({ ...partnerForm, phone: event.target.value })} /></label>
                        </div>

                        <div className="client-business-select-section">
                            <h3>Businesses *</h3>
                            <p>Select businesses this partner is authorized to associate with referrals.</p>
                            {clientBusinessesLoading ? (
                                <div className="client-business-select-message">Loading businesses...</div>
                            ) : clientBusinesses.length === 0 ? (
                                <div className="client-business-select-message">Create a business first, then return here to add its partner account.</div>
                            ) : (
                                <div className="client-business-options">
                                    {clientBusinesses.map((business) => (
                                        <label className="client-business-option" key={business.id}>
                                            <input
                                                type="checkbox"
                                                checked={partnerForm.businessIds.includes(business.id)}
                                                onChange={() => togglePartnerBusiness(business.id)}
                                            />
                                            <span><strong>{business.name}</strong><small>{business.business_number || business.municipality || 'Business profile'}</small></span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="employee-form-actions">
                            <button type="button" className="cancel-employee-button" onClick={() => setShowPartnerForm(false)} disabled={partnerSaving}>Cancel</button>
                            <button type="submit" className="save-employee-button" disabled={partnerSaving || clientBusinessesLoading || clientBusinesses.length === 0}>
                                <FiUserCheck /> {partnerSaving ? 'Creating...' : 'Create Partner'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>}
        </div>
    );
};

export default UserManagement;
