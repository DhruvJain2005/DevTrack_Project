import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar
} from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

const Analytics = () => {
  const [dashboard, setDashboard] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/analytics/dashboard'), api.get('/analytics/progress')])
      .then(([d, p]) => { setDashboard(d.data.data); setProgress(p.data.data); })
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

  const dsaData = [
    { name: 'Easy', value: dashboard?.dsa?.easy || 0, fill: '#10b981' },
    { name: 'Medium', value: dashboard?.dsa?.medium || 0, fill: '#f59e0b' },
    { name: 'Hard', value: dashboard?.dsa?.hard || 0, fill: '#ef4444' },
  ];

  const taskData = Object.entries(progress?.taskCategories || {}).map(([k, v]) => ({ name: k, value: v }));
  const appData = Object.entries(progress?.appStatuses || {}).map(([k, v]) => ({ name: k, value: v }));
  const driveData = Object.entries(progress?.driveStatuses || {}).map(([k, v]) => ({ name: k, value: v }));

  const learningData = (progress?.learningGoals || []).map(g => ({
    name: g.name.length > 15 ? g.name.slice(0, 15) + '...' : g.name,
    progress: g.progress,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
        <p className="text-sm text-gray-500">Your productivity overview</p>
      </div>

      {/* Top summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Tasks', value: dashboard?.tasks?.total || 0, color: 'bg-indigo-500' },
          { label: 'Completed Tasks', value: dashboard?.tasks?.completed || 0, color: 'bg-green-500' },
          { label: 'DSA Problems', value: dashboard?.dsa?.total || 0, color: 'bg-blue-500' },
          { label: 'Applications', value: dashboard?.applications?.total || 0, color: 'bg-violet-500' },
          { label: 'Learning Goals', value: dashboard?.learning?.total || 0, color: 'bg-amber-500' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <div className={`w-10 h-1.5 rounded-full mx-auto mb-2 ${s.color}`} />
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DSA Distribution */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">DSA Difficulty Distribution</h3>
          {dashboard?.dsa?.total === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No problems logged yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={dsaData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {dsaData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Task by Category */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Tasks by Category</h3>
          {taskData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No tasks yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={taskData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Tasks" radius={[4, 4, 0, 0]}>
                  {taskData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Application Status */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Application Status Breakdown</h3>
          {appData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No applications yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={appData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={3}>
                  {appData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Learning Progress */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Learning Goal Progress</h3>
          {learningData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No learning goals yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={learningData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="progress" name="Progress %" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Drive analytics */}
      {driveData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Company Drive Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {driveData.map((d, i) => (
              <div key={d.name} className="text-center p-4 rounded-xl bg-gray-50">
                <p className="text-2xl font-bold" style={{ color: COLORS[i % COLORS.length] }}>{d.value}</p>
                <p className="text-sm text-gray-500">{d.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Key Metrics Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-indigo-50">
            <p className="text-sm font-medium text-indigo-700">Task Completion Rate</p>
            <p className="text-3xl font-bold text-indigo-600 mt-1">
              {dashboard?.tasks?.total > 0 ? Math.round((dashboard.tasks.completed / dashboard.tasks.total) * 100) : 0}%
            </p>
          </div>
          <div className="p-4 rounded-xl bg-violet-50">
            <p className="text-sm font-medium text-violet-700">Avg. Learning Progress</p>
            <p className="text-3xl font-bold text-violet-600 mt-1">{dashboard?.learning?.avgProgress || 0}%</p>
          </div>
          <div className="p-4 rounded-xl bg-green-50">
            <p className="text-sm font-medium text-green-700">Placement Success</p>
            <p className="text-3xl font-bold text-green-600 mt-1">
              {dashboard?.applications?.total > 0 ? Math.round((dashboard.applications.selected / dashboard.applications.total) * 100) : 0}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
