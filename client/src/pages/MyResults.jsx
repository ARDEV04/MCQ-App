
import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function MyResults() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await api('/attempts/mine');
      setRows(data);
    } catch (e) { setError(e.message); }
  }

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h2>My Results</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <table border="1" cellPadding="6">
        <thead>
          <tr>
            <th>Exam</th>
            <th>Started</th>
            <th>Finished</th>
            <th>Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.title}</td>
              <td>{new Date(r.startedAt).toLocaleString()}</td>
              <td>{r.finishedAt ? new Date(r.finishedAt).toLocaleString() : '—'}</td>
              <td>{(r.score ?? '—')} / {(r.total ?? '—')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
