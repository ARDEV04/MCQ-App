
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function CreateExam() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/exams', 'POST', { title, description, isPublished });
      navigate(`/admin/exams/${data.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Create Exam</h2>
      <form onSubmit={submit} style={{ display:'grid', gap: 8, maxWidth: 480 }}>
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
        <label>
          <input type="checkbox" checked={isPublished} onChange={e=>setIsPublished(e.target.checked)} />
          {' '}Publish now
        </label>
        <button type="submit">Create</button>
        {error && <div style={{ color: 'red' }}>{error}</div>}
      </form>
    </div>
  );
}
