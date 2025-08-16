
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await api('/exams');
      setExams(data);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h2>Student Dashboard</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <ul>
        {exams.map(e => (
          <li key={e.id} style={{ margin: '12px 0' }}>
            <strong>{e.title}</strong> - {e.description || 'No description'}
            {' '}<Link to={`/student/exams/${e.id}/take`}>Take Exam</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
