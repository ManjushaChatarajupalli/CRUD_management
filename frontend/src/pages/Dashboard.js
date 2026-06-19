import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';

const STATUS_COLORS = { active: '#10b981', completed: '#6366f1', pending: '#f59e0b' };
const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-left">
      <p className="stat-label">{label}</p>
      <h2 className="stat-value">{value}</h2>
      {sub && <p className="stat-sub">{sub}</p>}
    </div>
    <div className="stat-icon-wrap">{icon}</div>
  </div>
);

const Dashboard = () => {
  const { analytics, fetchAnalytics, fetchRecords, records, loading } = useApp();

  useEffect(() => {
    fetchAnalytics();
    fetchRecords({ limit: 5 });
  }, []);

  const summary = analytics?.summary;
  const monthlyData = analytics?.monthly_trend?.map(m => ({ month: m.month, Records: parseInt(m.count) })) || [];
  const statusData = analytics?.by_status?.map(s => ({ name: s.status, value: parseInt(s.count), fill: STATUS_COLORS[s.status] })) || [];
  const categoryData = analytics?.by_category?.map(c => ({ name: c.category, value: parseInt(c.count), fill: c.color })) || [];

  return (
    <div className="page dashboard-page">
      {/* Summary Cards */}
      <div className="stats-grid">
        <StatCard icon="📦" label="Total Records" value={summary?.total ?? '—'} color="total" sub="All time" />
        <StatCard icon="🟢" label="Active" value={summary?.active ?? '—'} color="active" sub="In progress" />
        <StatCard icon="✅" label="Completed" value={summary?.completed ?? '—'} color="completed" sub="Finished" />
        <StatCard icon="⏳" label="Pending" value={summary?.pending ?? '—'} color="pending" sub="Awaiting" />
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        <div className="chart-card">
          <h3 className="chart-title">Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="Records" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name }) => name}>
                {categoryData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Records */}
      <div className="section-card">
        <div className="section-header">
          <h3>Recent Records</h3>
          <Link to="/records" className="btn-link">View all →</Link>
        </div>
        {loading ? (
          <div className="loading-rows"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>Name</th><th>Status</th><th>Category</th><th>Priority</th><th>Date</th></tr>
              </thead>
              <tbody>
                {records.slice(0, 5).map((r, i) => (
                  <tr key={r.id}>
                    <td className="text-muted">{r.id}</td>
                    <td><strong>{r.name}</strong></td>
                    <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                    <td>
                      {r.category_name
                        ? <span className="cat-pill" style={{ background: r.category_color + '22', color: r.category_color }}>{r.category_name}</span>
                        : <span className="text-muted">—</span>}
                    </td>
                    <td><span className={`badge-priority priority-${r.priority}`}>{r.priority}</span></td>
                    <td className="text-muted">{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
