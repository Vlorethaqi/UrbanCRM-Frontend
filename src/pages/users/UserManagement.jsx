import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiUserCheck, FiX } from 'react-icons/fi';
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

const UserManagement = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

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
                    <p>Create employees and assign access to CRM modules.</p>
                </div>
                <button className="add-employee-button" onClick={openCreate}>
                    <FiPlus /> Add Employee
                </button>
            </div>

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
        </div>
    );
};

export default UserManagement;
