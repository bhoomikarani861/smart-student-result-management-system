import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { LogOut, User, GraduationCap, Calendar, Download, Award, BookCheck } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { API_BASE_URL } from '../config';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const StudentDashboard = ({ setToken }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    setLoading(true);
    try {
      // We can fetch all students and filter by USN (from token), or if we had a /me endpoint.
      // Since /api/students returns everything for admin, let's see if student can access it.
      // Wait, earlier I set `app.get('/api/students', authMiddleware)`. It doesn't check role! So student CAN access it.
      // Let's find the student by USN stored in localStorage or decoded from token.
      // Actually, when student logs in, we can store `usn` in localStorage.
      const storedUsn = localStorage.getItem('usn');
      const res = await axios.get(`${API_BASE_URL}/api/students`, { headers });
      const currentStudent = res.data.find(s => s.usn === storedUsn);
      if (currentStudent) {
        setStudent(currentStudent);
      } else {
        toast.error('Student data not found');
      }
    } catch (err) {
      if (err.response?.status === 401) setToken(null);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('usn');
    localStorage.removeItem('role');
  };

  const downloadPDF = (studentResult) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("ABC College of Engineering", 55, 20);
    doc.setFontSize(16);
    doc.text("Student Result Report", 70, 30);
    doc.line(20, 35, 190, 35);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`USN: ${studentResult.usn}`, 20, 50);
    doc.text(`Student Name: ${studentResult.name}`, 20, 60);
    doc.text(`Semester: ${studentResult.semester}`, 20, 70);
    
    const tableData = studentResult.marks.map(m => [m.subject, m.mark, m.grade]);
    doc.autoTable({
      startY: 80,
      head: [['Subject', 'Marks', 'Grade']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });
    
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "bold");
    doc.text(`Percentage: ${studentResult.percentage.toFixed(2)}%`, 20, finalY);
    doc.text(`Grade: ${studentResult.grade}`, 20, finalY + 10);
    doc.text(`Status: ${studentResult.status}`, 20, finalY + 20);
    
    doc.save(`${studentResult.usn}_Sem${studentResult.semester}_Result.pdf`);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-color)' }}>
        <div className="spinner"></div>
        <span style={{ marginLeft: '1rem', color: 'var(--text-muted)' }}>Loading Student Portal...</span>
      </div>
    );
  }

  if (!student) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-color)' }}>
        <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Could not load student profile.</p>
        <button onClick={handleLogout} className="btn btn-primary">Logout</button>
      </div>
    );
  }

  const sortedResults = [...(student.results || [])].sort((a, b) => Number(a.semester) - Number(b.semester));
  const latestResult = sortedResults[sortedResults.length - 1];

  const lineChartData = {
    labels: sortedResults.map(r => `Sem ${r.semester}`),
    datasets: [
      {
        label: 'Percentage',
        data: sortedResults.map(r => r.percentage),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.5)',
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#fff',
        pointBorderColor: '#4f46e5',
        pointRadius: 5,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      y: { min: 0, max: 100, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-color)', display: 'flex', flexDirection: 'column' }}>
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
      
      {/* Top Navbar */}
      <header className="glass" style={{ padding: '1rem 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderRadius: '0 0 16px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <GraduationCap size={32} color="var(--primary)" />
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text)' }}>SmartResult <span style={{ fontSize: '1rem', fontWeight: 'normal', color: 'var(--primary)', background: 'rgba(79,70,229,0.2)', padding: '0.2rem 0.6rem', borderRadius: '99px' }}>Student Portal</span></span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={18} />
            </div>
            <span style={{ fontWeight: '500' }}>{student.name} ({student.usn})</span>
          </div>
          <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem', maxWidth: '1200px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Welcome & Overview Banner */}
        <div className="glass" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(79, 70, 229, 0.2) 100%)' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Welcome, {student.name}!</h1>
            <p style={{ color: 'var(--text-muted)' }}>Here is your complete academic progression overview.</p>
          </div>

          {latestResult ? (
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Latest Semester ({latestResult.semester})</p>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--success)' }}>{latestResult.percentage.toFixed(2)}%</h2>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Current Grade</p>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--primary)' }}>{latestResult.grade}</h2>
              </div>
            </div>
          ) : (
            <p style={{ color: 'var(--warning)' }}>No results published yet.</p>
          )}
        </div>

        {/* Charts & Results Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', '@media (max-width: 1024px)': { gridTemplateColumns: '1fr' } }}>
          
          {/* Progression Chart */}
          <div className="glass" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={20} color="var(--primary)" /> Performance Progression
            </h2>
            {sortedResults.length > 0 ? (
              <div style={{ height: '300px' }}>
                <Line data={lineChartData} options={chartOptions} />
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No chart data available.</p>
            )}
          </div>

          {/* Semester History & Downloads */}
          <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookCheck size={20} color="var(--success)" /> Semester Results
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto', maxHeight: '300px' }}>
              {sortedResults.length > 0 ? (
                sortedResults.map(r => (
                  <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: r.status === 'Pass' ? '4px solid var(--success)' : '4px solid var(--danger)' }}>
                    <div>
                      <h3 style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Semester {r.semester}</h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{r.percentage.toFixed(2)}% • Grade: {r.grade}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className={r.status === 'Pass' ? 'status-pass' : 'status-fail'}>{r.status}</span>
                      <button 
                        onClick={() => downloadPDF({ usn: student.usn, name: student.name, ...r })}
                        style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', border: 'none', padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        title="Download Result PDF"
                      >
                        <Download size={16} /> <span className="hide-on-mobile">Download</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No semester results found.</p>
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

export default StudentDashboard;
