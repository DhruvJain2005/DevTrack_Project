import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, Trash2, ExternalLink, Loader2, Code2 } from 'lucide-react';

const PLATFORMS = ['LeetCode', 'GeeksforGeeks', 'CodeStudio', 'HackerRank', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const TOPICS = ['Arrays', 'Strings', 'Two Pointers', 'Binary Search', 'Sorting', 'Hashing', 'Linked Lists', 'Stack', 'Queue', 'Recursion', 'Trees', 'Graphs', 'Dynamic Programming', 'Greedy', 'Backtracking', 'Other'];
const diffColor = { Easy: 'bg-green-100 text-green-700', Medium: 'bg-amber-100 text-amber-700', Hard: 'bg-red-100 text-red-700' };

const emptyForm = { problemName: '', platform: 'LeetCode', problemLink: '', topic: 'Arrays', difficulty: 'Medium', solvedDate: '', notes: '' };

const DSAPractice = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ difficulty: '', topic: '', platform: '' });
  const [saving, setSaving] = useState(false);

  const fetchProblems = async () => {
    try {
      const params = {};
      if (filters.difficulty) params.difficulty = filters.difficulty;
      if (filters.topic) params.topic = filters.topic;
      if (filters.platform) params.platform = filters.platform;
      const res = await api.get('/dsa', { params });
      setProblems(res.data.data);
    } catch { toast.error('Failed to load DSA problems'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProblems(); }, [filters]);

  const openAdd = () => { setForm({ ...emptyForm, solvedDate: new Date().toISOString().slice(0, 10) }); setEditing(null); setModal(true); };
  const openEdit = (p) => {
    setForm({ problemName: p.problemName, platform: p.platform, problemLink: p.problemLink, topic: p.topic, difficulty: p.difficulty, solvedDate: p.solvedDate ? p.solvedDate.slice(0, 10) : '', notes: p.notes });
    setEditing(p._id); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.problemName.trim()) { toast.error('Problem name is required'); return; }
    setSaving(true);
    try {
      if (editing) { await api.put(`/dsa/${editing}`, form); toast.success('Problem updated!'); }
      else { await api.post('/dsa', form); toast.success('Problem added!'); }
      setModal(false); fetchProblems();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this problem?')) return;
    try { await api.delete(`/dsa/${id}`); toast.success('Deleted'); fetchProblems(); }
    catch { toast.error('Failed to delete'); }
  };

  const easy = problems.filter(p => p.difficulty === 'Easy').length;
  const medium = problems.filter(p => p.difficulty === 'Medium').length;
  const hard = problems.filter(p => p.difficulty === 'Hard').length;

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">DSA Practice Tracker</h1>
          <p className="text-sm text-gray-500">{problems.length} problems logged</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus className="w-4 h-4" /> Add Problem</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center border-indigo-100">
          <p className="text-3xl font-bold text-indigo-600">{problems.length}</p>
          <p className="text-sm text-gray-500">Total Solved</p>
        </div>
        <div className="card text-center border-green-100 bg-green-50/50">
          <p className="text-3xl font-bold text-green-600">{easy}</p>
          <p className="text-sm text-gray-500">Easy</p>
        </div>
        <div className="card text-center border-amber-100 bg-amber-50/50">
          <p className="text-3xl font-bold text-amber-600">{medium}</p>
          <p className="text-sm text-gray-500">Medium</p>
        </div>
        <div className="card text-center border-red-100 bg-red-50/50">
          <p className="text-3xl font-bold text-red-600">{hard}</p>
          <p className="text-sm text-gray-500">Hard</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <select className="input-field" value={filters.difficulty} onChange={e => setFilters({ ...filters, difficulty: e.target.value })}>
            <option value="">All Difficulty</option>
            {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
          </select>
          <select className="input-field" value={filters.topic} onChange={e => setFilters({ ...filters, topic: e.target.value })}>
            <option value="">All Topics</option>
            {TOPICS.map(t => <option key={t}>{t}</option>)}
          </select>
          <select className="input-field" value={filters.platform} onChange={e => setFilters({ ...filters, platform: e.target.value })}>
            <option value="">All Platforms</option>
            {PLATFORMS.map(p => <option key={p}>{p}</option>)}
          </select>
          <button className="btn-secondary" onClick={() => setFilters({ difficulty: '', topic: '', platform: '' })}>Clear Filters</button>
        </div>
      </div>

      {problems.length === 0 ? (
        <div className="card text-center py-16">
          <Code2 className="w-16 h-16 mx-auto text-gray-200 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">No problems logged yet</h3>
          <button className="btn-primary mt-4" onClick={openAdd}>+ Log Your First Problem</button>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Problem', 'Topic', 'Platform', 'Difficulty', 'Date', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {problems.map(p => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 text-sm">{p.problemName}</div>
                      {p.notes && <div className="text-xs text-gray-400 truncate max-w-xs">{p.notes}</div>}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.topic}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.platform}</td>
                    <td className="px-4 py-3"><span className={`badge text-xs ${diffColor[p.difficulty]}`}>{p.difficulty}</span></td>
                    <td className="px-4 py-3 text-xs text-gray-400">{p.solvedDate ? new Date(p.solvedDate).toLocaleDateString('en-IN') : '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {p.problemLink && <a href={p.problemLink} target="_blank" rel="noreferrer" className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><ExternalLink className="w-3.5 h-3.5" /></a>}
                        <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(p._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Problem' : 'Log DSA Problem'}</h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Problem Name *</label>
                <input className="input-field" value={form.problemName} onChange={e => setForm({ ...form, problemName: e.target.value })} placeholder="e.g. Two Sum, Longest Palindrome" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                  <select className="input-field" value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })}>
                    {PLATFORMS.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                  <select className="input-field" value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
                    {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                <select className="input-field" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}>
                  {TOPICS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Problem Link</label>
                <input className="input-field" value={form.problemLink} onChange={e => setForm({ ...form, problemLink: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Solved Date</label>
                <input type="date" className="input-field" value={form.solvedDate} onChange={e => setForm({ ...form, solvedDate: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea className="input-field resize-none" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Approach, time complexity, etc." />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Problem'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DSAPractice;
