import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, Trash2, Loader2, BookOpen } from 'lucide-react';

const CATEGORIES = ['Programming Languages', 'Data Structures and Algorithms', 'Web Development', 'Backend Development', 'Database Management', 'Cloud Computing', 'DevOps', 'Aptitude', 'Other'];
const STATUSES = ['Not Started', 'In Progress', 'Completed'];
const statusColor = { 'Not Started': 'bg-gray-100 text-gray-600', 'In Progress': 'bg-blue-100 text-blue-700', 'Completed': 'bg-green-100 text-green-700' };

const emptyForm = { skillName: '', description: '', category: 'Web Development', startDate: '', targetDate: '', progress: 0, status: 'Not Started' };

const LearningTracker = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchGoals = async () => {
    try {
      const res = await api.get('/learning');
      setGoals(res.data.data);
    } catch { toast.error('Failed to load learning goals'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGoals(); }, []);

  const openAdd = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (g) => {
    setForm({
      skillName: g.skillName, description: g.description, category: g.category,
      startDate: g.startDate ? g.startDate.slice(0, 10) : '',
      targetDate: g.targetDate ? g.targetDate.slice(0, 10) : '',
      progress: g.progress, status: g.status,
    });
    setEditing(g._id); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.skillName.trim()) { toast.error('Skill name is required'); return; }
    setSaving(true);
    try {
      if (editing) { await api.put(`/learning/${editing}`, form); toast.success('Goal updated!'); }
      else { await api.post('/learning', form); toast.success('Goal added!'); }
      setModal(false); fetchGoals();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving goal'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this learning goal?')) return;
    try { await api.delete(`/learning/${id}`); toast.success('Goal deleted'); fetchGoals(); }
    catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

  const active = goals.filter(g => g.status !== 'Completed');
  const completed = goals.filter(g => g.status === 'Completed');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Learning Tracker</h1>
          <p className="text-sm text-gray-500">{active.length} active · {completed.length} completed</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus className="w-4 h-4" /> Add Goal</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-2xl font-bold text-indigo-600">{goals.length}</p>
          <p className="text-sm text-gray-500">Total Goals</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-blue-600">{active.length}</p>
          <p className="text-sm text-gray-500">Active</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-600">{completed.length}</p>
          <p className="text-sm text-gray-500">Completed</p>
        </div>
      </div>

      {goals.length === 0 ? (
        <div className="card text-center py-16">
          <BookOpen className="w-16 h-16 mx-auto text-gray-200 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">No learning goals yet</h3>
          <button className="btn-primary mt-4" onClick={openAdd}>+ Add Your First Goal</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map(goal => (
            <div key={goal._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{goal.skillName}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{goal.category}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(goal)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(goal._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              {goal.description && <p className="text-sm text-gray-500 mb-3 line-clamp-2">{goal.description}</p>}

              {/* Progress */}
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 font-medium">Progress</span>
                  <span className="text-indigo-600 font-bold">{goal.progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all ${goal.progress === 100 ? 'bg-green-500' : 'bg-indigo-500'}`} style={{ width: `${goal.progress}%` }} />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`badge text-xs ${statusColor[goal.status]}`}>{goal.status}</span>
                {goal.targetDate && (
                  <span className="text-xs text-gray-400">Target: {new Date(goal.targetDate).toLocaleDateString('en-IN')}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Goal' : 'Add Learning Goal'}</h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Skill Name *</label>
                <input className="input-field" value={form.skillName} onChange={e => setForm({ ...form, skillName: e.target.value })} placeholder="e.g. React.js, DSA, Java" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea className="input-field resize-none" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" className="input-field" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target Date</label>
                  <input type="date" className="input-field" value={form.targetDate} onChange={e => setForm({ ...form, targetDate: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Progress: {form.progress}%</label>
                <input type="range" min="0" max="100" value={form.progress} onChange={e => setForm({ ...form, progress: Number(e.target.value) })} className="w-full accent-indigo-600" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Goal'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningTracker;
