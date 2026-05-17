import React from 'react';

const StudentForm = ({ formData, setFormData, handleSubmit, setView, semesterSubjects, handleSubjectChange, handleSemesterChange }) => {
  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        {formData.id ? 'Edit' : 'Add'} Result
      </h2>
      <div className="glass" style={{ padding: '2rem', maxWidth: '600px' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label>USN</label>
              <input 
                type="text" 
                className="input" 
                value={formData.usn} 
                onChange={e => setFormData({...formData, usn: e.target.value.toUpperCase()})} 
                required 
                disabled={!!formData.id} // Disable changing USN on edit
              />
            </div>
            <div className="input-group">
              <label>Student Name</label>
              <input 
                type="text" 
                className="input" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                required 
              />
            </div>
          </div>
          
          <div className="input-group">
            <label>Semester</label>
            <select 
              className="input" 
              value={formData.semester} 
              onChange={handleSemesterChange} 
              style={{ WebkitAppearance: 'none' }}
              disabled={!!formData.id} // In this implementation, editing changes the current result. Changing sem creates a new result (handled differently)
            >
              {[1,2,3,4,5,6].map(s => <option key={s} value={s.toString()} style={{ background: 'var(--bg-color)' }}>Semester {s}</option>)}
            </select>
          </div>

          <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Marks Entry</h3>
          {formData.marks && formData.marks.map((m, idx) => (
            <div key={idx} className="input-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <label style={{ flex: 1, margin: 0 }}>{m.subject}</label>
              <input 
                type="number" 
                className="input" 
                style={{ width: '100px' }} 
                value={m.mark} 
                onChange={e => handleSubjectChange(idx, e.target.value)} 
                required 
                min="0" 
                max="100" 
              />
            </div>
          ))}
          
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary">{formData.id ? 'Update' : 'Save'} Result</button>
            <button type="button" className="btn" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)' }} onClick={() => setView('list')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentForm;
