import React from 'react';
import { LogOut, Users, PlusCircle, LayoutDashboard, Settings as SettingsIcon } from 'lucide-react';

const Sidebar = ({ view, setView, setFormData, semesterSubjects, setToken }) => {
  return (
    <div className="glass" style={{ width: '250px', padding: '2rem', borderLeft: 'none', borderTop: 'none', borderBottom: 'none', borderRadius: '0 16px 16px 0', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '2rem', color: 'var(--primary)' }}>Admin Panel</h2>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
        <button onClick={() => setView('list')} className="btn" style={{ background: view === 'list' ? 'var(--primary)' : 'transparent', color: view === 'list' ? 'white' : 'var(--text)', justifyContent: 'flex-start' }}>
          <Users size={18}/> Students
        </button>
        <button onClick={() => {
          setFormData({ id: null, usn: '', name: '', semester: '1', marks: semesterSubjects[1].map(s => ({ subject: s, mark: 0, grade: 'F' })) });
          setView('add');
        }} className="btn" style={{ background: view === 'add' ? 'var(--primary)' : 'transparent', color: view === 'add' ? 'white' : 'var(--text)', justifyContent: 'flex-start' }}>
          <PlusCircle size={18}/> Add Result
        </button>
        <button onClick={() => setView('overview')} className="btn" style={{ background: view === 'overview' ? 'var(--primary)' : 'transparent', color: view === 'overview' ? 'white' : 'var(--text)', justifyContent: 'flex-start' }}>
          <LayoutDashboard size={18}/> Overview
        </button>
        <button onClick={() => setView('settings')} className="btn" style={{ background: view === 'settings' ? 'var(--primary)' : 'transparent', color: view === 'settings' ? 'white' : 'var(--text)', justifyContent: 'flex-start' }}>
          <SettingsIcon size={18}/> Settings
        </button>
      </nav>
      <button onClick={() => setToken(null)} className="btn btn-danger" style={{ width: '100%' }}>
        <LogOut size={18}/> Logout
      </button>
    </div>
  );
};

export default Sidebar;
