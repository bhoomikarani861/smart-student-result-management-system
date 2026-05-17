import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import toast, { Toaster } from 'react-hot-toast';

import Sidebar from './Sidebar';
import StudentList from './StudentList';
import StudentForm from './StudentForm';
import Overview from './Overview';
import StudentProfile from './StudentProfile';
import Settings from './Settings';
import { API_BASE_URL } from '../config';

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
  const [view, setView] = useState('overview'); // overview, list, add, profile
  const [formData, setFormData] = useState({ id: null, usn: '', name: '', semester: '1', marks: [] });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/students`, { headers });
      setStudents(res.data);
    } catch (err) {
      if(err.response?.status === 401) setToken(null);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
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
    
    const toastId = toast.loading('Saving result...');
    
    try {
      if (formData.id) {
        await axios.put(`${API_BASE_URL}/api/students/${formData.id}`, payload, { headers });
        toast.success('Result updated successfully!', { id: toastId });
      } else {
        await axios.post(`${API_BASE_URL}/api/students`, payload, { headers });
        toast.success('Result added successfully!', { id: toastId });
      }
      fetchStudents();
      setView('list');
      setFormData({ id: null, usn: '', name: '', semester: '1', marks: [] });
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Error saving result';
      toast.error(errorMsg, { id: toastId });
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Are you sure you want to delete this student and all their results?')) return;
    
    const toastId = toast.loading('Deleting student...');
    try {
      await axios.delete(`${API_BASE_URL}/api/students/${id}`, { headers });
      toast.success('Student deleted successfully', { id: toastId });
      fetchStudents();
    } catch (err) {
      toast.error('Error deleting student', { id: toastId });
    }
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

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
      
      <Sidebar 
        view={view} 
        setView={setView} 
        setFormData={setFormData} 
        semesterSubjects={semesterSubjects} 
        setToken={setToken} 
      />

      <div style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        {loading && view === 'list' ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <div className="spinner"></div>
            <span style={{ marginLeft: '1rem', color: 'var(--text-muted)' }}>Loading records...</span>
          </div>
        ) : (
          <>
            {view === 'list' && (
              <StudentList 
                students={students} 
                setFormData={setFormData} 
                setView={setView} 
                setSelectedStudent={setSelectedStudent}
                handleDelete={handleDelete} 
                downloadPDF={downloadPDF} 
                fetchStudents={fetchStudents}
              />
            )}

            {view === 'add' && (
              <StudentForm 
                formData={formData}
                setFormData={setFormData}
                handleSubmit={handleSubmit}
                setView={setView}
                semesterSubjects={semesterSubjects}
                handleSubjectChange={handleSubjectChange}
                handleSemesterChange={handleSemesterChange}
              />
            )}

            {view === 'overview' && (
              <Overview students={students} />
            )}

            {view === 'profile' && (
              <StudentProfile 
                student={selectedStudent} 
                setView={setView} 
                downloadPDF={downloadPDF} 
              />
            )}

            {view === 'settings' && (
              <Settings />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
