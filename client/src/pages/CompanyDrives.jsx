import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, Trash2, ExternalLink, Loader2, Building2 } from 'lucide-react';

const STATUSES = ['Scheduled', 'Rescheduled', 'Cancelled', 'Completed'];
const statusColor = {
  Scheduled: 'bg-blue-100 text-blue-700', Rescheduled: 'bg-amber-100 text-amber-700',
  Cancelled: 'bg-red-100 text-red-700', Completed: 'bg-green-100 text-green-700',
};

const emptyForm = { companyName: '', jobRole: '', driveDate: '', description: '', eligibilityCriteria: '', package: '', noticeLink: '', status: 'Scheduled', notes: '' };

const CompanyDrives = () => {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchDrives = async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/drives', { params });
      setDrives(res.data.data);
    } catch { toast.error('Failed to load company drives'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDrives(); }, [filterStatus]);

  const openAdd = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (d) => {
    setForm({ companyName: d.companyName, jobRole: d.jobRole, driveDate: d.driveDate ? d.driveDate.slice(0, 10) : '', description: d.description, eligibilityCriteria: d.eligibilityCriteria, package: d.package, noticeLink: d.noticeLink, status: d.status, notes: d.notes });
    setEditing(d._id); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.companyName || !form.jobRole || !form.driveDate) { toast.error('Company, role, and date are required'); return; }
    setSaving(true);
    try {
      if (editing) { await api.put(`/drives/${editing}`, form); toast.success('Drive updated!'); }
      else { await api.post('/drives', form); toast.success('Drive added!'); }
      setModal(false); fetchDrives();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this drive?')) return;
    try { await api.delete(`/drives/${id}`); toast.success('Deleted'); fetchDrives(); }
    catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

  const upcoming = drives.filter(d => ['Scheduled', 'Rescheduled'].includes(d.status));
  const past = drives.filter(d => ['Completed', 'Cancelled'].includes(d.status));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Company Drives</h1>
          <p className="text-sm text-gray-500">{upcoming.length} upcoming · {past.length} completed/cancelled</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus className="w-4 h-4" /> Add Drive</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Scheduled', value: drives.filter(d => d.status === 'Scheduled').length, color: 'text-blue-600' },
          { label: 'Rescheduled', value: drives.filter(d => d.status === 'Rescheduled').length, color: 'text-amber-600' },
          { label: 'Completed', value: drives.filter(d => d.status === 'Completed').length, color: 'text-green-600' },
          { label: 'Cancelled', value: drives.filter(d => d.status === 'Cancelled').length, color: 'text-red-600' },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="card p-4 flex gap-3">
        <select className="input-field max-w-xs" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        {filterStatus && <button className="btn-secondary" onClick={() => setFilterStatus('')}>Clear</button>}
      </div>

      {drives.length === 0 ? (
        <div className="card text-center py-16">
          <Building2 className="w-16 h-16 mx-auto text-gray-200 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">No drives recorded yet</h3>
          <button className="btn-primary mt-4" onClick={openAdd}>+ Add Your First Drive</button>
        </div>
      ) : (
        <div className="space-y-4">
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Upcoming Drives</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcoming.map(drive => <DriveCard key={drive._id} drive={drive} onEdit={openEdit} onDelete={handleDelete} />)}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Past Drives</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {past.map(drive => <DriveCard key={drive._id} drive={drive} onEdit={openEdit} onDelete={handleDelete} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Drive' : 'Add Company Drive'}</h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                  <input className="input-field" value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="Google, Infosys..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job Role *</label>
                  <input className="input-field" value={form.jobRole} onChange={e => setForm({ ...form, jobRole: e.target.value })} placeholder="SDE, Analyst..." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Drive Date *</label>
                  <input type="date" className="input-field" value={form.driveDate} onChange={e => setForm({ ...form, driveDate: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select className="input-field" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea className="input-field resize-none" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Eligibility Criteria</label>
                <input className="input-field" value={form.eligibilityCriteria} onChange={e => setForm({ ...form, eligibilityCriteria: e.target.value })} placeholder="CGPA > 7.0, CSE branch..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Package (optional)</label>
                  <input className="input-field" value={form.package} onChange={e => setForm({ ...form, package: e.target.value })} placeholder="12 LPA" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notice Link</label>
                  <input className="input-field" value={form.noticeLink} onChange={e => setForm({ ...form, noticeLink: e.target.value })} placeholder="https://..." />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea className="input-field resize-none" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Drive'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const DriveCard = ({ drive, onEdit, onDelete }) => (
  <div className={`card hover:shadow-md transition-shadow ${drive.status === 'Cancelled' ? 'opacity-70' : ''}`}>
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
          {drive.companyName.charAt(0)}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{drive.companyName}</h3>
          <p className="text-sm text-gray-500">{drive.jobRole}</p>
        </div>
      </div>
      <div className="flex gap-1">
        {drive.noticeLink && <a href={drive.noticeLink} target="_blank" rel="noreferrer" className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><ExternalLink className="w-4 h-4" /></a>}
        <button onClick={() => onEdit(drive)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
        <button onClick={() => onDelete(drive._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>

    <div className="flex flex-wrap gap-2 mb-2">
      <span className={`badge text-xs ${statusColor[drive.status]}`}>{drive.status}</span>
      {drive.package && <span className="badge bg-indigo-50 text-indigo-700 text-xs">₹ {drive.package}</span>}
    </div>

    <div className="text-sm font-medium text-gray-700 mb-1">📅 {new Date(drive.driveDate).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</div>

    {drive.eligibilityCriteria && <p className="text-xs text-gray-500 mt-1">Eligibility: {drive.eligibilityCriteria}</p>}
    {drive.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{drive.description}</p>}
  </div>
);

export default CompanyDrives;
