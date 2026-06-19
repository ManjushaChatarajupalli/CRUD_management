import React, { createContext, useContext, useState, useCallback } from 'react';
import { recordsAPI, dashboardAPI } from '../utils/api';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [records, setRecords] = useState([]);
  const [categories, setCategories] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', category_id: '', priority: '' });
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchRecords = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const merged = { ...filters, ...params, limit: pagination.limit };
      // Remove empty values
      const clean = Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== ''));
      const res = await recordsAPI.getAll(clean);
      setRecords(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      setError('Failed to load records.');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await dashboardAPI.getAnalytics();
      setAnalytics(res.data.data);
    } catch { /* silent */ }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await dashboardAPI.getCategories();
      setCategories(res.data.data);
    } catch { /* silent */ }
  }, []);

  const createRecord = async (data) => {
    const res = await recordsAPI.create(data);
    showToast('Record created successfully!');
    return res.data.data;
  };

  const updateRecord = async (id, data) => {
    const res = await recordsAPI.update(id, data);
    showToast('Record updated successfully!');
    return res.data.data;
  };

  const deleteRecord = async (id) => {
    await recordsAPI.delete(id);
    showToast('Record deleted.', 'info');
  };

  return (
    <AppContext.Provider value={{
      records, categories, analytics, pagination, loading, error, filters,
      setFilters, toast, showToast,
      fetchRecords, fetchAnalytics, fetchCategories,
      createRecord, updateRecord, deleteRecord,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
