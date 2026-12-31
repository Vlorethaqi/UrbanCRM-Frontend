import { useEffect, useState } from 'react';
import { FiEdit2, FiExternalLink, FiPlus, FiX } from 'react-icons/fi';
import api from '../../services/api';
import './CompanyManagement.css';

const emptyForm = {
    name: '',
    email: '',
    phone: '',
    address: '',
    admin: {
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: ''
    }
};

const CompanyManagement = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingCompany, setEditingCompany] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchCompanies = async () => {
        try {
            const response = await api.get('/api/companies');
            setCompanies(response.data.data || []);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load companies.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCompanies(); }, []);

    const openCreate = () => {
        setEditingCompany(null);
        setFormData(emptyForm);
        setFormError('');
        setSuccess('');
        setShowForm(true);
    };

    const openEdit = (company) => {
        setEditingCompany(company);
        setFormData({
            ...emptyForm,
            name: company.name || '',
            email: company.email || '',
            phone: company.phone || '',
            address: company.address || ''
        });
        setFormError('');
        setSuccess('');
        setShowForm(true);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setFormError('');

        try {
            if (editingCompany) {
                await api.put(`/api/companies/${editingCompany.id}`, {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    address: formData.address
                });
                setSuccess('Company details updated.');
            } else {
                const response = await api.post('/api/companies', {
                    ...formData,
                    email: formData.email.trim().toLowerCase(),
                    admin: {
                        ...formData.admin,
                        email: formData.admin.email.trim().toLowerCase()
                    }
                });
                setSuccess(`Company and ADMIN account for ${response.data.data.administrator.email} created.`);
            }

            await fetchCompanies();
            setShowForm(false);
        } catch (err) {
            setFormError(err.response?.data?.message || 'Unable to save company.');
        } finally {
            setSaving(false);
        }
    };

    const openWorkspace = (companyId) => {
        localStorage.setItem('urbancrm_active_company_id', String(companyId));
        window.location.href = '/dashboard';
    };

    return (
        <div className="companies-page">
            <div className="companies-heading">
                <div>
                    <span className="companies-eyebrow">PLATFORM ADMINISTRATION</span>
                    <h1>Companies</h1>
                    <p>Create and manage separate company workspaces on UrbanCRM.</p>
                </div>
                <button type="button" className="add-company-button" onClick={openCreate}>
                    <FiPlus /> Add Company
                </button>
            </div>

            {success && <div className="company-success">{success}</div>}

            {loading ? <div className="companies-message">Loading companies...</div>
                : error ? <div className="companies-error">{error}</div>
                : companies.length === 0 ? <div className="companies-message">No companies have been registered yet.</div>
                : <div className="company-cards">
                    {companies.map((company) => (
                        <article className="company-card" key={company.id}>
                            <div className="company-card-heading">
                                <div className="company-avatar">{company.name?.charAt(0)?.toUpperCase() || 'C'}</div>
                                <div className="company-card-title">
                                    <h2>{company.name}</h2>
                                    <span>Company ID: {company.id}</span>
                                </div>
                                <button type="button" className="edit-company-button" onClick={() => openEdit(company)} title="Edit company details">
                                    <FiEdit2 />
                                </button>
                            </div>

                            <div className="company-card-details">
                                {company.email && <span>{company.email}</span>}
                                {company.phone && <span>{company.phone}</span>}
                                {company.address && <span>{company.address}</span>}
                            </div>

                            <button type="button" className="open-company-button" onClick={() => openWorkspace(company.id)}>
                                <FiExternalLink /> Open workspace
                            </button>
                        </article>
                    ))}
                </div>}

            {showForm && <div className="company-modal-overlay" onClick={() => !saving && setShowForm(false)}>
                <div className="company-modal" onClick={(event) => event.stopPropagation()}>
                    <div className="company-modal-heading">
                        <div>
                            <h2>{editingCompany ? 'Edit Company' : 'Create Company Workspace'}</h2>
                            <p>{editingCompany ? 'Update the company profile.' : 'A separate workspace and its first ADMIN account will be created together.'}</p>
                        </div>
                        <button type="button" className="company-close-button" onClick={() => !saving && setShowForm(false)} aria-label="Close">
                            <FiX />
                        </button>
                    </div>

                    {formError && <div className="companies-error company-form-error">{formError}</div>}

                    <form onSubmit={handleSubmit}>
                        <h3>Company Details</h3>
                        <div className="company-form-grid">
                            <label>Company Name *<input value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} required maxLength={150} /></label>
                            <label>Company Email<input type="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} /></label>
                            <label>Phone<input value={formData.phone} onChange={(event) => setFormData({ ...formData, phone: event.target.value })} /></label>
                            <label>Address<input value={formData.address} onChange={(event) => setFormData({ ...formData, address: event.target.value })} /></label>
                        </div>

                        {!editingCompany && <>
                            <h3 className="initial-admin-heading">First Company Administrator</h3>
                            <div className="company-form-grid">
                                <label>First Name *<input value={formData.admin.first_name} onChange={(event) => setFormData({ ...formData, admin: { ...formData.admin, first_name: event.target.value } })} required maxLength={100} /></label>
                                <label>Last Name *<input value={formData.admin.last_name} onChange={(event) => setFormData({ ...formData, admin: { ...formData.admin, last_name: event.target.value } })} required maxLength={100} /></label>
                                <label>Admin Email *<input type="email" value={formData.admin.email} onChange={(event) => setFormData({ ...formData, admin: { ...formData.admin, email: event.target.value } })} required /></label>
                                <label>Temporary Password *<input type="password" value={formData.admin.password} onChange={(event) => setFormData({ ...formData, admin: { ...formData.admin, password: event.target.value } })} required minLength={8} /></label>
                                <label>Admin Phone<input value={formData.admin.phone} onChange={(event) => setFormData({ ...formData, admin: { ...formData.admin, phone: event.target.value } })} /></label>
                            </div>
                        </>}

                        <div className="company-form-actions">
                            <button type="button" className="cancel-company-button" onClick={() => setShowForm(false)} disabled={saving}>Cancel</button>
                            <button type="submit" className="add-company-button" disabled={saving}>{saving ? 'Saving...' : editingCompany ? 'Save Changes' : 'Create Company'}</button>
                        </div>
                    </form>
                </div>
            </div>}
        </div>
    );
};

export default CompanyManagement;
