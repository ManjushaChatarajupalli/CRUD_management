import React, { useState } from 'react';

const DeleteConfirm = ({ record, onConfirm, onCancel }) => {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    try { await onConfirm(); } finally { setDeleting(false); }
  };

  return (
    <div className="modal-overlay">
      <div className="modal modal-sm">
        <div className="modal-header danger">
          <h2>🗑️ Delete Record</h2>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body">
          <div className="delete-icon">⚠️</div>
          <p className="delete-msg">
            Are you sure you want to delete <strong>"{record.name}"</strong>?
          </p>
          <p className="text-muted delete-sub">This action cannot be undone.</p>
        </div>
        <div className="modal-footer">
          <button className="btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={handleConfirm} disabled={deleting}>
            {deleting ? <span className="btn-spinner" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirm;
