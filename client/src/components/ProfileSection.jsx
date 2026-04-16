import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

/**
 * Profile section for viewing and editing user details.
 */
const ProfileSection = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', department: user?.department || '' });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSave = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      await updateProfile(form);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card max-w-lg mx-auto">
      <h3 className="text-lg font-bold text-gray-900 mb-4">My Profile</h3>

      {message && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
          <p className="text-sm text-gray-800 bg-gray-50 rounded-lg px-3 py-2.5">{user?.email}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Role</label>
          <span className={`badge ${user?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'}`}>
            {user?.role === 'admin' ? 'Administrator' : 'Student'}
          </span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
          {isEditing ? (
            <input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
          ) : (
            <p className="text-sm text-gray-800 bg-gray-50 rounded-lg px-3 py-2.5">{user?.name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Department</label>
          {isEditing ? (
            <input
              value={form.department}
              onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              className="input-field"
              placeholder="e.g., Computer Science"
            />
          ) : (
            <p className="text-sm text-gray-800 bg-gray-50 rounded-lg px-3 py-2.5">{user?.department || 'Not set'}</p>
          )}
        </div>
      </div>

      <div className="flex gap-3 mt-5">
        {isEditing ? (
          <>
            <button onClick={handleSave} disabled={isLoading} className="btn-primary flex-1" id="save-profile-btn">
              {isLoading ? <><Spinner size={18} color="white" /><span>Saving...</span></> : 'Save Changes'}
            </button>
            <button onClick={() => { setIsEditing(false); setForm({ name: user?.name || '', department: user?.department || '' }); }} className="btn-secondary">
              Cancel
            </button>
          </>
        ) : (
          <button onClick={() => setIsEditing(true)} className="btn-primary" id="edit-profile-btn">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
            <span>Edit Profile</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ProfileSection;
