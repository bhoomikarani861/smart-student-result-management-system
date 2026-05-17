import React from 'react';
import { Pie } from 'react-chartjs-2';

const Analytics = ({ students }) => {
  const getChartData = () => {
    const counts = { "A+": 0, "A": 0, "B": 0, "C": 0, "F": 0 };
    
    // Flatten results to get all grades
    students.forEach(s => {
      if (s.results && s.results.length > 0) {
        s.results.forEach(r => {
          if (counts[r.grade] !== undefined) counts[r.grade]++;
        });
      }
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

  const hasData = students.some(s => s.results && s.results.length > 0);

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>Grade Analytics</h2>
      <div className="glass" style={{ padding: '2rem', maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
        {hasData ? (
          <Pie data={getChartData()} options={{ plugins: { legend: { labels: { color: '#f8fafc' } } } }} />
        ) : (
          <p style={{ color: 'var(--text-muted)' }}>No data available for charts.</p>
        )}
      </div>
    </div>
  );
};

export default Analytics;
