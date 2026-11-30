import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, Trash2, Loader2, Briefcase } from 'lucide-react';

const JOB_TYPES = ['Full-Time', 'Internship', 'Part-Time', 'Contract'];
const STATUSES = ['Interested', 'Applied', 'Online Assessment', 'Technical Interview', 'HR Interview', 'Selected', 'Rejected', 'On Hold'];

const statusColor = {
  Interested: 'bg-gray-100 text-gray-600', Applied: 'bg-blue-100 text-blue-700',
  'Online Assessment': 'bg-purple-100 text-purple-700', 'Technical Interview': 'bg-indigo-100 text-indigo-700',
  'HR Interview': 'bg-violet-100 text-violet-700', Selected: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700', 'On Hold': 'bg-amber-100 text-amber-700',
};

const emptyForm = { companyName: '', jobRole: '', jobType: 'Full-Time', applicationDate: '', applicationDeadline: '', package: '', status: 'Applied', notes: '' };

const PlacementTracker = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchApps = async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/applications', { params });
      setApps(res.data.data);
    } catch { toast.error('Failed to load applications'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchApps(); }, [filterStatus]);

  const openAdd = () => { setForm({ ...emptyForm, applicationDate: new Date().toISOString().slice(0, 10) }); setEditing(null); setModal(true); };
  const openEdit = (a) => {
    setForm({ companyName: a.companyName, jobRole: a.jobRole, jobType: a.jobType, applicationDate: a.applicationDate ? a.applicationDate.slice(0, 10) : '', applicationDeadline: a.applicationDeadline ? a.applicationDeadline.slice(0, 10) : '', package: a.package, status: a.status, notes: a.notes });
    setEditing(a._id); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.companyName || !form.jobRole) { toast.error('Company name and job role are required'); return; }
    setSaving(true);
    try {
      if (editing) { await api.put(`/applications/${editing}`, form); toast.success('Application updated!'); }
      else { await api.post('/applications', form); toast.success('Application added!'); }
      setModal(false); fetchApps();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this application?')) return;
    try { await api.delete(`/applications/${id}`); toast.success('Deleted'); fetchApps(); }
    catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

  const stats = {
    total: apps.length,
    active: apps.filter(a => !['Selected', 'Rejected'].includes(a.status)).length,
    interviews: apps.filter(a => ['Technical Interview', 'HR Interview'].includes(a.status)).length,
    selected: apps.filter(a => a.status === 'Selected').length,
    rejected: apps.filter(a => a.status === 'Rejected').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placement Tracker</h1>
          <p className="text-sm text-gray-500">{apps.length} applications</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus className="w-4 h-4" /> Add Application</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'text-indigo-600' },
          { label: 'Active', value: stats.active, color: 'text-blue-600' },
          { label: 'Interviews', value: stats.interviews, color: 'text-violet-600' },
          { label: 'Selected', value: stats.selected, color: 'text-green-600' },
          { label: 'Rejected', value: stats.rejected, color: 'text-red-600' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="card p-4 flex gap-3 flex-wrap">
        <select className="input-field max-w-xs" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        {filterStatus && <button className="btn-secondary" onClick={() => setFilterStatus('')}>Clear</button>}
      </div>

      {apps.length === 0 ? (
        <div className="card text-center py-16">
          <Briefcase className="w-16 h-16 mx-auto text-gray-200 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">No applications yet</h3>
          <button className="btn-primary mt-4" onClick={openAdd}>+ Add Your First Application</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {apps.map(app => (
            <div key={app._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                    {app.companyName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{app.companyName}</h3>
                    <p className="text-sm text-gray-500">{app.jobRole}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(app)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(app._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                <span className={`badge text-xs ${statusColor[app.status]}`}>{app.status}</span>
                <span className="badge bg-gray-100 text-gray-600 text-xs">{app.jobType}</span>
                {app.package && <span className="badge bg-indigo-50 text-indigo-700 text-xs">₹ {app.package}</span>}
              </div>

              <div className="flex justify-between text-xs text-gray-400">
                {app.applicationDate && <span>Applied: {new Date(app.applicationDate).toLocaleDateString('en-IN')}</span>}
                {app.applicationDeadline && <span>Deadline: {new Date(app.applicationDeadline).toLocaleDateString('en-IN')}</span>}
              </div>

              {app.notes && <p className="text-xs text-gray-400 mt-2 line-clamp-2">{app.notes}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Application' : 'Add Application'}</h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                  <input className="input-field" value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="Google, TCS, Infosys..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job Role *</label>
                  <input className="input-field" value={form.jobRole} onChange={e => setForm({ ...form, jobRole: e.target.value })} placeholder="SDE, Analyst..." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                  <select className="input-field" value={form.jobType} onChange={e => setForm({ ...form, jobType: e.target.value })}>
                    {JOB_TYPES.map(j => <option key={j}>{j}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select className="input-field" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Applied Date</label>
                  <input type="date" className="input-field" value={form.applicationDate} onChange={e => setForm({ ...form, applicationDate: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                  <input type="date" className="input-field" value={form.applicationDeadline} onChange={e => setForm({ ...form, applicationDeadline: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Package / CTC (optional)</label>
                <input className="input-field" value={form.package} onChange={e => setForm({ ...form, package: e.target.value })} placeholder="e.g. 12 LPA" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea className="input-field resize-none" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlacementTracker;
