import React, { useState, useEffect } from 'react';

const EMPTY = { name: '', description: '', status: 'pending', category_id: '', priority: 'medium', assigned_to: '', due_date: '' };

const RecordModal = ({ record, categories, onSave, onClose }) => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (record) {
      setForm({
        name: record.name || '',
        description: record.description || '',
        status: record.status || 'pending',
        category_id: record.category_id || '',
        priority: record.priority || 'medium',
        assigned_to: record.assigned_to || '',
        due_date: record.due_date ? record.due_date.split('T')[0] : '',
      });
    } else {
      setForm(EMPTY);
    }
  }, [record]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    else if (form.name.length > 150) errs.name = 'Max 150 characters';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(e => ({ ...e, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        category_id: form.category_id ? parseInt(form.category_id) : null,
        due_date: form.due_date || null,
      };
      await onSave(payload);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const mapped = {};
        apiErrors.forEach(e => { mapped[e.field] = e.message; });
        setErrors(mapped);
      } else {
        setErrors({ general: err.response?.data?.message || 'Save failed.' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{record ? '✏️ Edit Record' : '➕ New Record'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {errors.general && <div className="alert alert-error">{errors.general}</div>}

          <div className="form-row">
            <div className="form-group full">
              <label>Name <span className="required">*</span></label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Record name" className={errors.name ? 'error' : ''} />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Optional description..." rows={3} />
            </div>
          </div>

          <div className="form-row two-col">
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-row two-col">
            <div className="form-group">
              <label>Category</label>
              <select name="category_id" value={form.category_id} onChange={handleChange}>
                <option value="">None</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Assigned To</label>
              <input name="assigned_to" value={form.assigned_to} onChange={handleChange} placeholder="Person name" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group half">
              <label>Due Date</label>
              <input name="due_date" type="date" value={form.due_date} onChange={handleChange} />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <span className="btn-spinner" /> : record ? 'Save Changes' : 'Create Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecordModal;
