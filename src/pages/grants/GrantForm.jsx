import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import './GrantForm.css';

const emptyForm = {
    title: '', funding_institution: '', description: '', eligibility_criteria: '',
    min_amount: '', max_amount: '', eligible_sectors: '', open_date: '', deadline: '', status: 'UPCOMING'
};

const GrantForm = ({ grant, onClose, onSubmit, loading, error }) => {
    const [formData, setFormData] = useState(emptyForm);
    const isEditing = Boolean(grant);

    useEffect(() => {
        setFormData(grant ? {
            title: grant.title || '',
            funding_institution: grant.funding_institution || '',
            description: grant.description || '',
            eligibility_criteria: grant.eligibility_criteria || '',
            min_amount: grant.min_amount ?? '',
            max_amount: grant.max_amount ?? '',
            eligible_sectors: Array.isArray(grant.eligible_sectors) ? grant.eligible_sectors.join(', ') : '',
            open_date: grant.open_date || '',
            deadline: grant.deadline || '',
            status: grant.status || 'UPCOMING'
        } : emptyForm);
    }, [grant]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit({
            ...formData,
            min_amount: formData.min_amount === '' ? null : Number(formData.min_amount),
            max_amount: formData.max_amount === '' ? null : Number(formData.max_amount),
            eligible_sectors: formData.eligible_sectors
                ? formData.eligible_sectors.split(',').map((sector) => sector.trim()).filter(Boolean)
                : [],
            open_date: formData.open_date || null,
            deadline: formData.deadline || null
        });
    };

    return <div className="grant-modal-overlay" onClick={onClose}>
        <div className="grant-modal" onClick={(event) => event.stopPropagation()}>
            <div className="grant-modal-header"><div><h2>{isEditing ? 'Edit Grant' : 'Add Grant'}</h2><p>{isEditing ? 'Update grant information.' : 'Enter the funding opportunity details.'}</p></div>
                <button type="button" className="grant-close-button" onClick={onClose} disabled={loading}><FiX /></button>
            </div>
            {error && <div className="grant-form-error">{error}</div>}
            <form onSubmit={handleSubmit}>
                <div className="grant-form-grid">
                    <label className="grant-form-group full-width">Grant Title *<input name="title" value={formData.title} onChange={handleChange} required maxLength={200} /></label>
                    <label className="grant-form-group">Funding Institution *<input name="funding_institution" value={formData.funding_institution} onChange={handleChange} required maxLength={200} /></label>
                    <label className="grant-form-group">Status<select name="status" value={formData.status} onChange={handleChange}><option value="UPCOMING">Upcoming</option><option value="OPEN">Open</option><option value="CLOSED">Closed</option></select></label>
                    <label className="grant-form-group">Minimum Amount<input name="min_amount" type="number" min="0" step="0.01" value={formData.min_amount} onChange={handleChange} /></label>
                    <label className="grant-form-group">Maximum Amount<input name="max_amount" type="number" min="0" step="0.01" value={formData.max_amount} onChange={handleChange} /></label>
                    <label className="grant-form-group">Open Date<input name="open_date" type="date" value={formData.open_date} onChange={handleChange} /></label>
                    <label className="grant-form-group">Deadline<input name="deadline" type="date" value={formData.deadline} onChange={handleChange} /></label>
                    <label className="grant-form-group full-width">Eligible Sectors <small>Separate sectors with commas.</small><input name="eligible_sectors" value={formData.eligible_sectors} onChange={handleChange} placeholder="Agriculture, Technology" /></label>
                    <label className="grant-form-group full-width">Eligibility Criteria<textarea name="eligibility_criteria" value={formData.eligibility_criteria} onChange={handleChange} rows="3" /></label>
                    <label className="grant-form-group full-width">Description<textarea name="description" value={formData.description} onChange={handleChange} rows="3" /></label>
                </div>
                <div className="grant-form-actions"><button type="button" className="cancel-grant-button" onClick={onClose} disabled={loading}>Cancel</button><button type="submit" className="save-grant-button" disabled={loading}>{loading ? 'Saving...' : isEditing ? 'Update Grant' : 'Save Grant'}</button></div>
            </form>
        </div>
    </div>;
};

export default GrantForm;
