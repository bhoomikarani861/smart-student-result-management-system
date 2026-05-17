import React, { useState } from 'react';
import axios from 'axios';
import { User, Lock, Loader2, BookOpen, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { API_BASE_URL } from '../config';

const Login = ({ setToken }) => {
  const [role, setRole] = useState('admin'); // 'admin' or 'student'
  const [username, setUsername] = useState(''); // usn for student
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (role === 'admin') {
        const res = await axios.post(`${API_BASE_URL}/api/login`, { username, password });
        localStorage.setItem('role', 'admin');
        setToken(res.data.token);
      } else {
        const res = await axios.post(`${API_BASE_URL}/api/student-login`, { usn: username.toUpperCase(), password });
        localStorage.setItem('role', 'student');
        localStorage.setItem('usn', res.data.usn);
        setToken(res.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      
      {/* Left Column - Login Form */}
      <div style={{ flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '3rem', background: 'var(--bg-color)', position: 'relative', zIndex: 10 }}>
        
        <div style={{ width: '100%', maxWidth: '400px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem', color: 'var(--primary)' }}>
            <GraduationCap size={36} />
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text)' }}>SmartResult<span style={{ color: 'var(--primary)' }}>.</span></span>
          </div>

          {/* Role Toggle Tabs */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', padding: '0.3rem', borderRadius: '12px', marginBottom: '2.5rem' }}>
            <button 
              type="button"
              onClick={() => { setRole('admin'); setUsername(''); setPassword(''); setError(''); }}
              style={{ flex: 1, padding: '0.8rem', borderRadius: '10px', border: 'none', background: role === 'admin' ? 'var(--primary)' : 'transparent', color: role === 'admin' ? '#fff' : 'var(--text-muted)', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              <ShieldCheck size={18} /> Admin Portal
            </button>
            <button 
              type="button"
              onClick={() => { setRole('student'); setUsername(''); setPassword(''); setError(''); }}
              style={{ flex: 1, padding: '0.8rem', borderRadius: '10px', border: 'none', background: role === 'student' ? 'var(--primary)' : 'transparent', color: role === 'student' ? '#fff' : 'var(--text-muted)', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              <Users size={18} /> Student Portal
            </button>
          </div>

          <div style={{ marginBottom: '2.5rem' }}>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '700', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
              {role === 'admin' ? 'Admin Login' : 'Student Login'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
              {role === 'admin' ? 'Enter your admin credentials to manage results.' : 'Log in with your USN to view your report card.'}
            </p>
          </div>
          
          {error && (
            <div className="animate-fade-in" style={{ background: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid var(--danger)', color: 'var(--danger)', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="input-group" style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontWeight: '500', color: 'var(--text)' }}>{role === 'admin' ? 'Admin Username' : 'Student USN'}</label>
              <div style={{ position: 'relative', marginTop: '0.5rem' }}>
                <User style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                <input 
                  type="text" 
                  className="input" 
                  style={{ paddingLeft: '3rem', padding: '1rem 1rem 1rem 3rem', fontSize: '1rem', background: 'rgba(255,255,255,0.03)' }} 
                  placeholder={role === 'admin' ? 'e.g. admin' : 'e.g. 1RV20CS001'}
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  required 
                />
              </div>
            </div>
            
            <div className="input-group" style={{ marginBottom: '2rem' }}>
              <label style={{ fontWeight: '500', color: 'var(--text)' }}>Password</label>
              <div style={{ position: 'relative', marginTop: '0.5rem' }}>
                <Lock style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                <input 
                  type="password" 
                  className="input" 
                  style={{ paddingLeft: '3rem', padding: '1rem 1rem 1rem 3rem', fontSize: '1rem', background: 'rgba(255,255,255,0.03)' }} 
                  placeholder={role === 'admin' ? '••••••••' : 'Default: student123'}
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                />
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1rem', borderRadius: '8px', boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.4)' }} disabled={loading}>
              {loading ? <Loader2 className="animate-spin" /> : 'Sign In'}
            </button>
          </form>
          
        </div>
      </div>

      {/* Right Column - Visual Showcase */}
      <div style={{ flex: '1.2', display: 'none', '@media (min-width: 1024px)': { display: 'flex' }, position: 'relative', overflow: 'hidden', background: '#0f172a' }} className="hide-on-mobile">
        {/* Dynamic Gradient Background */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', zIndex: 1 }}></div>
        
        {/* Decorative Orbs */}
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,70,229,0.4) 0%, rgba(79,70,229,0) 70%)', filter: 'blur(60px)', zIndex: 2 }}></div>
        <div style={{ position: 'absolute', bottom: '-20%', left: '-10%', width: '800px', height: '800px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, rgba(16,185,129,0) 70%)', filter: 'blur(80px)', zIndex: 2 }}></div>

        {/* Floating UI Elements */}
        <div style={{ position: 'relative', zIndex: 3, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '4rem' }}>
          
          <div className="glass" style={{ alignSelf: 'flex-start', padding: '2rem', maxWidth: '400px', marginBottom: '2rem', animation: 'float 6s ease-in-out infinite' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BookOpen size={24} color="white" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Centralized Data</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Manage all results securely</p>
              </div>
            </div>
            <div style={{ height: '4px', width: '100%', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: '70%', height: '100%', background: 'var(--success)' }}></div>
            </div>
          </div>

          <div className="glass" style={{ alignSelf: 'flex-end', padding: '2rem', maxWidth: '350px', animation: 'float 8s ease-in-out infinite reverse', animationDelay: '1s' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>"Empowering education through technology."</h3>
            <p style={{ color: 'var(--primary)', fontWeight: '500' }}>— SmartResult System</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
