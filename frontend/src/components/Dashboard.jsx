import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LogOut, Users, PlusCircle, BarChart3, Download, Trash2, Edit } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

ChartJS.register(ArcElement, Tooltip, Legend);

const semesterSubjects = {
  1: ["Mathematics", "Electrical and Engineering", "Introduction to C Programming", "Physics", "Internet of Things"],
  2: ["Mathematics", "Electronics and Engineering", "Introduction to C++", "Chemistry"],
  3: ["Mathematics", "DLD", "Java", "Computer Organization", "Data Structures"],
  4: ["Mathematics", "Design and Analysis of Algorithm", "Theory of Computation", "Database Management System", "AVR Microcontroller"],
  5: ["Operating System", "Computer Network", "Cyber Security", "Software Engineering and Management", "Artificial Intelligence"],
  6: ["Data Analytics", "Software Testing", "Decision Support System", "Computer Architecture", "Waste Management"]
};

const Dashboard = ({ setToken }) => {
  const [students, setStudents] = useState([]);
  const [view, setView] = useState('list'); // list, add, chart
  const [formData, setFormData] = useState({ id: null, usn: '', name: '', semester: '1', marks: [] });
  
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get('http://localhost:5005/api/students', { headers });
      setStudents(res.data);
    } catch (err) {
      if(err.response?.status === 401) setToken(null);
    }
  };

  const getSubjectGrade = (mark) => {
    if(mark >= 90) return "A+";
    if(mark >= 75) return "A";
    if(mark >= 60) return "B";
    if(mark >= 40) return "C";
    return "F";
  };

  const handleSubjectChange = (index, value) => {
    const newMarks = [...formData.marks];
    const mark = Number(value);
    newMarks[index] = { ...newMarks[index], mark, grade: getSubjectGrade(mark) };
    setFormData({ ...formData, marks: newMarks });
  };

  const handleSemesterChange = (e) => {
    const sem = e.target.value;
    const subjects = semesterSubjects[sem];
    setFormData({
      ...formData,
      semester: sem,
      marks: subjects.map(sub => ({ subject: sub, mark: 0, grade: 'F' }))
    });
  };

  const calculateResult = () => {
    let total = 0;
    let hasFailed = false;
    formData.marks.forEach(m => {
      total += m.mark;
      if (m.mark < 40) hasFailed = true;
    });
    
    const percentage = (total / (formData.marks.length * 100)) * 100;
    let grade = 'F';
    let status = 'Fail';
    
    if (!hasFailed) {
      if (percentage >= 90) grade = 'A+';
      else if (percentage >= 75) grade = 'A';
      else if (percentage >= 60) grade = 'B';
      else if (percentage >= 40) grade = 'C';
      status = 'Pass';
    }
    
    return { percentage, grade, status };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { percentage, grade, status } = calculateResult();
    const payload = { ...formData, percentage, grade, status };
    
    try {
      if (formData.id) {
        await axios.put(`http://localhost:5005/api/students/${formData.id}`, payload, { headers });
      } else {
        await axios.post('http://localhost:5005/api/students', payload, { headers });
      }
      fetchStudents();
      setView('list');
      setFormData({ id: null, usn: '', name: '', semester: '1', marks: [] });
    } catch (err) {
      alert('Error saving student');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete student?')) return;
    try {
      await axios.delete(`http://localhost:5005/api/students/${id}`, { headers });
      fetchStudents();
    } catch (err) {
      alert('Error deleting student');
    }
  };

  const downloadPDF = (student) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("ABC College of Engineering", 55, 20);
    doc.setFontSize(16);
    doc.text("Student Result Report", 70, 30);
    doc.line(20, 35, 190, 35);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`USN: ${student.usn}`, 20, 50);
    doc.text(`Student Name: ${student.name}`, 20, 60);
    doc.text(`Semester: ${student.semester}`, 20, 70);
    
    const tableData = student.marks.map(m => [m.subject, m.mark, m.grade]);
    doc.autoTable({
      startY: 80,
      head: [['Subject', 'Marks', 'Grade']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });
    
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "bold");
    doc.text(`Percentage: ${student.percentage.toFixed(2)}%`, 20, finalY);
    doc.text(`Grade: ${student.grade}`, 20, finalY + 10);
    doc.text(`Status: ${student.status}`, 20, finalY + 20);
    
    doc.save(`${student.usn}_Result.pdf`);
  };

  const getChartData = () => {
    const counts = { "A+": 0, "A": 0, "B": 0, "C": 0, "F": 0 };
    students.forEach(s => {
      if (counts[s.grade] !== undefined) counts[s.grade]++;
    });
    return {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'],
        borderWidth: 0,
      }]
    };
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div className="glass" style={{ width: '250px', padding: '2rem', borderLeft: 'none', borderTop: 'none', borderBottom: 'none', borderRadius: '0 16px 16px 0', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '2rem', color: 'var(--primary)' }}>Admin Panel</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
          <button onClick={() => setView('list')} className="btn" style={{ background: view === 'list' ? 'var(--primary)' : 'transparent', color: view === 'list' ? 'white' : 'var(--text)', justifyContent: 'flex-start' }}><Users size={18}/> Students</button>
          <button onClick={() => {
            setFormData({ id: null, usn: '', name: '', semester: '1', marks: semesterSubjects[1].map(s => ({ subject: s, mark: 0, grade: 'F' })) });
            setView('add');
          }} className="btn" style={{ background: view === 'add' ? 'var(--primary)' : 'transparent', color: view === 'add' ? 'white' : 'var(--text)', justifyContent: 'flex-start' }}><PlusCircle size={18}/> Add Student</button>
          <button onClick={() => setView('chart')} className="btn" style={{ background: view === 'chart' ? 'var(--primary)' : 'transparent', color: view === 'chart' ? 'white' : 'var(--text)', justifyContent: 'flex-start' }}><BarChart3 size={18}/> Analytics</button>
        </nav>
        <button onClick={() => setToken(null)} className="btn btn-danger" style={{ width: '100%' }}><LogOut size={18}/> Logout</button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        {view === 'list' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>Student Records</h2>
            <div className="glass table-container">
              <table>
                <thead>
                  <tr>
                    <th>USN</th>
                    <th>Name</th>
                    <th>Sem</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s.id}>
                      <td>{s.usn}</td>
                      <td>{s.name}</td>
                      <td>{s.semester}</td>
                      <td>{s.percentage.toFixed(2)}%</td>
                      <td>{s.grade}</td>
                      <td><span className={s.status === 'Pass' ? 'status-pass' : 'status-fail'}>{s.status}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button onClick={() => { setFormData(s); setView('add'); }} style={{ background: 'transparent', border: 'none', color: 'var(--warning)', cursor: 'pointer' }}><Edit size={18}/></button>
                          <button onClick={() => handleDelete(s.id)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={18}/></button>
                          <button onClick={() => downloadPDF(s)} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}><Download size={18}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No students found.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view === 'add' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>{formData.id ? 'Edit' : 'Add'} Student</h2>
            <div className="glass" style={{ padding: '2rem', maxWidth: '600px' }}>
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label>USN</label>
                    <input type="text" className="input" value={formData.usn} onChange={e => setFormData({...formData, usn: e.target.value})} required />
                  </div>
                  <div className="input-group">
                    <label>Name</label>
                    <input type="text" className="input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                  </div>
                </div>
                
                <div className="input-group">
                  <label>Semester</label>
                  <select className="input" value={formData.semester} onChange={handleSemesterChange} style={{ WebkitAppearance: 'none' }}>
                    {[1,2,3,4,5,6].map(s => <option key={s} value={s} style={{ background: 'var(--bg-color)' }}>Semester {s}</option>)}
                  </select>
                </div>

                <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Marks Entry</h3>
                {formData.marks.map((m, idx) => (
                  <div key={idx} className="input-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <label style={{ flex: 1, margin: 0 }}>{m.subject}</label>
                    <input type="number" className="input" style={{ width: '100px' }} value={m.mark} onChange={e => handleSubjectChange(idx, e.target.value)} required min="0" max="100" />
                  </div>
                ))}
                
                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn btn-primary">{formData.id ? 'Update' : 'Save'} Student</button>
                  <button type="button" className="btn" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)' }} onClick={() => setView('list')}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {view === 'chart' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>Grade Analytics</h2>
            <div className="glass" style={{ padding: '2rem', maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
              {students.length > 0 ? (
                <Pie data={getChartData()} options={{ plugins: { legend: { labels: { color: '#f8fafc' } } } }} />
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No data available for charts.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
