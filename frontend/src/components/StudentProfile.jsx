import React from 'react';
import { ArrowLeft, User, GraduationCap, Calendar, Download } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const StudentProfile = ({ student, setView, downloadPDF }) => {
  if (!student) return null;

  // Prepare chart data (sort results by semester)
  const sortedResults = [...(student.results || [])].sort((a, b) => Number(a.semester) - Number(b.semester));
  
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
        pointHoverRadius: 7
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: { min: 0, max: 100, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  return (
    <div className="animate-fade-in">
      <button 
        onClick={() => setView('list')} 
        className="btn" 
        style={{ background: 'transparent', border: '1px solid var(--border)', padding: '0.5rem 1rem', marginBottom: '2rem' }}
      >
        <ArrowLeft size={18} /> Back to List
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', '@media (max-width: 1024px)': { gridTemplateColumns: '1fr' } }}>
        
        {/* Profile Card */}
        <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(79, 70, 229, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <User size={50} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>{student.name}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>USN: {student.usn}</p>

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
              <GraduationCap color="var(--text-muted)" />
              <div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Enrolled Semesters</p>
                <p style={{ fontWeight: '500' }}>{sortedResults.length}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
              <Calendar color="var(--text-muted)" />
              <div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Profile Created</p>
                <p style={{ fontWeight: '500' }}>{new Date(student.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Chart & History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="glass" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Performance Progression</h3>
            {sortedResults.length > 0 ? (
              <div style={{ height: '300px' }}>
                <Line data={lineChartData} options={chartOptions} />
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No result data available to chart.</p>
            )}
          </div>

          <div className="glass" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Semester History</h3>
            {sortedResults.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {sortedResults.map(r => (
                  <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: r.status === 'Pass' ? '4px solid var(--success)' : '4px solid var(--danger)' }}>
                    <div>
                      <h4 style={{ fontWeight: 'bold' }}>Semester {r.semester}</h4>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{r.percentage.toFixed(2)}% • Grade: {r.grade}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className={r.status === 'Pass' ? 'status-pass' : 'status-fail'}>{r.status}</span>
                      <button 
                        onClick={() => downloadPDF({ usn: student.usn, name: student.name, ...r })}
                        style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', border: 'none', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer' }}
                        title="Download Result PDF"
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No results found.</p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default StudentProfile;
