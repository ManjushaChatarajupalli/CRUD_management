import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899'];
const STATUS_COLORS = { active: '#10b981', completed: '#6366f1', pending: '#f59e0b' };
const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

const ChartCard = ({ title, children, span }) => (
  <div className={`chart-card ${span ? 'chart-span' : ''}`}>
    <h3 className="chart-title">{title}</h3>
    {children}
  </div>
);

const Analytics = () => {
  const { analytics, fetchAnalytics } = useApp();

  useEffect(() => { fetchAnalytics(); }, []);

  if (!analytics) {
    return (
      <div className="page">
        <div className="loading-screen"><div className="spinner" /><p>Loading analytics...</p></div>
      </div>
    );
  }

  const { summary, by_category, by_status, monthly_trend, by_priority } = analytics;

  const statusData = by_status.map(s => ({
    name: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    value: parseInt(s.count),
    fill: STATUS_COLORS[s.status],
  }));

  const categoryData = by_category.map((c, i) => ({
    name: c.category,
    value: parseInt(c.count),
    fill: c.color || COLORS[i % COLORS.length],
  }));

  const monthlyData = monthly_trend.map(m => ({
    month: m.month,
    Records: parseInt(m.count),
  }));

  const priorityData = by_priority.map(p => ({
    name: p.priority.charAt(0).toUpperCase() + p.priority.slice(1),
    value: parseInt(p.count),
    fill: PRIORITY_COLORS[p.priority],
  }));

  const completionRate = summary.total > 0
    ? ((parseInt(summary.completed) / parseInt(summary.total)) * 100).toFixed(1)
    : 0;

  return (
    <div className="page analytics-page">
      {/* KPI Row */}
      <div className="kpi-row">
        <div className="kpi-card">
          <span className="kpi-icon">📦</span>
          <div>
            <p className="kpi-label">Total Records</p>
            <h2 className="kpi-value">{summary.total}</h2>
          </div>
        </div>
        <div className="kpi-card kpi-green">
          <span className="kpi-icon">✅</span>
          <div>
            <p className="kpi-label">Completion Rate</p>
            <h2 className="kpi-value">{completionRate}%</h2>
          </div>
        </div>
        <div className="kpi-card kpi-blue">
          <span className="kpi-icon">🟢</span>
          <div>
            <p className="kpi-label">Active Records</p>
            <h2 className="kpi-value">{summary.active}</h2>
          </div>
        </div>
        <div className="kpi-card kpi-yellow">
          <span className="kpi-icon">⏳</span>
          <div>
            <p className="kpi-label">Pending Records</p>
            <h2 className="kpi-value">{summary.pending}</h2>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="analytics-grid">
        {/* Monthly Trend - Full Width */}
        <ChartCard title="📅 Monthly Record Creation Trend" span>
          {monthlyData.length === 0 ? (
            <p className="chart-empty">No data available for the last 6 months.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="Records"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ fill: '#6366f1', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Status Distribution */}
        <ChartCard title="🔵 Status Distribution">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          {/* Summary under pie */}
          <div className="pie-summary">
            {statusData.map(s => (
              <div key={s.name} className="pie-summary-item">
                <span className="dot" style={{ background: s.fill }} />
                <span>{s.name}</span>
                <strong>{s.value}</strong>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Category Distribution */}
        <ChartCard title="🗂️ Category Distribution">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={90} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 12 }}>
                {categoryData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Priority Distribution */}
        <ChartCard title="🚦 Priority Distribution" span>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 13 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} label={{ position: 'top', fontSize: 13 }}>
                {priorityData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

export default Analytics;
