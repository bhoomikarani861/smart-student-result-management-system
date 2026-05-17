import React, { useState, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Papa from 'papaparse';
import { Trash2, Edit, Download, FileSpreadsheet, Eye, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import { API_BASE_URL } from '../config';

const StudentList = ({ students, setFormData, setView, setSelectedStudent, handleDelete, downloadPDF, fetchStudents }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSem, setFilterSem] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const fileInputRef = useRef(null);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  // Flatten students and results for the table view
  const flatData = [];
  students.forEach(student => {
    if (student.results && student.results.length > 0) {
      student.results.forEach(result => {
        flatData.push({
          id: student.id,
          usn: student.usn,
          name: student.name,
          createdAt: student.createdAt,
          results: student.results,
          ...result
        });
      });
    } else {
      flatData.push({
        id: student.id,
        usn: student.usn,
        name: student.name,
        createdAt: student.createdAt,
        results: [],
        semester: '-',
        percentage: 0,
        grade: '-',
        status: '-',
        marks: []
      });
    }
  });

  const filteredData = flatData.filter(item => {
    const matchesSearch = item.usn.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSem = filterSem === 'All' || item.semester === filterSem;
    return matchesSearch && matchesSem;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  const exportToCSV = () => {
    if (filteredData.length === 0) return;
    const headers = ['USN', 'Name', 'Semester', 'Percentage', 'Grade', 'Status'];
    const rows = filteredData.map(s => [
      s.usn, 
      s.name, 
      s.semester, 
      s.percentage ? s.percentage.toFixed(2) : '', 
      s.grade, 
      s.status
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'student_results.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading('Parsing CSV...');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const parsedStudents = results.data.map(row => ({
            usn: row.USN?.toUpperCase() || row.usn?.toUpperCase(),
            name: row.Name || row.name,
            semester: row.Semester || row.semester || '1',
            percentage: Number(row.Percentage || row.percentage || 0),
            grade: row.Grade || row.grade || 'F',
            status: row.Status || row.status || 'Fail',
            marks: [] // Basic bulk import without subject breakdown for speed
          }));

          await axios.post(`${API_BASE_URL}/api/students/bulk`, { students: parsedStudents }, { headers });
          toast.success(`Bulk import successful!`, { id: toastId });
          if (fetchStudents) fetchStudents();
        } catch (err) {
          toast.error(err.response?.data?.error || 'Bulk import failed', { id: toastId });
        } finally {
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      },
      error: (error) => {
        toast.error(`CSV Parse Error: ${error.message}`, { id: toastId });
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    });
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Student Records</h2>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          
          {/* Bulk Import */}
          <input 
            type="file" 
            accept=".csv" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            style={{ display: 'none' }} 
            id="csv-upload"
          />
          <label htmlFor="csv-upload" className="btn" style={{ background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '0.5rem 1rem', cursor: 'pointer' }} title="Bulk Import CSV">
            <Upload size={18} />
            <span className="hide-on-mobile">Bulk Upload</span>
          </label>

          {/* CSV Export */}
          <button onClick={exportToCSV} className="btn" style={{ background: 'transparent', border: '1px solid var(--border)', padding: '0.5rem 1rem' }} title="Export to CSV">
            <FileSpreadsheet size={18} color="var(--success)" />
            <span className="hide-on-mobile">Export</span>
          </button>
          
          <input 
            type="text" 
            placeholder="Search USN or Name..." 
            className="input" 
            style={{ padding: '0.5rem 1rem', width: '250px' }}
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
          <select 
            className="input" 
            style={{ padding: '0.5rem 1rem', width: '150px' }}
            value={filterSem}
            onChange={(e) => { setFilterSem(e.target.value); setCurrentPage(1); }}
          >
            <option value="All">All Semesters</option>
            {[1,2,3,4,5,6].map(s => <option key={s} value={s.toString()}>Semester {s}</option>)}
          </select>
        </div>
      </div>

      <div className="glass table-container" style={{ marginBottom: '1.5rem' }}>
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
            {currentItems.map((s, idx) => (
              <tr key={idx}>
                <td>{s.usn}</td>
                <td>{s.name}</td>
                <td>{s.semester}</td>
                <td>{s.percentage ? s.percentage.toFixed(2) + '%' : '-'}</td>
                <td>{s.grade}</td>
                <td>
                  {s.status !== '-' ? (
                    <span className={s.status === 'Pass' ? 'status-pass' : 'status-fail'}>{s.status}</span>
                  ) : '-'}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => { 
                      setSelectedStudent(s); 
                      setView('profile'); 
                    }} style={{ background: 'transparent', border: 'none', color: '#3b82f6', cursor: 'pointer' }} title="View Profile"><Eye size={18}/></button>
                    <button onClick={() => { setFormData(s); setView('add'); }} style={{ background: 'transparent', border: 'none', color: 'var(--warning)', cursor: 'pointer' }} title="Edit Result"><Edit size={18}/></button>
                    <button onClick={() => handleDelete(s.id)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }} title="Delete Student"><Trash2 size={18}/></button>
                    <button onClick={() => downloadPDF(s)} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} title="Download PDF"><Download size={18}/></button>
                  </div>
                </td>
              </tr>
            ))}
            {currentItems.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No records found.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} records
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button 
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} 
              disabled={currentPage === 1}
              className="btn" 
              style={{ padding: '0.5rem', background: currentPage === 1 ? 'transparent' : 'var(--surface)', border: '1px solid var(--border)', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              <ChevronLeft size={18} />
            </button>
            <span style={{ padding: '0.5rem 1rem', background: 'var(--primary)', borderRadius: '8px', fontWeight: 'bold' }}>
              {currentPage}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} 
              disabled={currentPage === totalPages}
              className="btn" 
              style={{ padding: '0.5rem', background: currentPage === totalPages ? 'transparent' : 'var(--surface)', border: '1px solid var(--border)', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
