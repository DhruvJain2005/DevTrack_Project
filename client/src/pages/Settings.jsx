import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { validateName, NAME_MAX_LENGTH, NAME_MAX_WORDS } from '../utils/validateName';
import { toast } from 'react-hot-toast';
import { User, Lock, Save, Loader2 } from 'lucide-react';

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '', email: user?.email || '',
    college: user?.college || '', branch: user?.branch || '',
    graduationYear: user?.graduationYear || '',
  });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name || !profileForm.email) { toast.error('Name and email are required'); return; }
    const nameCheck = validateName(profileForm.name);
    if (!nameCheck.valid) { toast.error(nameCheck.error); return; }
    setSavingProfile(true);
    try {
      const res = await api.put('/profile', { ...profileForm, name: nameCheck.normalized });
      updateUser(res.data.data);
      setProfileForm(prev => ({ ...prev, name: nameCheck.normalized }));
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update profile'); }
    finally { setSavingProfile(false); }
  };

  const handlePassChange = async (e) => {
    e.preventDefault();
    if (!passForm.currentPassword || !passForm.newPassword) { toast.error('Fill all password fields'); return; }
    if (passForm.newPassword !== passForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (passForm.newPassword.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    setSavingPass(true);
    try {
      await api.put('/profile/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Password changed successfully!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setSavingPass(false); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">Manage your profile and account settings</p>
      </div>

      {/* Profile */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
            <User className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Profile Information</h2>
            <p className="text-sm text-gray-500">Update your personal details</p>
          </div>
        </div>

        {/* Avatar preview */}
        <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
          <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 truncate" title={user?.name}>{user?.name}</p>
            <p className="text-sm text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">Full Name *</label>
                <span className="text-xs text-gray-400">{profileForm.name.length}/{NAME_MAX_LENGTH}</span>
              </div>
              <input
                className="input-field"
                maxLength={NAME_MAX_LENGTH}
                value={profileForm.name}
                onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
              />
              <p className="text-xs text-gray-400 mt-1">2–{NAME_MAX_LENGTH} chars, max {NAME_MAX_WORDS} words</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" className="input-field" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">College</label>
              <input className="input-field" value={profileForm.college} onChange={e => setProfileForm({ ...profileForm, college: e.target.value })} placeholder="Your college name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
              <input className="input-field" value={profileForm.branch} onChange={e => setProfileForm({ ...profileForm, branch: e.target.value })} placeholder="CSE, ECE, ME..." />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Graduation Year</label>
            <input type="number" className="input-field" value={profileForm.graduationYear} onChange={e => setProfileForm({ ...profileForm, graduationYear: e.target.value })} placeholder="2025" min="2020" max="2030" />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={savingProfile}>
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <Lock className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Change Password</h2>
            <p className="text-sm text-gray-500">Update your account password</p>
          </div>
        </div>

        <form onSubmit={handlePassChange} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input type="password" className="input-field" value={passForm.currentPassword} onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })} placeholder="Enter current password" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input type="password" className="input-field" value={passForm.newPassword} onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })} placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input type="password" className="input-field" value={passForm.confirmPassword} onChange={e => setPassForm({ ...passForm, confirmPassword: e.target.value })} placeholder="Repeat new password" />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={savingPass}>
            {savingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {savingPass ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="card border-red-100">
        <h2 className="font-semibold text-gray-900 mb-2">Account</h2>
        <p className="text-sm text-gray-500 mb-4">Sign out of your DevTrack account on this device.</p>
        <button onClick={logout} className="btn-danger">Sign Out</button>
      </div>
    </div>
  );
};

export default Settings;
