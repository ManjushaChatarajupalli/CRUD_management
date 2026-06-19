import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import RecordModal from '../components/RecordModal';
import DeleteConfirm from '../components/DeleteConfirm';

const Records = () => {
  const {
    records, categories, pagination, loading, error,
    filters, setFilters, fetchRecords, fetchCategories,
    createRecord, updateRecord, deleteRecord,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchRecords({ page: currentPage }); }, [filters, currentPage]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters(f => ({ ...f, search: searchInput }));
      setCurrentPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleFilter = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setCurrentPage(1);
  };

  const handleCreate = async (data) => {
    await createRecord(data);
    setModalOpen(false);
    fetchRecords({ page: currentPage });
  };

  const handleUpdate = async (data) => {
    await updateRecord(editRecord.id, data);
    setEditRecord(null);
    setModalOpen(false);
    fetchRecords({ page: currentPage });
  };

  const handleDelete = async () => {
    await deleteRecord(deleteTarget.id);
    setDeleteTarget(null);
    fetchRecords({ page: currentPage });
  };

  const openEdit = (record) => { setEditRecord(record); setModalOpen(true); };
  const openCreate = () => { setEditRecord(null); setModalOpen(true); };

  const clearFilters = () => {
    setSearchInput('');
    setFilters({ search: '', status: '', category_id: '', priority: '' });
    setCurrentPage(1);
  };

  const hasFilters = searchInput || filters.status || filters.category_id || filters.priority;

  return (
    <div className="page records-page">
      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search by name or ID..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
          {searchInput && (
            <button className="clear-btn" onClick={() => setSearchInput('')}>✕</button>
          )}
        </div>

        <div className="filters-wrap">
          <select value={filters.status} onChange={e => handleFilter('status', e.target.value)} className="filter-select">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>

          <select value={filters.category_id} onChange={e => handleFilter('category_id', e.target.value)} className="filter-select">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select value={filters.priority} onChange={e => handleFilter('priority', e.target.value)} className="filter-select">
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {hasFilters && (
            <button className="btn-ghost" onClick={clearFilters}>Clear</button>
          )}
        </div>

        <button className="btn-primary" onClick={openCreate}>+ Add Record</button>
      </div>

      {/* Results info */}
      <div className="results-bar">
        <span className="results-count">
          {loading ? 'Loading...' : `${pagination.total} record${pagination.total !== 1 ? 's' : ''} found`}
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Table */}
      <div className="section-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Status</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Assigned To</th>
                <th>Due Date</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 9 }).map((_, j) => (
                      <td key={j}><div className="skeleton skeleton-sm" /></td>
                    ))}
                  </tr>
                ))
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={9} className="empty-state">
                    <div>
                      <div className="empty-icon">📭</div>
                      <p>No records found</p>
                      {hasFilters && <p className="text-muted">Try clearing your filters</p>}
                    </div>
                  </td>
                </tr>
              ) : (
                records.map(r => (
                  <tr key={r.id}>
                    <td className="text-muted td-id">#{r.id}</td>
                    <td>
                      <div className="record-name">{r.name}</div>
                      {r.description && <div className="record-desc">{r.description.slice(0, 50)}{r.description.length > 50 ? '…' : ''}</div>}
                    </td>
                    <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                    <td>
                      {r.category_name
                        ? <span className="cat-pill" style={{ background: r.category_color + '22', color: r.category_color }}>{r.category_name}</span>
                        : <span className="text-muted">—</span>}
                    </td>
                    <td><span className={`badge-priority priority-${r.priority}`}>{r.priority}</span></td>
                    <td className="text-muted">{r.assigned_to || '—'}</td>
                    <td className="text-muted">{r.due_date ? new Date(r.due_date).toLocaleDateString() : '—'}</td>
                    <td className="text-muted">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-action btn-edit" onClick={() => openEdit(r)} title="Edit">✏️</button>
                        <button className="btn-action btn-delete" onClick={() => setDeleteTarget(r)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="pagination">
            <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>‹ Prev</button>
            <div className="page-numbers">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-btn ${p === currentPage ? 'active' : ''}`}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </button>
              ))}
            </div>
            <button className="page-btn" disabled={currentPage === pagination.pages} onClick={() => setCurrentPage(p => p + 1)}>Next ›</button>
            <span className="page-info">Page {currentPage} of {pagination.pages}</span>
          </div>
        )}
      </div>

      {/* Modals */}
      {modalOpen && (
        <RecordModal
          record={editRecord}
          categories={categories}
          onSave={editRecord ? handleUpdate : handleCreate}
          onClose={() => { setModalOpen(false); setEditRecord(null); }}
        />
      )}

      {deleteTarget && (
        <DeleteConfirm
          record={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default Records;
