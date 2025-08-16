
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function AdminDashboard() {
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

  async function togglePublish(exam) {
    try {
      const updated = await api(`/exams/${exam.id}`, 'PUT', { isPublished: !exam.isPublished });
      setExams(exams.map(e => e.id===exam.id ? updated : e));
    } catch (e) { alert(e.message); }
  }

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <Link to="/admin/exams/new">+ Create New Exam</Link>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <ul>
        {exams.map(e => (
          <li key={e.id} style={{ margin: '12px 0' }}>
            <strong>{e.title}</strong> - {e.description || 'No description'} - {e.isPublished ? 'Published' : 'Draft'}
            {' '}<button onClick={()=>togglePublish(e)}>{e.isPublished ? 'Unpublish' : 'Publish'}</button>
            {' '}<Link to={`/admin/exams/${e.id}`}>Manage</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
