import React from 'react';
import { Users, BookCheck, TrendingUp, Award } from 'lucide-react';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Overview = ({ students }) => {
  // Calculate Summary Metrics
  const totalStudents = students.length;
  
  let totalResults = 0;
  let passCount = 0;
  let allPercentages = [];
  
  const semesterStats = {
    1: { pass: 0, fail: 0, totalScore: 0, count: 0 },
    2: { pass: 0, fail: 0, totalScore: 0, count: 0 },
    3: { pass: 0, fail: 0, totalScore: 0, count: 0 },
    4: { pass: 0, fail: 0, totalScore: 0, count: 0 },
    5: { pass: 0, fail: 0, totalScore: 0, count: 0 },
    6: { pass: 0, fail: 0, totalScore: 0, count: 0 },
  };

  const gradeCounts = { "A+": 0, "A": 0, "B": 0, "C": 0, "F": 0 };

  students.forEach(s => {
    if (s.results && s.results.length > 0) {
      s.results.forEach(r => {
        totalResults++;
        if (r.status === 'Pass') passCount++;
        allPercentages.push(r.percentage);
        
        if (gradeCounts[r.grade] !== undefined) gradeCounts[r.grade]++;
        
        if (semesterStats[r.semester]) {
          if (r.status === 'Pass') semesterStats[r.semester].pass++;
          else semesterStats[r.semester].fail++;
          semesterStats[r.semester].totalScore += r.percentage;
          semesterStats[r.semester].count++;
        }
      });
    }
  });

  const overallPassRate = totalResults > 0 ? ((passCount / totalResults) * 100).toFixed(1) : 0;
  const avgPercentage = allPercentages.length > 0 ? (allPercentages.reduce((a,b) => a + b, 0) / allPercentages.length).toFixed(1) : 0;
  
  // Find top performing semester (by avg percentage)
  let topSem = '-';
  let highestAvg = 0;
  Object.keys(semesterStats).forEach(sem => {
    const stat = semesterStats[sem];
    if (stat.count > 0) {
      const avg = stat.totalScore / stat.count;
      if (avg > highestAvg) {
        highestAvg = avg;
        topSem = `Sem ${sem}`;
      }
    }
  });

  // Chart Data
  const barChartData = {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'],
    datasets: [
      {
        label: 'Pass',
        data: [1,2,3,4,5,6].map(s => semesterStats[s].pass),
        backgroundColor: '#10b981',
      },
      {
        label: 'Fail',
        data: [1,2,3,4,5,6].map(s => semesterStats[s].fail),
        backgroundColor: '#ef4444',
      }
    ]
  };

  const pieChartData = {
    labels: Object.keys(gradeCounts),
    datasets: [{
      data: Object.values(gradeCounts),
      backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'],
      borderWidth: 0,
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: '#f8fafc' } }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>Dashboard Overview</h2>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back! Here is what's happening across all semesters today.</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        
        <div className="glass" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(79, 70, 229, 0.2)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Total Students</p>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{totalStudents}</h3>
          </div>
        </div>

        <div className="glass" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookCheck size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Overall Pass Rate</p>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{overallPassRate}%</h3>
          </div>
        </div>

        <div className="glass" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Average Score</p>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{avgPercentage}%</h3>
          </div>
        </div>

        <div className="glass" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.2)', color: 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Top Semester</p>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{topSem}</h3>
          </div>
        </div>

      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', '@media (max-width: 1024px)': { gridTemplateColumns: '1fr' } }}>
        
        <div className="glass" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Pass/Fail by Semester</h3>
          {totalResults > 0 ? (
             <Bar data={barChartData} options={chartOptions} height={100} />
          ) : (
            <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data available</div>
          )}
        </div>

        <div className="glass" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Overall Grade Distribution</h3>
          {totalResults > 0 ? (
             <div style={{ maxWidth: '250px', margin: '0 auto' }}>
               <Pie data={pieChartData} options={{ plugins: { legend: { labels: { color: '#f8fafc' } } } }} />
             </div>
          ) : (
            <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data available</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Overview;
