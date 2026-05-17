import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Lock, Save } from 'lucide-react';
import { API_BASE_URL } from '../config';

const Settings = () => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match!');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Updating password...');

    try {
      await axios.post(`${API_BASE_URL}/api/admin/password`, { oldPassword, newPassword }, { headers });
      toast.success('Password updated successfully!', { id: toastId });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to update password';
      toast.error(errorMsg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>Admin Settings</h2>
        <p style={{ color: 'var(--text-muted)' }}>Manage your account security and preferences.</p>
      </div>

      <div className="glass" style={{ padding: '2rem', maxWidth: '500px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Lock size={20} color="var(--primary)" /> Change Password
        </h3>

        <form onSubmit={handlePasswordChange}>
          <div className="input-group">
            <label>Current Password</label>
            <input 
              type="password" 
              className="input" 
              value={oldPassword} 
              onChange={e => setOldPassword(e.target.value)} 
              required 
              placeholder="Enter current password"
            />
          </div>

          <div className="input-group">
            <label>New Password</label>
            <input 
              type="password" 
              className="input" 
              value={newPassword} 
              onChange={e => setNewPassword(e.target.value)} 
              required 
              placeholder="Enter new password (min 6 chars)"
              minLength={6}
            />
          </div>

          <div className="input-group" style={{ marginBottom: '2rem' }}>
            <label>Confirm New Password</label>
            <input 
              type="password" 
              className="input" 
              value={confirmPassword} 
              onChange={e => setConfirmPassword(e.target.value)} 
              required 
              placeholder="Re-enter new password"
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
